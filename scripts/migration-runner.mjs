import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import pg from "pg";

const { Client } = pg;

const DEFAULT_ROOT = process.cwd();

export function maskSecrets(text, secrets = []) {
  let out = String(text ?? "");
  for (const s of secrets) {
    if (s && s.length >= 4) {
      out = out.split(s).join("***REDACTED***");
    }
  }
  out = out.replace(/(postgres(?:ql)?:\/\/[^:\s]+:)([^@\s]+)(@)/gi, "$1***REDACTED***$3");
  return out;
}

export function loadManifest(rootDir = DEFAULT_ROOT) {
  const manifestPath = path.join(rootDir, "supabase", "migration-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing migration manifest at ${manifestPath}`);
  }
  const raw = fs.readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(raw);
  if (!Array.isArray(manifest.migrations) || manifest.migrations.length === 0) {
    throw new Error("Invalid migration manifest: migrations array is empty");
  }
  return manifest;
}

export function checkTransactionCompatibility(sql, filename) {
  const errors = [];
  // Strip single-line and block comments before scanning for forbidden statements
  const stripped = sql
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--.*$/gm, " ");

  const forbiddenInTx = [
    { re: /\bCREATE\s+INDEX\s+CONCURRENTLY\b/i, label: "CREATE INDEX CONCURRENTLY" },
    { re: /\bDROP\s+INDEX\s+CONCURRENTLY\b/i, label: "DROP INDEX CONCURRENTLY" },
    { re: /\bREINDEX\s+(?:TABLE|INDEX|SCHEMA|DATABASE)\s+CONCURRENTLY\b/i, label: "REINDEX CONCURRENTLY" },
    { re: /\bVACUUM\b/i, label: "VACUUM" },
    { re: /\bCLUSTER\b/i, label: "CLUSTER" },
    { re: /\bALTER\s+SYSTEM\b/i, label: "ALTER SYSTEM" },
    { re: /\bCREATE\s+DATABASE\b/i, label: "CREATE DATABASE" },
    { re: /\bDROP\s+DATABASE\b/i, label: "DROP DATABASE" },
  ];

  for (const rule of forbiddenInTx) {
    if (rule.re.test(stripped)) {
      errors.push(`${filename}: contains '${rule.label}' which cannot run inside a transaction block`);
    }
  }

  // Check for top-level explicit BEGIN; / COMMIT; outside PL/pgSQL $$ blocks
  const withoutDollarBlocks = stripped.replace(/\$\$[\s\S]*?\$\$/g, " ");
  if (/(^|;)\s*(BEGIN|COMMIT|ROLLBACK)\s*;/i.test(withoutDollarBlocks)) {
    errors.push(`${filename}: contains top-level BEGIN/COMMIT/ROLLBACK outside PL/pgSQL block`);
  }

  // Warn/flag permanent DROP TABLE or TRUNCATE outside TEMP TABLE
  if (/\bDROP\s+TABLE\b/i.test(stripped)) {
    errors.push(`${filename}: contains DROP TABLE (destructive; requires explicit manual handling)`);
  }
  if (/\bTRUNCATE\b/i.test(stripped) && !/\bCREATE\s+TEMP\s+TABLE\b/i.test(stripped)) {
    errors.push(`${filename}: contains TRUNCATE on a non-temp table`);
  }

  return errors;
}

export function validateMigrations(rootDir = DEFAULT_ROOT) {
  const manifest = loadManifest(rootDir);
  const migrationsDir = path.join(rootDir, "supabase", "migrations");
  const errors = [];
  const validated = [];

  let prevVersion = "";
  for (const entry of manifest.migrations) {
    if (!entry.file || !entry.sha256 || !entry.version) {
      errors.push(`Invalid manifest entry: ${JSON.stringify(entry)}`);
      continue;
    }
    if (prevVersion && entry.version < prevVersion) {
      errors.push(`Out-of-order migration: ${entry.file} precedes ${prevVersion}`);
    }
    prevVersion = entry.version;

    const fullPath = path.join(migrationsDir, entry.file);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing migration file: ${entry.file}`);
      continue;
    }

    const buf = fs.readFileSync(fullPath);
    const actualHash = crypto.createHash("sha256").update(buf).digest("hex");
    if (actualHash !== entry.sha256) {
      errors.push(`Checksum mismatch for ${entry.file}: expected ${entry.sha256}, got ${actualHash}`);
      continue;
    }

    const sql = buf.toString("utf8");
    const txErrors = checkTransactionCompatibility(sql, entry.file);
    errors.push(...txErrors);

    validated.push({ ...entry, fullPath, sql });
  }

  return { ok: errors.length === 0, errors, manifest, validated };
}

export function buildPgConfig(env = process.env) {
  if (env.DATABASE_URL) {
    return { connectionString: env.DATABASE_URL };
  }
  const host = env.POSTGRES_HOST || "supabase-db";
  const port = Number(env.POSTGRES_PORT || 5432);
  const database = env.POSTGRES_DB || "postgres";
  const user = env.POSTGRES_USER || "postgres";
  const password = env.POSTGRES_PASSWORD;

  if (!password) {
    throw new Error("Missing POSTGRES_PASSWORD (or DATABASE_URL) environment variable.");
  }

  return { host, port, database, user, password };
}

export function buildBackupArgs(cfg, outFile, { schemas = ["public", "private", "auth", "storage"] } = {}) {
  const args = [
    "--format=custom",
    "--no-owner",
    "--no-acl",
    "--file",
    outFile,
  ];
  for (const s of schemas) {
    args.push("--schema", s);
  }
  if (cfg.connectionString) {
    args.push(cfg.connectionString);
  } else {
    args.push("-h", cfg.host, "-p", String(cfg.port), "-U", cfg.user, "-d", cfg.database);
  }
  return args;
}

async function withPgClient(fn) {
  const cfg = buildPgConfig();
  const secrets = [cfg.password, process.env.DATABASE_URL, process.env.POSTGRES_PASSWORD].filter(Boolean);
  const client = new Client(cfg);
  try {
    await client.connect();
    return await fn(client, secrets);
  } catch (err) {
    throw new Error(maskSecrets(err?.message || String(err), secrets));
  } finally {
    await client.end().catch(() => {});
  }
}

async function ensureHistoryTable(client) {
  await client.query(`CREATE SCHEMA IF NOT EXISTS private;`);
  await client.query(`
    CREATE TABLE IF NOT EXISTS private._ecovely_migrations (
      version text PRIMARY KEY,
      filename text NOT NULL UNIQUE,
      sha256 text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  // Restrict access so PostgREST/anon/authenticated never read migration metadata
  await client.query(`REVOKE ALL ON TABLE private._ecovely_migrations FROM PUBLIC;`);
  await client.query(`
    DO $$
    BEGIN
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON TABLE private._ecovely_migrations FROM anon;
      END IF;
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE ALL ON TABLE private._ecovely_migrations FROM authenticated;
      END IF;
    END $$;
  `);
}

export function runBackup(rootDir = DEFAULT_ROOT) {
  const cfg = buildPgConfig();
  const secrets = [cfg.password, process.env.DATABASE_URL, process.env.POSTGRES_PASSWORD].filter(Boolean);
  const backupDir = process.env.BACKUP_DIR || path.join(rootDir, "backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const outFile = path.join(backupDir, `ecovely_${ts}.dump`);
  const args = buildBackupArgs(cfg, outFile);

  const env = { ...process.env };
  if (cfg.password) env.PGPASSWORD = cfg.password;

  const dumpRes = spawnSync("pg_dump", args, { env, encoding: "utf8" });
  if (dumpRes.error) {
    throw new Error(`pg_dump failed to start: ${maskSecrets(dumpRes.error.message, secrets)}`);
  }
  if (dumpRes.status !== 0) {
    throw new Error(`pg_dump exited with ${dumpRes.status}: ${maskSecrets(dumpRes.stderr, secrets)}`);
  }

  if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
    throw new Error(`Backup verification failed: ${outFile} is missing or empty`);
  }

  const verifyRes = spawnSync("pg_restore", ["--list", outFile], { encoding: "utf8" });
  if (verifyRes.error || verifyRes.status !== 0) {
    throw new Error(`Backup readability check (pg_restore --list) failed: ${maskSecrets(verifyRes.stderr || verifyRes.error?.message, secrets)}`);
  }

  const entryCount = (verifyRes.stdout || "").split(/\r?\n/).filter((l) => l && !l.startsWith(";")).length;
  return {
    file: outFile,
    sizeBytes: fs.statSync(outFile).size,
    tocEntries: entryCount,
    schemas: ["public", "private", "auth", "storage"],
  };
}

async function cmdStatus() {
  const { ok, errors, manifest } = validateMigrations();
  if (!ok) {
    console.error("Validation errors:", errors);
    process.exit(1);
  }

  await withPgClient(async (client) => {
    await ensureHistoryTable(client);
    const { rows: applied } = await client.query(
      `SELECT version, filename, sha256, applied_at FROM private._ecovely_migrations ORDER BY version ASC`,
    );
    const { rows: tables } = await client.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
    );

    const appliedMap = new Map(applied.map((r) => [r.filename, r]));
    const pending = manifest.migrations.filter((m) => !appliedMap.has(m.file));

    console.log(JSON.stringify({
      historyTable: "private._ecovely_migrations",
      appliedCount: applied.length,
      pendingCount: pending.length,
      pendingFiles: pending.map((p) => p.file),
      publicTables: tables.map((t) => t.tablename),
    }, null, 2));
  });
}

async function cmdMigrate(args) {
  if (!args.includes("--approve")) {
    console.error("Refusing to execute migrations without explicit --approve flag.");
    process.exit(1);
  }

  const { ok, errors, validated } = validateMigrations();
  if (!ok) {
    console.error("Validation failed. Aborting before any database changes:\n" + errors.join("\n"));
    process.exit(1);
  }

  if (!args.includes("--allow-no-backup")) {
    console.log("Creating and verifying pre-migration backup...");
    const backup = runBackup();
    console.log("Backup verified:", backup);
  }

  await withPgClient(async (client, secrets) => {
    await ensureHistoryTable(client);
    const { rows: appliedRows } = await client.query(
      `SELECT version, filename, sha256 FROM private._ecovely_migrations`,
    );
    const appliedMap = new Map(appliedRows.map((r) => [r.filename, r]));

    for (const m of validated) {
      const existing = appliedMap.get(m.file);
      if (existing) {
        if (existing.sha256 !== m.sha256) {
          throw new Error(`Checksum mismatch in history for already-applied ${m.file}`);
        }
        continue;
      }

      console.log(`Applying ${m.file}...`);
      try {
        await client.query("BEGIN");
        await client.query(m.sql);
        await client.query(
          `INSERT INTO private._ecovely_migrations (version, filename, sha256) VALUES ($1, $2, $3)`,
          [m.version, m.file, m.sha256],
        );
        await client.query("COMMIT");
        console.log(`Applied ${m.file}.`);
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw new Error(`Migration ${m.file} failed and was rolled back: ${maskSecrets(err?.message || String(err), secrets)}`);
      }
    }
  });
}

async function main() {
  const [, , cmd, ...args] = process.argv;
  if (cmd === "validate") {
    const res = validateMigrations();
    if (!res.ok) {
      console.error("SQL/Manifest validation failed:\n" + res.errors.join("\n"));
      process.exit(1);
    }
    console.log(`Validation passed: ${res.validated.length} active migrations verified, ${res.manifest.superseded.length} superseded.`);
    return;
  }
  if (cmd === "status") {
    await cmdStatus();
    return;
  }
  if (cmd === "backup") {
    const info = runBackup();
    console.log("Backup created and verified:", info);
    return;
  }
  if (cmd === "migrate") {
    await cmdMigrate(args);
    return;
  }
  console.error("Usage: node scripts/migration-runner.mjs <validate|status|backup|migrate --approve>");
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err?.message || String(err));
    process.exit(1);
  });
}
