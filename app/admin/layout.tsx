'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import * as lucide from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { clearImpersonation } from '@/lib/impersonate';
import { useState, useEffect } from 'react';
import ThemeToggle from '@/app/components/ThemeToggle';
import NotificationBell from '@/app/components/ui/NotificationBell';
import { Avatar } from '@/app/components/ui/Avatar';
import Button from '@/app/components/ui/Button';
import { Breadcrumb } from '@/app/components/ui/Breadcrumb';

type NavItem = { href: string; label: string; icon: typeof lucide.LayoutDashboard; exact?: boolean; tab?: string; defaultTab?: boolean; external?: string };
type NavGroup = { label: string; items: NavItem[] };

// Two admins live in this app. Each has its own address, colour, menu and set of pages, so nobody acts on the wrong business.
const MAIN_URL = process.env.NEXT_PUBLIC_MAIN_URL || 'https://yourresearchwriter.com.ng';
const DEVELOPA_URL = process.env.NEXT_PUBLIC_DEVELOPA_URL || 'https://developa.me';
const DEVELOPA_ONLY_PAGES = ['/admin/developa', '/admin/developa-sites', '/admin/dev-shop'];
const SHARED_PAGES = ['/admin/users', '/admin/email', '/admin/inbox'];
type Workspace = 'developa' | 'yrw';
const WORKSPACES: Record<Workspace, { name: string; tag: string; color: string; url: string }> = {
  developa: { name: 'Developa', tag: 'Platform admin', color: '#2563eb', url: DEVELOPA_URL },
  yrw: { name: 'YourResearchWriter', tag: 'Services admin', color: '#059669', url: MAIN_URL },
};
/** Which admin a page belongs to. Users, messaging and the support inbox serve both. */
function pageOwner(path: string | null): Workspace | 'shared' {
  const p = path || '';
  if (SHARED_PAGES.some((x) => p === x || p.startsWith(x + '/'))) return 'shared';
  if (DEVELOPA_ONLY_PAGES.some((x) => p === x || p.startsWith(x + '/'))) return 'developa';
  return 'yrw';
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard', icon: lucide.LayoutDashboard, exact: true }],
  },
  {
    label: 'Work',
    items: [
      { href: '/admin/quote-requests', label: 'Quote requests', icon: lucide.Inbox },
      { href: '/admin/orders', label: 'Orders', icon: lucide.Database },
      { href: '/admin/invoices', label: 'Invoices', icon: lucide.FileSpreadsheet },
      { href: '/admin/inbox', label: 'Support inbox', icon: lucide.Mail },
    ],
  },
  {
    label: 'Money',
    items: [
      { href: '/admin/finance', label: 'Finance', icon: lucide.Wallet },
      { href: '/admin/transactions', label: 'Transactions', icon: lucide.History },
      { href: '/admin/affiliate', label: 'Affiliates', icon: lucide.Coins },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/projects', label: 'Project Topics', icon: lucide.BookOpen },
      { href: '/admin/promos', label: 'Promo Codes', icon: lucide.Tag },
      { href: '/admin/ads', label: 'Ads', icon: lucide.Megaphone },
      { href: '/admin/vault', label: 'Vault Files', icon: lucide.FolderArchive },
    ],
  },
  {
    label: 'People',
    items: [
      { href: '/admin/users', label: 'Users', icon: lucide.Users },
      { href: '/admin/email', label: 'Messaging', icon: lucide.Send },
    ],
  },
  {
    label: 'Other admin',
    items: [{ href: '/admin/developa', external: DEVELOPA_URL + '/admin/developa', label: 'Developa admin', icon: lucide.ArrowUpRight }],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/logs', label: 'System Logs', icon: lucide.FileText },
      { href: '/admin/settings', label: 'Settings', icon: lucide.Settings },
    ],
  },
];

// On Developa hosts the admin only shows Developa's own tools; YourResearchWriter's orders, quotes,
// invoices and catalogue stay on the main domain.
const DEVELOPA_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ href: '/admin/developa', label: 'Overview', icon: lucide.LayoutDashboard, exact: true }],
  },
  {
    label: 'Stores',
    items: [
      { href: '/admin/developa-sites', tab: 'sites', defaultTab: true, label: 'Sites', icon: lucide.Globe },
      { href: '/admin/developa-sites', tab: 'reports', label: 'Reports', icon: lucide.Flag },
      { href: '/admin/developa-sites', tab: 'payments', label: 'Plan payments', icon: lucide.Wallet },
      { href: '/admin/developa-sites', tab: 'themes', label: 'Themes and prices', icon: lucide.Palette },
    ],
  },
  {
    label: 'Reach',
    items: [
      { href: '/admin/developa-sites', tab: 'announce', label: 'Announcements', icon: lucide.Megaphone },
      { href: '/admin/developa-sites', tab: 'ads', label: 'Ads on all sites', icon: lucide.Tag },
    ],
  },
  {
    label: 'Support',
    items: [
      { href: '/admin/inbox', label: 'Support inbox', icon: lucide.Inbox },
      { href: '/admin/developa-sites', tab: 'support', label: 'Priority support', icon: lucide.LifeBuoy },
      { href: '/admin/email', label: 'Messaging', icon: lucide.Send },
    ],
  },
  {
    label: 'People and products',
    items: [
      { href: '/admin/users', label: 'Users', icon: lucide.Users },
      { href: '/admin/dev-shop', label: 'Script Shop', icon: lucide.ShoppingBag },
    ],
  },
  {
    label: 'Safety',
    items: [{ href: '/admin/developa-sites', tab: 'audit', label: 'History', icon: lucide.History }],
  },
  {
    label: 'Other admin',
    items: [{ href: '/admin', external: MAIN_URL + '/admin', label: 'YourResearchWriter admin', icon: lucide.ArrowUpRight }],
  },
];

function onDevelopaHost(): boolean {
  if (typeof window === 'undefined') return false;
  // An admin can look at the other workspace on this address with ?ws=yrw or ?ws=developa (?ws=auto goes back to the address's own).
  try {
    const q = new URLSearchParams(window.location.search).get('ws');
    if (q === 'auto') sessionStorage.removeItem('admin_ws');
    else if (q === 'yrw' || q === 'developa') sessionStorage.setItem('admin_ws', q);
    const forced = sessionStorage.getItem('admin_ws');
    if (forced === 'yrw') return false;
    if (forced === 'developa') return true;
  } catch { /* storage blocked: use the address */ }
  const host = window.location.hostname;
  const brandDevelopa = new URLSearchParams(window.location.search).get('brand') === 'developa';
  if (brandDevelopa) {
    try { sessionStorage.setItem('admin_ws', 'developa'); } catch { /* ignore */ }
  }
  return host.includes('developa') || brandDevelopa;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ id?: string; email?: string } | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isDevelopa, setIsDevelopa] = useState(false);
  const [inboxUnread, setInboxUnread] = useState(0);
  // Which tab of the Developa hub is open (kept in the address as ?tab=). The hub tells us when it changes.
  const [tabParam, setTabParam] = useState('');
  useEffect(() => {
    const read = () => setTabParam(new URLSearchParams(window.location.search).get('tab') || '');
    read();
    window.addEventListener('admintab', read);
    window.addEventListener('popstate', read);
    return () => { window.removeEventListener('admintab', read); window.removeEventListener('popstate', read); };
  }, [pathname]);
  useEffect(() => {
    const id = requestAnimationFrame(() => setIsDevelopa(onDevelopaHost()));
    return () => cancelAnimationFrame(id);
  }, []);
  const navGroups = isDevelopa ? DEVELOPA_NAV_GROUPS : NAV_GROUPS;
  const navItems = navGroups.flatMap((g) => g.items);
  const portalHref = isDevelopa ? '/create' : '/dashboard/client';
  const portalLabel = isDevelopa ? 'My sites' : 'Client Portal';
  const workspace: Workspace = isDevelopa ? 'developa' : 'yrw';
  const ws = WORKSPACES[workspace];
  const owner = pageOwner(pathname);
  const wrongAdmin = owner !== 'shared' && owner !== workspace;
  const otherWs = WORKSPACES[workspace === 'developa' ? 'yrw' : 'developa'];

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    // The proxy has already verified this user with Supabase on the server, so read the local session here instead of a second network round-trip.
    supabase.auth.getSession().then(async ({ data: sessionData }) => {
      const u = sessionData?.session?.user ?? null;
      if (!u) {
        router.replace('/login');
        return;
      }
      // Show the shell immediately if this tab already verified this user; still re-verify in the background.
      let fastOk = false;
      try { fastOk = sessionStorage.getItem('admin_verified_uid') === u.id; } catch { /* ignore */ }
      if (fastOk) {
        setUser(u);
        setCheckingAdmin(false);
      }
      const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', u.id).single();
      if (!profile?.is_admin) {
        try { sessionStorage.removeItem('admin_verified_uid'); } catch { /* ignore */ }
        router.replace(onDevelopaHost() ? '/create' : '/dashboard/client');
        return;
      }
      try { sessionStorage.setItem('admin_verified_uid', u.id); } catch { /* ignore */ }
      if (!fastOk) {
        setUser(u);
        setCheckingAdmin(false);
      }
      // Unread support mail, shown as a badge on the inbox link and refreshed every minute.
      const poll = () => fetch('/api/admin/inbox/threads?limit=1&status=open').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.counts) setInboxUnread(Number(j.counts.unread) || 0); }).catch(() => undefined);
      void poll();
      timer = setInterval(poll, 60_000);
    });
    return () => { if (timer) clearInterval(timer); };
  }, [router]);

  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      clearImpersonation();
      sessionStorage.removeItem('yrw_user');
      sessionStorage.removeItem('yrw_profile');
      sessionStorage.removeItem('yrw_wallet');
    }
    await supabase.auth.signOut();
    router.push('/');
  };

  const hrefFor = (item: NavItem) => {
    const brand = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('brand') : null;
    const params = new URLSearchParams();
    if (item.tab) params.set('tab', item.tab);
    if (brand) params.set('brand', brand);
    const qs = params.toString();
    return qs ? `${item.href}?${qs}` : item.href;
  };
  const isActive = (item: NavItem) => {
    if (item.external) return false;
    const onPath = item.exact ? pathname === item.href : pathname === item.href || !!pathname?.startsWith(item.href + '/');
    if (!onPath) return false;
    if (item.tab) return (tabParam || 'sites') === item.tab;
    return true;
  };

  // Clicking a tab link while already on that page switches the tab in place instead of reloading the page.
  const onNavClick = (e: React.MouseEvent, item: NavItem) => {
    if (item.tab && pathname === item.href) {
      e.preventDefault();
      window.history.pushState(null, '', hrefFor(item));
      window.dispatchEvent(new Event('admintab'));
    }
  };

  const navLinkClass = (item: NavItem) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg transition font-semibold text-[13px] ${
      isActive(item)
        ? 'bg-accent/10 text-accent'
        : 'text-secondary hover:bg-hover hover:text-primary'
    }`;

  const currentPage = navItems.find((item) => isActive(item));

  if (checkingAdmin) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="text-secondary text-xs uppercase tracking-widest font-bold">Verifying access…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary text-primary flex flex-col md:flex-row selection:bg-accent/30">
      <aside className="hidden md:flex flex-col w-64 bg-secondary border-r border-theme h-screen sticky top-0 p-6 z-40">
        <div className="flex items-center gap-3 mb-8 rounded-xl border border-theme bg-card p-3" style={{ borderLeft: `4px solid ${ws.color}` }}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: ws.color }}>
            {isDevelopa ? <lucide.Globe className="w-5 h-5" /> : <lucide.PenLine className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <h1 className="font-black tracking-tight leading-tight text-[15px] truncate">{ws.name}</h1>
            <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: ws.color }}>{ws.tag}</p>
          </div>
        </div>

        <nav className="flex flex-col gap-4 flex-1 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[9px] uppercase tracking-widest text-secondary/70 font-black pl-3 mb-1.5">{group.label}</p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => { const Icon = item.icon; const href = item.href; const label = item.label; return item.external ? (
                  <a key={item.external} href={item.external} className={`${navLinkClass(item)} border border-dashed border-theme`}>
                    <Icon className="w-4 h-4 shrink-0" /> {label}
                  </a>
                ) : (
                  <Link key={hrefFor(item)} href={hrefFor(item)} onClick={(e) => onNavClick(e, item)} className={navLinkClass(item)}>
                    <Icon className="w-4 h-4 shrink-0" /> {label}{href === '/admin/inbox' && inboxUnread > 0 && <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-accent text-[var(--accent-foreground)] text-[11px] font-bold flex items-center justify-center">{inboxUnread}</span>}
                  </Link>
                ); })}
              </div>
            </div>
          ))}

          <div className="my-2 border-t border-theme" />

          <Button variant="outline" size="sm" className="border-accent/30 text-accent hover:bg-accent/10" onClick={() => router.push(portalHref)}>
            <lucide.User className="w-4 h-4 mr-2" /> {portalLabel}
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
              <lucide.LogOut className="w-4 h-4 text-danger" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="md:hidden bg-secondary border-b border-theme px-4 pb-4 topbar-safe flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-accent-foreground">
            <lucide.Shield className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm uppercase tracking-widest text-accent">{isDevelopa ? 'Developa admin' : 'YourResearchWriter admin'}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2.5 text-primary rounded-lg hover:bg-hover"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <lucide.X className="w-5 h-5" /> : <lucide.Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-secondary border-b border-theme p-4 flex flex-col gap-3 absolute w-full z-40 dropdown-top-safe shadow-elevation-3 max-h-[70vh] overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[9px] uppercase tracking-widest text-secondary/70 font-black pl-3 mb-1">{group.label}</p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => { const Icon = item.icon; const href = item.href; const label = item.label; return item.external ? (
                  <a key={item.external} href={item.external} className={`${navLinkClass(item)} border border-dashed border-theme`}>
                    <Icon className="w-4 h-4 shrink-0" /> {label}
                  </a>
                ) : (
                  <Link key={hrefFor(item)} href={hrefFor(item)} onClick={(e) => { onNavClick(e, item); setMobileMenuOpen(false); }} className={navLinkClass(item)}>
                    <Icon className="w-4 h-4 shrink-0" /> {label}{href === '/admin/inbox' && inboxUnread > 0 && <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-accent text-[var(--accent-foreground)] text-[11px] font-bold flex items-center justify-center">{inboxUnread}</span>}
                  </Link>
                ); })}
              </div>
            </div>
          ))}
          <Button variant="outline" size="sm" className="border-accent/30 text-accent" onClick={() => { router.push(portalHref); setMobileMenuOpen(false); }}>
            <lucide.User className="w-4 h-4 mr-2" /> {portalLabel}
          </Button>
          <ThemeToggle />
          <button type="button" onClick={handleLogout} className="mt-2 p-3 text-danger font-bold text-left flex items-center gap-2 rounded-xl hover:bg-danger/10">
            <lucide.LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}

      <main className="flex-1 overflow-y-auto flex flex-col h-screen bg-primary">
        <header className="bg-secondary/40 backdrop-blur-md border-b border-theme px-6 py-4 flex justify-between items-center sticky top-0 z-30 shrink-0" style={{ borderTop: `3px solid ${ws.color}` }}>
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-bold text-white shrink-0" style={{ background: ws.color }}>{ws.name}</span>
            <Breadcrumb
              items={[
                { label: 'Admin', href: owner === 'developa' || (owner === 'shared' && isDevelopa) ? '/admin/developa' : '/admin' },
                { label: currentPage?.label || (owner === 'shared' ? 'Shared' : 'Dashboard') },
              ]}
            />
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell isAdmin={true} userEmail={user?.email || ''} userId={user?.id} />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto">
          {wrongAdmin ? (
            <div className="p-6 md:p-10 max-w-xl mx-auto mt-10">
              <div className="g-card p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center text-white" style={{ background: otherWs.color }}><lucide.ArrowLeftRight className="w-6 h-6" /></div>
                <h2 className="text-xl font-black">This page is in the {otherWs.name} admin</h2>
                <p className="text-sm text-secondary">You are in the <b>{ws.name}</b> admin. To keep the two businesses apart, this page only opens in the <b>{otherWs.name}</b> admin.</p>
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  <a href={`${otherWs.url}${pathname || '/admin'}`} className="h-10 px-5 rounded-xl text-sm font-bold text-white inline-flex items-center gap-2" style={{ background: otherWs.color }}>Open in {otherWs.name} admin <lucide.ArrowUpRight className="w-4 h-4" /></a>
                  <Link href={workspace === 'developa' ? '/admin/developa' : '/admin'} className="h-10 px-5 rounded-xl text-sm font-medium border border-theme hover:bg-hover inline-flex items-center">Back to {ws.name} admin</Link>
                </div>
              </div>
            </div>
          ) : children}
        </div>
      </main>
    </div>
  );
}
