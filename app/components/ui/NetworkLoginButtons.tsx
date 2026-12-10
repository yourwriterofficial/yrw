'use client';

import { useEffect, useState } from 'react';

/**
 * One "Continue with <app>" button that follows a rotating picker of the other apps in our network
 * (Subskription, NairaGuide, ProsePen; Developa itself is left out). The picker auto-advances, each step
 * showing what that account does; tapping an app pins it and stops the rotation. Developa brand only.
 */

const MAIN_PROSEPEN_LIVE = true;
const CYCLE_MS = 3000;

interface NetApp { id: string; name: string; logo: string; href: string | null; blurb: string }

export function NetworkLoginButtons({ next, main }: { next?: string | null; main?: boolean }) {
  const [index, setIndex] = useState(0);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const pinned = pinnedId !== null;

  // `main` is the YourResearchWriter site: people stay on it and land on their client dashboard.
  const q = new URLSearchParams();
  if (next && next.startsWith('/')) q.set('next', next);
  if (main) q.set('site', 'main');
  const qs = q.toString();
  const ng = new URLSearchParams(q);
  ng.delete('site');
  if (!main) ng.set('brand', 'developa');
  const ngQs = ng.toString();

  const apps: NetApp[] = [
    { id: 'subskription', name: 'Subskription', logo: '/network/subskription.svg', href: `/api/auth/subskription/start${qs ? `?${qs}` : ''}`, blurb: 'Share subscriptions and split the bill' },
    { id: 'nairaguide', name: 'NairaGuide', logo: '/network/nairaguide.svg', href: `/api/auth/nairaguide/start${ngQs ? `?${ngQs}` : ''}`, blurb: 'Join Nigeria’s news and forum community' },
    // On the main site ProsePen stays disabled until ProsePen allows that site's return address (flip MAIN_PROSEPEN_LIVE).
    { id: 'prosepen', name: 'ProsePen', logo: '/network/prosepen.svg', href: main && !MAIN_PROSEPEN_LIVE ? null : `/api/auth/prosepen/start${qs ? `?${qs}` : ''}`, blurb: 'Write and research with an academic assistant' },
  ];

  useEffect(() => {
    if (pinned) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % 3), CYCLE_MS);
    return () => clearInterval(t);
  }, [pinned]);

  // A pinned tab always wins over the rotating index, so the main button can never lag behind the selected tab.
  const app = apps.find((a) => a.id === pinnedId) ?? apps[index % apps.length];
  const activeIndex = apps.indexOf(app);
  const logo = (size: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={app.logo} alt="" width={size} height={size} className="rounded-[4px]" style={{ width: size, height: size }} />
  );
  const btnClass = 'mt-3 flex w-full items-center justify-center gap-3 rounded-xl border border-theme bg-card px-4 py-3 text-sm font-bold shadow-sm transition';

  return (
    <div>
      {app.href ? (
        <a href={app.href} className={`${btnClass} hover:opacity-90 focus-ring`}>
          {logo(20)}
          <span>Continue with {app.name}</span>
        </a>
      ) : (
        <button type="button" disabled title={`Sign in with ${app.name} is coming soon`} className={`${btnClass} opacity-60 cursor-not-allowed`}>
          {logo(20)}
          <span>Continue with {app.name}</span>
        </button>
      )}

      <div className="mt-3 flex gap-2" role="tablist" aria-label="Network apps">
        {apps.map((a, i) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === app.id}
            onClick={() => {
              setIndex(i);
              setPinnedId(a.id);
            }}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xl border border-theme px-1 py-2 text-[11px] transition ${
              a.id === app.id ? 'bg-card font-bold' : 'text-secondary hover:opacity-80'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.logo} alt="" width={26} height={26} className="rounded-[6px]" style={{ width: 26, height: 26 }} />
            <span className="max-w-full truncate">{a.name}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 h-0.5 overflow-hidden rounded bg-[var(--border,#e5e7eb)]" aria-hidden>
        {!pinned && apps.map((a, i) => (i === activeIndex ? <div key={a.id} className="h-full bg-current opacity-40" style={{ animation: `dv-net-fill ${CYCLE_MS}ms linear forwards` }} /> : null))}
      </div>
      <p className="mt-2 min-h-5 text-center text-xs text-secondary">{app.blurb}</p>
      <p className="mt-1 text-center text-[11px] text-secondary">One sign-in for all four: Nairaguide, Subskription, ProsePen and Developa.</p>
      <style>{`@keyframes dv-net-fill{from{width:0}to{width:100%}}`}</style>
    </div>
  );
}
