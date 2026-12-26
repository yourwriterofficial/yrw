'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { resolveIsAdmin, clearIsAdminCache } from '@/lib/authProfileCache';

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/inbox', label: 'Inbox' },
  { href: '/admin/invoices', label: 'Invoices' },
  { href: '/admin/receipts', label: 'Receipts' },
  { href: '/admin/settings', label: 'Settings' },
  { href: '/admin/email', label: 'Email' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    // The proxy already verified this user on the server; read the local session here.
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data?.session?.user ?? null;
      if (!u) { router.replace('/login'); return; }
      if (!(await resolveIsAdmin(u.id))) {
        clearIsAdminCache(u.id);
        await supabase.auth.signOut();
        router.replace('/login');
        return;
      }
      setChecking(false);
      const poll = () =>
        fetch('/api/admin/inbox/threads?countsOnly=1')
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => { if (j?.counts) setUnread(Number(j.counts.unread) || 0); })
          .catch(() => undefined);
      void poll();
      timer = setInterval(poll, 60_000);
    });
    return () => { if (timer) clearInterval(timer); };
  }, [router]);

  const signOut = async () => {
    clearIsAdminCache();
    try { sessionStorage.removeItem('admin_verified_uid'); } catch { /* ignore */ }
    await supabase.auth.signOut();
    router.push('/');
  };

  const active = (href: string) => (href === '/admin' ? pathname === href : pathname === href || !!pathname?.startsWith(href + '/'));

  if (checking) {
    return (
      <div className="paper min-h-screen flex items-center justify-center">
        <p className="text-secondary text-sm">Verifying access…</p>
      </div>
    );
  }

  return (
    <div data-admin className="paper min-h-screen">
      <div className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-theme print:hidden">
        <header className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/admin" className="serif text-lg font-semibold truncate">YourResearchWriter</Link>
          <div className="flex items-center gap-1 shrink-0">
            <Link href="/" className="p-2.5 rounded-lg hover:bg-hover" aria-label="View public site"><ExternalLink className="w-4 h-4" /></Link>
            <button type="button" onClick={signOut} className="p-2.5 rounded-lg hover:bg-hover flex items-center gap-2 text-sm font-medium" aria-label="Sign out"><LogOut className="w-4 h-4" /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </header>
        <nav className="max-w-5xl mx-auto flex overflow-x-auto" aria-label="Sections">
          {NAV.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active(i.href) ? 'page' : undefined}
              className={`flex-auto sm:flex-none text-center whitespace-nowrap px-1.5 sm:px-5 py-3 text-[13px] sm:text-sm font-semibold border-b-[3px] ${active(i.href) ? 'border-[var(--accent)] text-primary' : 'border-transparent text-secondary hover:text-primary'}`}
            >
              {i.label}
              {i.href === '/admin/inbox' && unread > 0 && <span className="ml-1 text-[#b42318]">{unread}</span>}
            </Link>
          ))}
        </nav>
      </div>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
