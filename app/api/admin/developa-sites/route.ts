import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { getTestSiteIds } from '@/lib/adminFilters';
import { supabaseAdmin, resolveAuthorNames, isMissingColumnError } from '@/lib/forumServer';
import { PLANS, PLAN_ORDER, PAID_TIERS, type PlanTier } from '@/lib/plans';

// Same admin check as the other /api/admin/developa-* routes (profile flag or the owner's admin email).
async function verifyAdmin() {
  const guard = await requireAdmin();
  return guard.ok ? guard : null;
}

let sitesCache: { payload: unknown; expiresAt: number } | null = null;
const SITES_CACHE_TTL_MS = 10_000;

export async function GET(request: Request) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const fresh = new URL(request.url).searchParams.get('fresh') === '1';
    if (!fresh && sitesCache && sitesCache.expiresAt > Date.now()) {
      return NextResponse.json(sitesCache.payload, {
        headers: { 'Cache-Control': 'private, max-age=10, stale-while-revalidate=30' },
      });
    }

    const [sitesRes, productsRes, ordersRes, testSiteIds] = await Promise.all([
      supabaseAdmin.from('forums').select('*').order('created_at', { ascending: false }),
      supabaseAdmin.from('site_products').select('site_id'),
      supabaseAdmin.from('site_orders').select('site_id, total_amount, payment_status, platform_fee_ngn, seller_net_ngn, created_at'),
      getTestSiteIds(isAdmin.admin),
    ]);

    if (sitesRes.error) throw sitesRes.error;
    const sites = (sitesRes.data || []).filter((s) => !testSiteIds.has(s.id));

    const ownerNames = await resolveAuthorNames(sites.map((s) => s.owner_id));

    // Aggregate counts + monthly admin settlements (real user stores only)
    const productsBySite = new Map<string, number>();
    for (const p of productsRes.data || []) {
      if (testSiteIds.has(p.site_id)) continue;
      productsBySite.set(p.site_id, (productsBySite.get(p.site_id) || 0) + 1);
    }

    const ordersBySite = new Map<string, { count: number; gmv: number }>();
    const monthlyMap = new Map<string, { month: string; orders: number; gross: number; platform_fee: number; seller_net: number }>();
    for (const o of ordersRes.data || []) {
      if (testSiteIds.has(o.site_id)) continue;
      const cur = ordersBySite.get(o.site_id) || { count: 0, gmv: 0 };
      const gross = Number(o.total_amount ?? 0);
      cur.count += 1;
      cur.gmv += gross;
      ordersBySite.set(o.site_id, cur);

      if (o.payment_status === 'paid' && o.created_at) {
        const month = String(o.created_at).slice(0, 7);
        const m = monthlyMap.get(month) || { month, orders: 0, gross: 0, platform_fee: 0, seller_net: 0 };
        m.orders += 1;
        m.gross += gross;
        m.platform_fee += Number((o as { platform_fee_ngn?: number }).platform_fee_ngn ?? 0);
        m.seller_net += Number((o as { seller_net_ngn?: number }).seller_net_ngn ?? gross);
        monthlyMap.set(month, m);
      }
    }

    const enriched = sites.map((s) => ({
      ...s,
      owner_name: ownerNames.get(s.owner_id) || 'Owner',
      total_products: productsBySite.get(s.id) || 0,
      total_orders: ordersBySite.get(s.id)?.count || 0,
      total_gmv: ordersBySite.get(s.id)?.gmv || 0,
    }));

    const monthly_settlements = Array.from(monthlyMap.values()).sort((a, b) => b.month.localeCompare(a.month));

    const payload = { sites: enriched, monthly_settlements };
    sitesCache = { payload, expiresAt: Date.now() + SITES_CACHE_TTL_MS };
    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 'private, max-age=10, stale-while-revalidate=30' },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load sites';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id, is_public, plan_tier, custom_domain_verified, plan_expires_at, verified } = await request.json();
    if (!id) return NextResponse.json({ error: 'Missing site id' }, { status: 400 });

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (is_public !== undefined) updates.is_public = is_public;
    if (plan_tier !== undefined) {
      if (!PLAN_ORDER.includes(plan_tier as PlanTier)) return NextResponse.json({ error: 'Unknown plan' }, { status: 400 });
      updates.plan_tier = plan_tier;
    }
    if (plan_expires_at !== undefined) updates.plan_expires_at = plan_expires_at;
    if (custom_domain_verified !== undefined) updates.custom_domain_verified = custom_domain_verified;
    if (typeof verified === 'boolean') {
      updates.verified = verified;
      updates.verified_at = verified ? new Date().toISOString() : null;
    }

    const { data: updated, error } = await supabaseAdmin
      .from('forums')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (isMissingColumnError(error)) {
        return NextResponse.json({ error: 'Seller verification requires the latest database migration first.' }, { status: 503 });
      }
      throw error;
    }
    sitesCache = null;
    return NextResponse.json({ site: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update site';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Record a paid plan: logs the payment and moves the site onto the plan, extending from
 * today or from the current expiry if it has not run out yet.
 * Body: { action: 'record_payment', site_id, plan_tier: 'pro'|'business', months, amount?, reference?, note? }
 */
export async function POST(request: Request) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await request.json().catch(() => null);
    if (body?.action !== 'record_payment') return NextResponse.json({ error: 'Unknown action' }, { status: 400 });

    const tier = body.plan_tier as PlanTier;
    const months = Number(body.months);
    if (!PAID_TIERS.includes(tier) || !Number.isInteger(months) || months < 1 || months > 36 || !body.site_id) {
      return NextResponse.json({ error: 'Choose a plan, a site and 1 to 36 months.' }, { status: 400 });
    }
    const amount = body.amount !== undefined && body.amount !== '' ? Number(body.amount) : PLANS[tier].priceNgn * months;
    if (!Number.isFinite(amount) || amount < 0) return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });

    const { data: site } = await supabaseAdmin.from('forums').select('id, plan_expires_at').eq('id', body.site_id).single();
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

    const base = site.plan_expires_at && new Date(site.plan_expires_at).getTime() > Date.now() ? new Date(site.plan_expires_at) : new Date();
    base.setMonth(base.getMonth() + months);

    const { error: payErr } = await supabaseAdmin.from('site_plan_payments').insert({
      site_id: site.id, plan_tier: tier, months, amount,
      reference: body.reference ? String(body.reference).slice(0, 120) : null,
      note: body.note ? String(body.note).slice(0, 300) : null,
      recorded_by: isAdmin.userId,
    });
    if (payErr) return NextResponse.json({ error: 'Plan payments need the latest database update first.' }, { status: 503 });

    const { data: updated, error } = await supabaseAdmin
      .from('forums')
      .update({ plan_tier: tier, plan_expires_at: base.toISOString(), updated_at: new Date().toISOString() })
      .eq('id', site.id)
      .select('*')
      .single();
    if (error) throw error;
    sitesCache = null;
    return NextResponse.json({ site: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to record payment';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
