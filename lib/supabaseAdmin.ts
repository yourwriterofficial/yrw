import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let _client: SupabaseClient | null = null;
function getClient(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
  }
  return _client;
}

/** Server-only Supabase client with full database access. Never import this from client components. */
export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

type PgErrorLike = { code?: string; message?: string } | null | undefined;

/** Matches both raw Postgres (`42P01`) and PostgREST schema-cache (`PGRST205`) missing-table errors. */
export function isMissingRelationError(err: PgErrorLike): boolean {
  if (!err) return false;
  if (err.code === '42P01' || err.code === 'PGRST205') return true;
  const msg = err.message || '';
  return /relation .* does not exist/i.test(msg) || /Could not find the table .* in the schema cache/i.test(msg);
}
