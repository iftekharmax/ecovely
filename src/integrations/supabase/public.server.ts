import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

export function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

export function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New Supabase API keys are opaque strings, not bearer JWTs.
    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export function getServerSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  if (!url) {
    const message = 'Missing Supabase environment variable: SUPABASE_URL (or VITE_SUPABASE_URL).';
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }
  return url;
}

export function getServerPublishableKey(): string {
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;
  if (!key) {
    const message =
      'Missing Supabase environment variable: SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY).';
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }
  return key;
}

/**
 * Creates a stateless, anonymous server-side Supabase client using the publishable/anon key.
 * Respects Row Level Security (RLS) for public reads. Never uses secret/service-role keys.
 */
export function createSupabasePublicServerClient() {
  const url = getServerSupabaseUrl();
  const key = getServerPublishableKey();
  return createClient<Database>(url, key, {
    global: {
      fetch: createSupabaseFetch(key),
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
