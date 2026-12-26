'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { money, totals } from '@/lib/money';
import PageHeader from '@/app/components/ui/PageHeader';
import StatusBadge from '@/app/components/ui/StatusBadge';
import Card from '@/app/components/ui/Card';
import Button from '@/app/components/ui/Button';
import { EmptyState } from '@/app/components/ui/EmptyState';
import { DashboardSkeleton } from '@/app/components/ui/Skeleton';

interface InvoiceRow {
  id: string;
  invoice_number: string;
  client_name: string;
  total_amount: number;
  currency: string;
  milestones: { amount: number; paid?: boolean }[] | null;
  status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID';
  created_at: string;
}

export default function AdminDashboard() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data }, inbox] = await Promise.all([
        supabase
          .from('custom_invoices')
          .select('id, invoice_number, client_name, total_amount, currency, milestones, status, created_at')
          .order('created_at', { ascending: false })
          .limit(200),
        fetch('/api/admin/inbox/threads?countsOnly=1').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      setInvoices((data as InvoiceRow[]) || []);
      setUnread(Number(inbox?.counts?.unread) || 0);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="p-6 md:p-10"><DashboardSkeleton /></div>;

  const bills = invoices.filter((i) => !i.invoice_number.startsWith('RCT-'));
  const open = bills.filter((i) => i.status !== 'PAID').length;

  const tiles = [
    { label: 'Owed to you', value: totals(bills, false), sub: open === 1 ? '1 invoice open' : `${open} invoices open` },
    { label: 'Received', value: totals(invoices, true), sub: 'All time' },
    { label: 'Invoices', value: String(bills.length), sub: `${bills.length - open} paid in full` },
    { label: 'Unread mail', value: String(unread), sub: 'In your inbox' },
  ];

  return (
    <div className="p-5 md:p-10 max-w-5xl mx-auto space-y-8">
      <PageHeader
        title="Overview"
        description="What is owed, what has been paid, and what needs a reply."
        actions={
          <div className="flex gap-2">
            <Link href="/admin/receipts"><Button size="sm" variant="outline">New receipt</Button></Link>
            <Link href="/admin/invoices/new"><Button size="sm"><Plus className="w-4 h-4 mr-1.5" /> New invoice</Button></Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => (
          <Card key={t.label} className="p-5">
            <p className="text-[11px] uppercase tracking-widest text-secondary font-bold">{t.label}</p>
            <p className="text-xl sm:text-2xl font-bold mt-2 break-words">{t.value}</p>
            {t.sub && <p className="text-xs text-secondary mt-1">{t.sub}</p>}
          </Card>
        ))}
      </div>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-widest text-secondary mb-3">Recent</h2>
        {invoices.length === 0 ? (
          <EmptyState title="No invoices yet" description="Create your first invoice to get started." />
        ) : (
          <div className="rounded-xl border border-theme divide-y divide-[var(--border)]">
            {invoices.slice(0, 8).map((i) => (
              <Link key={i.id} href={`/invoice/${encodeURIComponent(i.invoice_number)}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-hover transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{i.client_name}</p>
                  <p className="text-xs text-secondary font-mono">{i.invoice_number}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-sm font-semibold">{money(i.total_amount, i.currency)}</span>
                  <StatusBadge status={{ PAID: 'Paid', PARTIALLY_PAID: 'Part paid', PENDING: 'Unpaid' }[i.status]} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
