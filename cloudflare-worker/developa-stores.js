/**
 * Cloudflare Worker "developa-stores" (free plan), route *.developa.me/*.
 *
 * 1. fetch: store addresses (name.developa.me) are answered here and passed on to developa.me with the address the
 *    visitor really used in the x-developa-host header. A Cloudflare request-header rule adds the shared secret
 *    (x-developa-secret) that the app checks (see lib/edgeHost.ts).
 * 2. scheduled: every 10 minutes it calls the app's two timers, so scheduled announcements go out on time and pending
 *    Paystack payments are re-checked. Needs the Worker secret CRON_SECRET (same value as the app's CRON_SECRET).
 *    At 02:00 to 02:09 UTC it also calls /api/developa/backup, the nightly encrypted backup to private Google Drive.
 *    Cron trigger: every 10 minutes ("star-slash-10 * * * *").
 */
const STATIC_RE = /^\/(_next\/static|developa|icons|ads)\/|^\/(sw\.js|site-sw\.js|manifest\.json|developa-icon\.svg|favicon\.ico)$/;
const PRIVATE_RE = /^\/(api|admin|dashboard|create|login|register|oauth|auth)(\/|$)/;

export default {
  async fetch(request, _env, ctx) {
    const url = new URL(request.url);
    const originalHost = url.hostname;
    const isGet = request.method === 'GET' || request.method === 'HEAD';
    const isStatic = isGet && STATIC_RE.test(url.pathname);
    const cookie = request.headers.get('cookie') || '';
    const hasSession = cookie.includes('sb-') || request.headers.has('authorization');
    const isPublicPage = isGet && !isStatic && !hasSession && !PRIVATE_RE.test(url.pathname);

    // Serve public storefront/landing GETs from Cloudflare's edge cache so Vercel & Supabase stay idle.
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey = isPublicPage ? new Request(url.toString(), { method: 'GET' }) : null;
    if (cache && cacheKey) {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    }

    const headers = new Headers(request.headers);
    headers.set('x-developa-host', originalHost);
    url.hostname = 'developa.me';

    const upstreamReq = new Request(url, {
      method: request.method,
      headers,
      body: isGet ? undefined : request.body,
      redirect: 'manual',
    });

    const res = await fetch(
      upstreamReq,
      isStatic ? { cf: { cacheEverything: true, cacheTtl: 86400 } } : undefined
    );

    if (cache && cacheKey && res.ok && res.status === 200) {
      const cached = new Response(res.body, res);
      cached.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      cached.headers.set('x-edge-cache', 'MISS');
      ctx.waitUntil(cache.put(cacheKey, cached.clone()));
      return cached;
    }

    return res;
  },

  async scheduled(event, env, ctx) {
    if (!env.CRON_SECRET) return;
    const call = (path) =>
      fetch('https://developa.me' + path, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.CRON_SECRET, 'User-Agent': 'Developa-CF-Timer/1.0' },
      }).catch(() => {});
    const jobs = [call('/api/developa/announcements/run'), call('/api/developa/reconcile')];
    const t = new Date(event.scheduledTime);
    if (t.getUTCHours() === 2 && t.getUTCMinutes() < 10) jobs.push(call('/api/developa/backup'));
    ctx.waitUntil(Promise.all(jobs));
  },
};
