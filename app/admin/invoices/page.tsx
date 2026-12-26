'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import PageHeader from '@/app/components/ui/PageHeader';
import Button from '@/app/components/ui/Button';
import StatusBadge from '@/app/components/ui/StatusBadge';
import { EmptyState } from '@/app/components/ui/EmptyState';
import { showToast } from '@/app/components/ui/Toast';
import { money } from '@/lib/money';
import type { Attempt } from '@/lib/invoicePay';
import type { CustomInvoice, CustomInvoiceMilestone } from '@/lib/types';

type Invoice = CustomInvoice & { payment_attempts?: Attempt[] | null };

const act = 'min-h-11 px-3.5 py-2 rounded-lg border border-theme text-sm font-medium hover:bg-hover disabled:opacity-50';
const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<number | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('custom_invoices').select('*').order('created_at', { ascending: false });
    if (error) showToast(`Could not load invoices: ${error.message}`, 'error');
    else setInvoices(((data as Invoice[]) || []).filter((i) => !i.invoice_number.startsWith('RCT-')));
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const change = async (invoice: Invoice, index: number, patch: Partial<CustomInvoiceMilestone>) => {
    setBusy(true);
    const milestones = (invoice.milestones || []).map((m, i) => (i === index ? { ...m, ...patch } : m));
    const status = milestones.every((m) => m.paid) ? 'PAID' : milestones.some((m) => m.paid) ? 'PARTIALLY_PAID' : 'PENDING';
    const { error } = await supabase.from('custom_invoices').update({ milestones, status, updated_at: new Date().toISOString() }).eq('id', invoice.id);
    if (error) showToast(`Could not save: ${error.message}`, 'error');
    await load();
    setBusy(false);
  };

  const send = async (invoice: Invoice, via: 'EMAIL' | 'WHATSAPP') => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/send-invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ invoiceNumber: invoice.invoice_number, via, format: via === 'EMAIL' ? 'pdf' : undefined }) });
      const json = await res.json();
      if (!res.ok) showToast(json.error || 'Could not send', 'error');
      else if (json.whatsappUrl) window.location.assign(json.whatsappUrl);
      else showToast('Emailed with a PDF attached', 'success');
      await load();
    } catch {
      showToast('Network error', 'error');
    }
    setBusy(false);
  };

  const check = async (invoice: Invoice) => {
    setBusy(true);
    const res = await fetch(`/api/invoice/${encodeURIComponent(invoice.invoice_number)}/check`, { method: 'POST' }).catch(() => null);
    const json = (await res?.json().catch(() => null)) || {};
    showToast(!res?.ok ? json.error || 'Could not reach Paystack' : json.paid ? 'Paystack confirms the payment' : 'Paystack shows no payment yet', res?.ok ? 'success' : 'error');
    await load();
    setBusy(false);
  };

  // The first press asks, the second deletes.
  const remove = async (invoice: Invoice) => {
    if (confirming !== invoice.id) {
      setConfirming(invoice.id);
      setTimeout(() => setConfirming(null), 4000);
      return;
    }
    const { error } = await supabase.from('custom_invoices').delete().eq('id', invoice.id);
    if (error) showToast(`Could not delete: ${error.message}`, 'error');
    else showToast('Invoice deleted', 'success');
    await load();
  };

  const copy = (invoice: Invoice) => {
    void navigator.clipboard.writeText(`${window.location.origin}/invoice/${invoice.invoice_number}`);
    showToast('Link copied', 'success');
  };

  return (
    <div className="p-4 md:p-10 max-w-5xl mx-auto space-y-6">
      <PageHeader title="Invoices" actions={<Link href="/admin/invoices/new"><Button size="sm"><Plus className="w-4 h-4 mr-1.5" /> New invoice</Button></Link>} />

      {loading ? (
        <p className="text-sm text-secondary">Loading…</p>
      ) : invoices.length === 0 ? (
        <EmptyState title="No invoices yet" description="Create your first invoice to get started." />
      ) : (
        invoices.map((invoice) => (
          <article key={invoice.id} className="rounded-2xl border border-theme bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
            <div className="flex justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold break-words">{invoice.client_name}</p>
                <p className="text-sm text-secondary break-words">{invoice.project_title}</p>
                <p className="text-xs text-secondary">{invoice.invoice_number}, {day(invoice.created_at)}</p>
              </div>
              <div className="text-right shrink-0 space-y-1">
                <p className="font-semibold">{money(invoice.total_amount, invoice.currency)}</p>
                <StatusBadge status={{ PAID: 'Paid', PARTIALLY_PAID: 'Part paid', PENDING: 'Unpaid' }[invoice.status]} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" className={act} aria-expanded={open === invoice.id} onClick={() => setOpen(open === invoice.id ? null : invoice.id)}>Payments</button>
              <Link href={`/invoice/${invoice.invoice_number}`} target="_blank" className={`${act} inline-flex items-center`}>Open</Link>
              <button type="button" className={act} onClick={() => copy(invoice)}>Copy link</button>
              <button type="button" className={act} disabled={busy} onClick={() => send(invoice, 'EMAIL')}>Email</button>
              <button type="button" className={act} disabled={busy} onClick={() => send(invoice, 'WHATSAPP')}>WhatsApp</button>
              {invoice.payment_attempts?.some((a) => !a.done) && <button type="button" className={act} disabled={busy} onClick={() => check(invoice)}>Check payment</button>}
              <button type="button" className={`${act} ml-auto text-[var(--danger)]`} onClick={() => remove(invoice)}>{confirming === invoice.id ? 'Press again to delete' : 'Delete'}</button>
            </div>

            {(invoice.payment_attempts || []).filter((a) => a.extra).map((a) => (
              <p key={a.reference} className="text-sm text-[var(--danger)] break-words">Paid twice: refund {money(a.minor / 100, invoice.currency)} in Paystack, reference {a.reference}.</p>
            ))}

            {open === invoice.id && (
              <ul className="divide-y divide-[var(--border)] border-t border-theme">
                {(invoice.milestones || []).map((m, i) => (
                  <li key={i} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{m.name} ({m.percentage}%)</p>
                      <p className="text-xs text-secondary">{money(m.amount, invoice.currency)}{m.paid && m.paid_at ? `, paid ${day(m.paid_at)}` : ''}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className={act} disabled={busy} onClick={() => change(invoice, i, { paid: !m.paid, paid_at: m.paid ? null : new Date().toISOString() })}>{m.paid ? 'Paid' : 'Mark paid'}</button>
                      <button type="button" className={act} disabled={busy} onClick={() => change(invoice, i, { delivered: !m.delivered })}>{m.delivered ? 'Delivered' : 'Mark delivered'}</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))
      )}
    </div>
  );
}
