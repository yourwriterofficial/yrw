'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FileSpreadsheet, LayoutDashboard, LogOut, Mail, Menu, Receipt, Send, Settings, X, ExternalLink, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { resolveIsAdmin, clearIsAdminCache } from '@/lib/authProfileCache';

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const NAV: NavItem[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/invoices', label: 'Invoices', icon: FileSpreadsheet },
  { href: '/admin/receipts', label: 'Receipts', icon: Receipt },
  { href: '/admin/inbox', label: 'Inbox', icon: Mail },
  { href: '/admin/email', label: 'Send email', icon: Send },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ id?: string; email?: string } | null>(null);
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
      setUser(u);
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

  useEffect(() => setOpen(false), [pathname]);

  const signOut = async () => {
    clearIsAdminCache();
    try { sessionStorage.removeItem('admin_verified_uid'); } catch { /* ignore */ }
    await supabase.auth.signOut();
    router.push('/');
  };

  const active = (i: NavItem) => (i.exact ? pathname === i.href : pathname === i.href || !!pathname?.startsWith(i.href + '/'));

  if (checking) {
    return (
      <div className="paper min-h-screen flex items-center justify-center">
        <p className="text-secondary text-sm">Verifying access…</p>
      </div>
    );
  }

  const links = NAV.map((i) => {
    const Icon = i.icon;
    return (
      <Link
        key={i.href}
        href={i.href}
        className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${active(i) ? 'bg-[var(--accent)] text-[var(--accent-foreground)]' : 'text-secondary hover:bg-hover hover:text-primary'}`}
      >
        <Icon className="w-4 h-4 shrink-0" /> {i.label}
        {i.href === '/admin/inbox' && unread > 0 && (
          <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-[#b42318] text-white text-[11px] font-bold flex items-center justify-center">{unread}</span>
        )}
      </Link>
    );
  });

  return (
    <div data-admin className="paper min-h-screen md:flex">
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-theme h-dvh overflow-y-auto sticky top-0 p-6 [@media(max-height:520px)]:p-3">
        <Link href="/admin" className="serif text-xl font-semibold leading-tight">
          YourResearchWriter
          <span className="block text-[11px] font-sans tracking-[0.2em] uppercase text-accent mt-1">YRW Innovative Systems</span>
        </Link>
        <nav className="mt-10 [@media(max-height:520px)]:mt-3 flex flex-col gap-1 flex-1">{links}</nav>
        <div className="border-t border-theme pt-5 space-y-3">
          <Link href="/" className="flex items-center gap-2 text-sm text-secondary hover:text-primary"><ExternalLink className="w-4 h-4" /> View public site</Link>
          <p className="text-xs text-secondary truncate">{user?.email}</p>
          <button type="button" onClick={signOut} className="flex items-center gap-2 text-sm text-[var(--danger)] font-medium"><LogOut className="w-4 h-4" /> Sign out</button>
        </div>
      </aside>

      <div className="md:hidden sticky top-0 z-50 bg-[var(--bg-primary)] border-b border-theme h-[57px] px-4 flex items-center justify-between">
        <Link href="/admin" className="serif text-lg font-semibold">YourResearchWriter</Link>
        <button type="button" onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-hover" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden fixed inset-x-0 top-[57px] z-40 bg-[var(--bg-primary)] border-b border-theme p-4 flex flex-col gap-1 shadow-elevation-3 max-h-[calc(100dvh-57px)] overflow-y-auto">
          {links}
          <Link href="/" className="px-4 py-2.5 text-sm text-secondary">View public site</Link>
          <button type="button" onClick={signOut} className="px-4 py-2.5 text-sm text-left text-[var(--danger)] font-medium">Sign out</button>
        </div>
      )}

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
