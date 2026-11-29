import { createClient } from '@/lib/supabase/server';
import { createClient as createServiceClient, type SupabaseClient } from '@supabase/supabase-js';

export type AdminGuardResult =
  | { ok: true; userId: string; email: string; admin: SupabaseClient }
  | { ok: false; status: number; error: string };

let cachedAdmin: SupabaseClient | null = null;
function getAdminClient(): SupabaseClient {
  if (!cachedAdmin) {
    cachedAdmin = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
  }
  return cachedAdmin;
}

// Cache positive is_admin checks briefly to avoid a redundant profiles query on every parallel tab request.
const adminCache = new Map<string, number>();
const ADMIN_CACHE_TTL_MS = 60_000;

/**
 * Verifies the caller is the platform admin. Use at the top of every
 * /api/admin/* route — middleware does NOT auth-gate /api/*, so each route is
 * responsible for its own authorization.
 *
 * Returns a ready-to-use service-role client on success so callers don't have
 * to construct their own.
 */
export async function requireAdmin(): Promise<AdminGuardResult> {
  const supabase = await createClient();

  let userId = '';
  let email = '';

  // Verify the JWT locally via cached JWKS when available (~8ms vs ~500ms network round-trip).
  if (typeof supabase.auth.getClaims === 'function') {
    const { data: claimsData } = await supabase.auth.getClaims();
    const claims = claimsData?.claims as { sub?: string; email?: string } | undefined;
    if (claims?.sub) {
      userId = claims.sub;
      email = claims.email || '';
    }
  }

  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, status: 401, error: 'Unauthorized' };
    userId = user.id;
    email = user.email || '';
  }

  const admin = getAdminClient();
  const adminEmail = (process.env.ADMIN_EMAIL || 'yourwriterofficial@gmail.com').toLowerCase();
  if (email.toLowerCase() === adminEmail) {
    return { ok: true, userId, email, admin };
  }

  const cachedUntil = adminCache.get(userId);
  if (cachedUntil && cachedUntil > Date.now()) {
    return { ok: true, userId, email, admin };
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('is_admin')
    .eq('id', userId)
    .single();

  if (profile?.is_admin !== true) return { ok: false, status: 403, error: 'Forbidden' };
  adminCache.set(userId, Date.now() + ADMIN_CACHE_TTL_MS);

  return { ok: true, userId, email, admin };
}

/**
 * Fetches every auth user (handles pagination — the admin API caps page size,
 * so a single call silently drops users beyond the first page on large bases).
 */
export async function listAllAuthUsers(
  admin: SupabaseClient
): Promise<{ id: string; email: string }[]> {
  const out: { id: string; email: string }[] = [];
  const perPage = 1000;
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data?.users ?? [];
    for (const u of users) {
      if (u.email) out.push({ id: u.id, email: u.email });
    }
    if (users.length < perPage) break;
  }
  return out;
}
