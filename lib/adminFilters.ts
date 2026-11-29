import type { SupabaseClient } from '@supabase/supabase-js';
import { listAllAuthUsers } from './adminAuth';

const TEST_SITE_SLUGS = new Set([
  'developa-test-store',
  'demo-boutique-test',
  'naija-mega-mart',
  'creator-digital-vault',
  'naija-saas-hub',
  'demo-builders',
]);

/** True for synthetic/QA accounts that should stay hidden from admin dashboards. */
export function isTestEmail(email?: string | null): boolean {
  const e = (email || '').trim().toLowerCase();
  if (!e) return false;
  if (/\.(test|local)$/.test(e)) return true;
  if (/@example\.(com|org|net)$/.test(e)) return true;
  return /^(test|demo)[._+-]/.test(e);
}

/** True for seeded demo or test stores (hidden in admin only; public homepage/storefronts are untouched). */
export function isTestSite(
  site: { slug?: string | null; name?: string | null },
  ownerEmail?: string | null
): boolean {
  const slug = (site.slug || '').trim().toLowerCase();
  const name = (site.name || '').trim();
  if (TEST_SITE_SLUGS.has(slug)) return true;
  if (/(^|[-_])(test|demo)([-_]|$)/i.test(slug)) return true;
  if (/\b(test|demo)\b/i.test(name)) return true;
  return isTestEmail(ownerEmail);
}

let cachedTestIds: { ids: Set<string>; expiresAt: number } | null = null;
const TEST_IDS_TTL_MS = 60_000;

/** Returns the set of test/demo forum IDs so admin endpoints can exclude them without touching live data. */
export async function getTestSiteIds(admin: SupabaseClient): Promise<Set<string>> {
  if (cachedTestIds && cachedTestIds.expiresAt > Date.now()) {
    return cachedTestIds.ids;
  }
  const [sitesRes, users] = await Promise.all([
    admin.from('forums').select('id, slug, name, owner_id'),
    listAllAuthUsers(admin).catch(() => []),
  ]);
  const emailById = new Map(users.map((u) => [u.id, u.email]));
  const ids = new Set<string>();
  for (const s of sitesRes.data || []) {
    if (isTestSite(s, emailById.get(s.owner_id))) {
      ids.add(s.id);
    }
  }
  cachedTestIds = { ids, expiresAt: Date.now() + TEST_IDS_TTL_MS };
  return ids;
}
