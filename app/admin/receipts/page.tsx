'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Mail, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import PageHeader from '@/app/components/ui/PageHeader';
import Button from '@/app/components/ui/Button';
import { EmptyState } from '@/app/components/ui/EmptyState';
import { showToast } from '@/app/components/ui/Toast';
import type { CustomInvoice } from '@/lib/types';
import { CURRENCIES, money, round } from '@/lib/money';

const shortDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const METHODS = ['Bank transfer', 'Cash', 'POS', 'Card', 'Other'];

type Row = { key: string; client: string; email: string; amount: number; currency: string; paidAt: string | null; label: string; href: string; invoiceNumber: string; canEmail: boolean };

function newReceiptNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return 'RCT-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

const field = 'w-full bg-[var(--bg-input)] border border-theme rounded-xl px-4 py-3 outline-none focus:border-accent text-base';
const lab = 'text-[11px] uppercase tracking-widest font-semibold text-secondary block mb-1.5';

export default function ReceiptsPage() {
  const [docs, setDocs] = useState<CustomInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState<string | null>(null);

  const [client, setClient] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [forWhat, setForWhat] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS[0]);
  const [currency, setCurrency] = useState('NGN');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('custom_invoices').select('*').order('created_at', { ascending: false });
    if (error) showToast(`Could not load receipts: ${error.message}`, 'error');
    setDocs((data as CustomInvoice[]) || []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const d of docs) {
      const ms = d.milestones || [];
      const standalone = d.invoice_number.startsWith('RCT-');
      if (standalone) {
        out.push({ key: d.invoice_number, client: d.client_name, email: d.email, amount: d.total_amount, currency: d.currency, paidAt: ms[0]?.paid_at || d.created_at, label: d.project_title, href: `/invoice/${encodeURIComponent(d.invoice_number)}`, invoiceNumber: d.invoice_number, canEmail: !!d.email });
        continue;
      }
      ms.forEach((m, i) => {
        if (!m.paid) return;
        out.push({ key: `${d.invoice_number}-${i}`, client: d.client_name, email: d.email, amount: m.amount, currency: d.currency, paidAt: m.paid_at || d.updated_at, label: `${d.project_title} · ${m.name}`, href: `/invoice/${encodeURIComponent(d.invoice_number)}?payment=${i + 1}`, invoiceNumber: d.invoice_number, canEmail: false });
      });
    }
    return out.sort((a, b) => String(b.paidAt).localeCompare(String(a.paidAt)));
  }, [docs]);

  const create = async () => {
    const value = round(Number(amount.replace(/,/g, '')), currency);
    if (!client.trim() || !forWhat.trim() || !(value > 0)) return showToast('Add who paid, what for, and the amount.', 'error');
    setSaving(true);
    const paidAt = new Date(date + 'T12:00:00').toISOString();
    const { error } = await supabase.from('custom_invoices').insert({
      invoice_number: newReceiptNumber(),
      client_name: client.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      project_title: forWhat.trim(),
      milestones: [{ name: `Payment by ${method.toLowerCase()}`, percentage: 100, amount: value, paid: true, delivered: true, paid_at: paidAt, tx_ref: reference.trim() || null, trigger: method }],
      payment_details: null,
      deliverables: [], additional_services: [], exclusions: [], timeline: [], terms: [],
      status: 'PAID',
      total_amount: value,
      currency,
    });
    setSaving(false);
    if (error) return showToast(`Could not save: ${error.message}`, 'error');
    showToast('Receipt created', 'success');
    setClient(''); setEmail(''); setPhone(''); setForWhat(''); setAmount(''); setReference('');
    setOpen(false);
    void load();
  };

  const send = async (r: Row) => {
    setSending(r.key);
    try {
      const res = await fetch('/api/admin/send-invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ invoiceNumber: r.invoiceNumber, via: 'EMAIL', format: 'pdf' }) });
      const j = await res.json();
      if (!res.ok) showToast(j.error || 'Could not send', 'error');
      else showToast('Receipt emailed with a PDF attached', 'success');
    } catch { showToast('Network error', 'error'); }
    setSending(null);
  };

  const copy = (href: string) => {
    void navigator.clipboard.writeText(window.location.origin + href);
    showToast('Link copied', 'success');
  };

  return (
    <div className="p-5 md:p-10 max-w-5xl mx-auto space-y-8">
      <PageHeader
        title="Receipts"
        description="Every payment you have received, and a quick way to issue a receipt for money paid outside an invoice."
        actions={<Button size="sm" onClick={() => setOpen(!open)}><Plus className="w-4 h-4 mr-1.5" /> New receipt</Button>}
      />

      {open && (
        <div className="rounded-2xl border border-theme bg-[var(--bg-card)] p-5 md:p-7 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className={lab}>Received from</label><input className={field} value={client} onChange={(e) => setClient(e.target.value)} /></div>
            <div><label className={lab}>Email (to send it)</label><input type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className={lab}>For</label><input className={field} placeholder="e.g. Website design, final payment" value={forWhat} onChange={(e) => setForWhat(e.target.value)} /></div>
            <div><label className={lab}>Currency</label><select className={field} value={currency} onChange={(e) => setCurrency(e.target.value)}>{Object.entries(CURRENCIES).map(([code, c]) => <option key={code} value={code}>{c.label}</option>)}</select></div>
            <div><label className={lab}>Amount</label><input inputMode="decimal" className={field} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div><label className={lab}>Date received</label><input type="date" className={field} value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div><label className={lab}>Method</label><select className={field} value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></div>
            <div><label className={lab}>Reference (optional)</label><input className={field} value={reference} onChange={(e) => setReference(e.target.value)} /></div>
            <div><label className={lab}>Phone (optional)</label><input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          </div>
          <Button onClick={create} loading={saving} loadingText="Saving…">Create receipt</Button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-secondary">Loading…</p>
      ) : rows.length === 0 ? (
        <EmptyState title="No receipts yet" description="Receipts appear here when you mark an invoice payment as paid, or create one above." />
      ) : (
        <div className="rounded-2xl border border-theme divide-y divide-[var(--border)] bg-[var(--bg-card)]">
          {rows.map((r) => (
            <div key={r.key} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{r.client}</p>
                <p className="text-xs text-secondary truncate">{r.label}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-semibold">{money(r.amount, r.currency)}</p>
                <p className="text-xs text-secondary">{shortDate(r.paidAt)}</p>
              </div>
              <div className="flex gap-1.5">
                <Link href={r.href} target="_blank" className="p-2 rounded-lg hover:bg-hover" aria-label="Open receipt"><ExternalLink className="w-4 h-4" /></Link>
                <button type="button" onClick={() => copy(r.href)} className="p-2 rounded-lg hover:bg-hover" aria-label="Copy link"><Copy className="w-4 h-4" /></button>
                {r.canEmail && (
                  <button type="button" disabled={sending === r.key} onClick={() => send(r)} className="p-2 rounded-lg hover:bg-hover disabled:opacity-50" aria-label="Email receipt"><Mail className="w-4 h-4" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
