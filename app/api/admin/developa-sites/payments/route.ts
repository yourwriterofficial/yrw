import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/forumServer';
import { requireAdmin } from '@/lib/adminAuth';
import { getTestSiteIds } from '@/lib/adminFilters';

/** The plan-payments ledger for the founder, newest first, with the site name attached (excludes test stores). */
export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const [{ data, error }, testSiteIds] = await Promise.all([
    supabaseAdmin
      .from('site_plan_payments')
      .select('id, site_id, plan_tier, months, amount, reference, note, created_at')
      .order('created_at', { ascending: false })
      .limit(300),
    getTestSiteIds(guard.admin),
  ]);
  if (error) return NextResponse.json({ payments: [], needs_update: true });

  const realRows = (data || []).filter((p) => !testSiteIds.has(p.site_id));
  const ids = Array.from(new Set(realRows.map((p) => p.site_id)));
  const names = new Map<string, { name: string; slug: string }>();
  if (ids.length > 0) {
    const { data: sites } = await supabaseAdmin.from('forums').select('id, name, slug').in('id', ids);
    (sites || []).forEach((s) => names.set(s.id, { name: s.name, slug: s.slug }));
  }
  return NextResponse.json(
    {
      payments: realRows.map((p) => ({ ...p, site_name: names.get(p.site_id)?.name || 'Deleted site', site_slug: names.get(p.site_id)?.slug || '' })),
    },
    { headers: { 'Cache-Control': 'private, max-age=10, stale-while-revalidate=30' } }
  );
}
