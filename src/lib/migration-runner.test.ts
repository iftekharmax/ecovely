import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import {
  buildBackupArgs,
  buildPgConfig,
  checkTransactionCompatibility,
  loadManifest,
  maskSecrets,
  validateMigrations,
} from "../../scripts/migration-runner.mjs";

describe("migration-runner", () => {
  it("loads clean manifest with 27 active and 10 superseded migrations", () => {
    const manifest = loadManifest();
    expect(manifest.historyTable).toBe("private._ecovely_migrations");
    expect(manifest.migrations).toHaveLength(27);
    expect(manifest.superseded).toHaveLength(10);
  });

  it("validates all 27 active migration files, checksums, ordering, and transaction compatibility", () => {
    const res = validateMigrations();
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);
    expect(res.validated).toHaveLength(27);
  });

  it("rejects transaction-incompatible or destructive SQL", () => {
    expect(checkTransactionCompatibility("CREATE INDEX CONCURRENTLY idx ON t(a);", "bad.sql")).toHaveLength(1);
    expect(checkTransactionCompatibility("VACUUM FULL;", "bad.sql")).toHaveLength(1);
    expect(checkTransactionCompatibility("BEGIN;\nCREATE TABLE t(id int);\nCOMMIT;", "bad.sql")).toHaveLength(1);
    expect(checkTransactionCompatibility("DROP TABLE public.orders;", "bad.sql")).toHaveLength(1);
    expect(checkTransactionCompatibility("TRUNCATE public.orders;", "bad.sql")).toHaveLength(1);
  });

  it("allows TRUNCATE on a TEMP TABLE inside a PL/pgSQL function", () => {
    const sql = `
      CREATE OR REPLACE FUNCTION f() RETURNS void LANGUAGE plpgsql AS $$
      BEGIN
        CREATE TEMP TABLE IF NOT EXISTS tmp_x (id int) ON COMMIT DROP;
        TRUNCATE tmp_x;
      END $$;
    `;
    expect(checkTransactionCompatibility(sql, "ok.sql")).toEqual([]);
  });

  it("masks database passwords and connection strings", () => {
    const masked = maskSecrets(
      "connect failed postgresql://postgres:SuperSecret123@supabase-db:5432/postgres with SuperSecret123",
      ["SuperSecret123"],
    );
    expect(masked).not.toContain("SuperSecret123");
    expect(masked).toContain("***REDACTED***");
  });

  it("builds private supabase-db:5432 config and requires credentials", () => {
    expect(() => buildPgConfig({})).toThrow(/POSTGRES_PASSWORD/);
    const cfg = buildPgConfig({ POSTGRES_PASSWORD: "pw" });
    expect(cfg).toEqual({
      host: "supabase-db",
      port: 5432,
      database: "postgres",
      user: "postgres",
      password: "pw",
    });
    const args = buildBackupArgs(cfg, "/backups/test.dump");
    expect(args).toContain("--format=custom");
    expect(args).toContain("public");
    expect(args).toContain("private");
    expect(args).toContain("auth");
    expect(args).toContain("storage");
  });

  it("refuses migrate CLI without --approve", () => {
    const out = spawnSync("node", ["scripts/migration-runner.mjs", "migrate"], {
      encoding: "utf8",
    });
    expect(out.status).toBe(1);
    expect(out.stderr).toContain("--approve");
  });
});
