'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  FileSpreadsheet, FileText, LayoutDashboard, LogOut, Mail, Menu, PenLine, Send, Settings, X, ExternalLink,
  type LucideIcon,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { resolveIsAdmin, clearIsAdminCache } from '@/lib/authProfileCache';
import { useState, useEffect } from 'react';
import ThemeToggle from '@/app/components/ThemeToggle';
import { Avatar } from '@/app/components/ui/Avatar';
import Button from '@/app/components/ui/Button';
import { Breadcrumb } from '@/app/components/ui/Breadcrumb';

const NotificationBell = dynamic(() => import('@/app/components/ui/NotificationBell'), { ssr: false });

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };
type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  { label: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true }] },
  {
    label: 'Billing',
    items: [{ href: '/admin/invoices', label: 'Invoices & receipts', icon: FileSpreadsheet }],
  },
  {
    label: 'Mail',
    items: [
      { href: '/admin/inbox', label: 'Inbox', icon: Mail },
      { href: '/admin/email', label: 'Send email', icon: Send },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/logs', label: 'Logs', icon: FileText },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ id?: string; email?: string } | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [inboxUnread, setInboxUnread] = useState(0);

  const navItems = NAV_GROUPS.flatMap((g) => g.items);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    // The proxy already verified this user on the server; read the local session here.
    supabase.auth.getSession().then(async ({ data: sessionData }) => {
      const u = sessionData?.session?.user ?? null;
      if (!u) {
        router.replace('/login');
        return;
      }
      const ok = await resolveIsAdmin(u.id);
      if (!ok) {
        clearIsAdminCache(u.id);
        await supabase.auth.signOut();
        router.replace('/login');
        return;
      }
      setUser(u);
      setCheckingAdmin(false);
      const poll = () =>
        fetch('/api/admin/inbox/threads?countsOnly=1')
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => { if (j?.counts) setInboxUnread(Number(j.counts.unread) || 0); })
          .catch(() => undefined);
      void poll();
      timer = setInterval(poll, 60_000);
    });
    return () => { if (timer) clearInterval(timer); };
  }, [router]);

  const handleLogout = async () => {
    clearIsAdminCache();
    try { sessionStorage.removeItem('admin_verified_uid'); } catch { /* ignore */ }
    await supabase.auth.signOut();
    router.push('/');
  };

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || !!pathname?.startsWith(item.href + '/');

  const navLinkClass = (item: NavItem) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg transition font-semibold text-[13px] ${
      isActive(item) ? 'bg-accent/10 text-accent' : 'text-secondary hover:bg-hover hover:text-primary'
    }`;

  const currentPage = navItems.find((item) => isActive(item));

  if (checkingAdmin) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="text-secondary text-xs uppercase tracking-widest font-bold">Verifying access…</div>
      </div>
    );
  }

  const renderNav = (onNavigate?: () => void) =>
    NAV_GROUPS.map((group) => (
      <div key={group.label}>
        <p className="text-[9px] uppercase tracking-widest text-secondary/70 font-black pl-3 mb-1.5">{group.label}</p>
        <div className="flex flex-col gap-0.5">
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={onNavigate} className={navLinkClass(item)}>
                <Icon className="w-4 h-4 shrink-0" /> {item.label}
                {item.href === '/admin/inbox' && inboxUnread > 0 && (
                  <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-accent text-[var(--accent-foreground)] text-[11px] font-bold flex items-center justify-center">{inboxUnread}</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    ));

  return (
    <div className="min-h-screen bg-primary text-primary flex flex-col md:flex-row selection:bg-accent/30">
      <aside className="hidden md:flex flex-col w-64 bg-secondary border-r border-theme h-screen sticky top-0 p-6 z-40">
        <div className="flex items-center gap-3 mb-8 rounded-xl border border-theme bg-card p-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-accent text-[var(--accent-foreground)] shrink-0">
            <PenLine className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-black tracking-tight leading-tight text-[15px] truncate">ResearchWriter</h1>
            <p className="text-[10px] uppercase tracking-widest font-bold text-accent">Admin</p>
          </div>
        </div>

        <nav className="flex flex-col gap-4 flex-1 overflow-y-auto">
          {renderNav()}
          <div className="my-2 border-t border-theme" />
          <Button variant="outline" size="sm" className="border-accent/30 text-accent hover:bg-accent/10" onClick={() => router.push('/')}>
            <ExternalLink className="w-4 h-4 mr-2" /> View site
          </Button>
        </nav>

        <div className="border-t border-theme pt-5 mt-5 space-y-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.email || 'Admin'} size="sm" />
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate">{user?.email?.split('@')[0] || 'Admin'}</p>
              <p className="text-[10px] text-secondary truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sign out">
              <LogOut className="w-4 h-4 text-danger" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="md:hidden bg-secondary border-b border-theme px-4 pb-4 topbar-safe flex justify-between items-center sticky top-0 z-50">
        <span className="font-bold text-sm uppercase tracking-widest text-accent">ResearchWriter admin</span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2.5 text-primary rounded-lg hover:bg-hover"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-secondary border-b border-theme p-4 flex flex-col gap-3 absolute w-full z-40 dropdown-top-safe shadow-elevation-3 max-h-[70vh] overflow-y-auto">
          {renderNav(() => setMobileMenuOpen(false))}
          <ThemeToggle />
          <button type="button" onClick={handleLogout} className="mt-2 p-3 text-danger font-bold text-left flex items-center gap-2 rounded-xl hover:bg-danger/10">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      )}

      <main className="flex-1 overflow-y-auto flex flex-col h-screen bg-primary">
        <header className="bg-secondary/40 backdrop-blur-md border-b border-theme px-6 py-4 flex justify-between items-center sticky top-0 z-30 shrink-0">
          <Breadcrumb items={[{ label: 'Admin', href: '/admin' }, { label: currentPage?.label || 'Dashboard' }]} />
          <NotificationBell isAdmin={true} userEmail={user?.email || ''} userId={user?.id} />
        </header>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
