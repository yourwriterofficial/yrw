import type { SupabaseClient } from '@supabase/supabase-js';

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
  const { data: sites } = await admin.from('forums').select('id, slug, name, owner_id');
  const ids = new Set<string>();
  const ownerIdsToCheck = new Set<string>();
  const unresolved: { id: string; slug: string | null; name: string | null; owner_id: string }[] = [];

  for (const s of sites || []) {
    if (isTestSite(s)) {
      ids.add(s.id);
    } else if (s.owner_id) {
      ownerIdsToCheck.add(s.owner_id);
      unresolved.push(s);
    }
  }

  if (ownerIdsToCheck.size > 0) {
    const { data: profiles } = await admin
      .from('profiles')
      .select('id, email')
      .in('id', Array.from(ownerIdsToCheck));
    const emailById = new Map((profiles || []).map((p) => [p.id, p.email]));
    for (const s of unresolved) {
      if (isTestEmail(emailById.get(s.owner_id))) {
        ids.add(s.id);
      }
    }
  }

  cachedTestIds = { ids, expiresAt: Date.now() + TEST_IDS_TTL_MS };
  return ids;
}
