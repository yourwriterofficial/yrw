'use client';

import React, { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { money, round, type PayTo } from '@/lib/money';

interface Milestone {
  name: string;
  percentage: number;
  amount: number;
  paid: boolean;
  delivered: boolean;
  paid_at: string | null;
  tx_ref: string | null;
  trigger: string;
}

interface Invoice {
  id: string;
  invoice_number: string;
  client_name: string;
  email: string;
  company_name: string | null;
  address: string | null;
  phone: string | null;
  project_title?: string | null;
  project_description?: string | null;
  deliverables: { category: string; items: string[] }[];
  additional_services: string[];
  timeline: { phase: string; weeks: string; deliverables: string }[];
  exclusions: string[];
  terms: string[];
  payment_details?: PayTo | null;
  currency?: string | null;
  total_amount: number;
  milestones: Milestone[];
  status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID';
  created_at: string;
}

// How each way of paying online reads on the page.
const WAYS = {
  card: ['by card', 'Card, bank or USSD on a secure payment page.'],
  transfer: ['by bank transfer', 'A one-time account number from Paymonetra. Confirms itself.'],
  usdt: ['in USDT', 'Handled by Paymonetra and confirmed automatically.'],
} as const;
type Way = keyof typeof WAYS;

const dateOf = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function InvoiceDocument() {
  const { id: invoiceNumber } = useParams<{ id: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const paymentParam = search.get('payment');

  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [contactEmail, setContactEmail] = useState('yourwriterofficial@gmail.com');
  const [error, setError] = useState('');
  const [methods, setMethods] = useState<Way[]>([]);
  const [paying, setPaying] = useState(false);
  // Where an earlier payment stands, after coming back from the payment page.
  const [status, setStatus] = useState<'' | 'checking' | 'paid' | 'waiting' | 'unreachable'>('');
  const [failedWay, setFailedWay] = useState<Way | null>(null);
  const starting = useRef(false);

  // Asks whether an earlier payment went through. Safe to repeat: it never charges.
  // Returns true when another payment should not be started: paid, or we could not tell.
  const settle = useCallback(async () => {
    const base = `/api/invoice/${encodeURIComponent(invoiceNumber)}`;
    setStatus('checking');
    try {
      const check = await fetch(`${base}/check`, { method: 'POST' });
      if (!check.ok) throw new Error();
      if (!(await check.json()).paid) {
        setStatus('waiting');
        return false;
      }
      const fresh = await (await fetch(base)).json();
      setInvoice(fresh.invoice);
      setMethods(fresh.methods || []);
      setStatus('paid');
      return true;
    } catch {
      setStatus('unreachable');
      return true;
    }
  }, [invoiceNumber]);

  // Back from the payment page can restore this page from cache with its buttons still locked.
  useEffect(() => {
    const show = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      starting.current = false;
      setPaying(false);
      void settle();
    };
    window.addEventListener('pageshow', show);
    return () => window.removeEventListener('pageshow', show);
  }, [settle]);

  useEffect(() => {
    if (!invoiceNumber) return;
    (async () => {
      try {
        supabase.from('invoice_defaults').select('contact_email').eq('id', 1).maybeSingle()
          .then(({ data }) => { if (data?.contact_email) setContactEmail(data.contact_email); });
        const res = await fetch(`/api/invoice/${encodeURIComponent(invoiceNumber)}`);
        const json = await res.json();
        if (!res.ok || !json.invoice) setError('Invoice not found.');
        else {
          setInvoice(json.invoice);
          setMethods(json.methods || []);
          // Back from the payment page, or paid earlier without returning: ask, then reload.
          if (json.waiting) void settle();
        }
      } catch {
        setError('We could not load this invoice.');
      } finally {
        setLoading(false);
      }
    })();
  }, [invoiceNumber, settle]);

  if (loading) return <div className="paper min-h-screen flex items-center justify-center text-secondary text-sm">Loading…</div>;

  if (!invoice) {
    return (
      <div className="paper min-h-screen flex flex-col items-center justify-center text-center p-6">
        <h1 className="serif text-3xl font-semibold">Document not found</h1>
        <p className="text-secondary text-sm mt-2 max-w-sm">The link may be wrong, or the document was removed.</p>
        <button onClick={() => router.push('/')} className="min-h-11 mt-5 text-accent font-semibold hover:underline text-sm">Go to the home page</button>
      </div>
    );
  }

  const milestones = invoice.milestones || [];
  const fullyPaid = invoice.status === 'PAID' || (milestones.length > 0 && milestones.every((m) => m.paid));
  const payIdx = paymentParam !== null ? Number(paymentParam) - 1 : -1;
  const single = payIdx >= 0 && milestones[payIdx]?.paid ? milestones[payIdx] : null;
  const isReceipt = !!single || fullyPaid;
  const nextUnpaid = milestones.findIndex((m) => !m.paid);
  const paidTotal = milestones.filter((m) => m.paid).reduce((s, m) => s + Number(m.amount), 0);
  const balance = Math.max(0, round(Number(invoice.total_amount) - paidTotal, invoice.currency));
  const cash = (n: number) => money(n, invoice.currency);
  const pay = async (method: Way, checkFirst = false) => {
    if (starting.current) return;
    starting.current = true;
    setPaying(true);
    setError('');
    setFailedWay(null);
    // Switching method after a failure: an earlier attempt may already have been paid.
    if (checkFirst && (await settle())) {
      starting.current = false;
      setPaying(false);
      return;
    }
    const res = await fetch(`/api/invoice/${encodeURIComponent(invoice.invoice_number)}/pay`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ method }) }).catch(() => null);
    const json = (await res?.json().catch(() => null)) || {};
    // Buttons stay locked while the payment page opens.
    if (res?.ok && json.url) return window.location.assign(json.url);
    setError(json.error || 'Could not reach the payment page, so you have not been charged. Check your connection and try again.');
    setFailedWay(method);
    starting.current = false;
    setPaying(false);
  };
  const bank = invoice.payment_details;
  const headline = single ? cash(single.amount) : isReceipt ? cash(invoice.total_amount) : cash(balance);
  const rows = single ? [single] : milestones;

  const k = 'text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500';
  const rule = 'border-t border-neutral-200';

  return (
    <div className="paper min-h-screen py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-3xl mx-auto mb-4 flex items-center justify-between print:hidden">
        <button onClick={() => window.history.back()} className="min-h-11 pr-3 text-sm text-secondary hover:text-primary">← Back</button>
        <button onClick={() => window.print()} className="min-h-11 text-sm font-semibold rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] px-5 py-2.5 hover:bg-[var(--accent-hover)]">
          Print or save as PDF
        </button>
      </div>

      <article className="paper-sheet max-w-3xl mx-auto rounded-sm print:shadow-none p-7 sm:p-14 print:p-0">
        <header className="flex flex-col sm:flex-row sm:justify-between gap-6">
          <div>
            <p className="serif text-2xl font-semibold" style={{ color: 'var(--accent)' }}>YRW Innovative Systems</p>
            <p className="text-xs text-neutral-500 mt-1">Trading as YourResearchWriter</p>
            <p className="text-xs text-neutral-500">{contactEmail} · Nigeria</p>
          </div>
          <div className="sm:text-right">
            <p className="serif text-5xl font-semibold leading-none">{isReceipt ? 'Receipt' : 'Invoice'}</p>
            <p className="text-sm text-neutral-600 mt-3 font-mono break-all">{invoice.invoice_number}{single ? `-${payIdx + 1}` : ''}</p>
            <p className="text-xs text-neutral-500 mt-0.5">{single?.paid_at ? `Paid ${dateOf(single.paid_at)}` : `Issued ${dateOf(invoice.created_at)}`}</p>
          </div>
        </header>

        <div className="mt-8 h-[3px] bg-[var(--accent)]" />

        <section className="mt-8 grid sm:grid-cols-2 gap-8">
          <div>
            <p className={k}>{isReceipt ? 'Received from' : 'Billed to'}</p>
            <p className="serif text-2xl font-semibold mt-2">{invoice.client_name}</p>
            {invoice.company_name && <p className="text-sm text-neutral-600">{invoice.company_name}</p>}
            <p className="text-sm text-neutral-600 break-all">{invoice.email}</p>
            {invoice.phone && <p className="text-sm text-neutral-600">{invoice.phone}</p>}
            {invoice.address && <p className="text-sm text-neutral-600">{invoice.address}</p>}
          </div>
          <div className="sm:text-right">
            <p className={k}>{isReceipt ? 'Amount received' : 'Amount due'}</p>
            <p className="serif text-5xl font-semibold mt-2" style={{ color: 'var(--accent)' }}>{headline}</p>
            <p className="text-xs text-neutral-500 mt-1">
              {single ? `Payment ${payIdx + 1} of ${milestones.length}` : fullyPaid ? 'Paid in full' : invoice.status === 'PARTIALLY_PAID' ? 'Part paid' : 'Awaiting payment'}
            </p>
          </div>
        </section>

        <section className={`mt-8 pt-6 ${rule}`}>
          <p className={k}>{isReceipt ? 'For' : 'Project'}</p>
          <p className="serif text-xl font-semibold mt-2">{invoice.project_title || 'Project'}</p>
          {invoice.project_description && <p className="text-sm mt-2 whitespace-pre-line text-neutral-700 leading-relaxed">{invoice.project_description}</p>}
        </section>

        {!single && invoice.deliverables?.length > 0 && (
          <section className={`mt-8 pt-6 ${rule}`}>
            <p className={k}>What is included</p>
            <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
              {invoice.deliverables.map((cat, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold">{cat.category}</p>
                  <ul className="mt-1.5 text-sm text-neutral-700 space-y-1">
                    {(cat.items || []).map((item, j) => <li key={j} className="flex gap-2"><span className="text-[var(--accent)]">✓</span>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {!single && invoice.additional_services?.length > 0 && (
          <section className={`mt-8 pt-6 ${rule}`}>
            <p className={k}>Also included</p>
            <ul className="mt-2 text-sm text-neutral-700 space-y-1">
              {invoice.additional_services.map((x, i) => <li key={i} className="flex gap-2"><span className="text-[var(--accent)]">✓</span>{x}</li>)}
            </ul>
          </section>
        )}

        {!single && invoice.timeline?.length > 0 && (
          <section className={`mt-8 pt-6 ${rule}`}>
            <p className={k}>Schedule</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm min-w-[460px]">
                <thead>
                  <tr className="text-left text-neutral-500 text-xs">
                    <th className="py-1.5 pr-3 font-medium">When</th>
                    <th className="py-1.5 pr-3 font-medium">Phase</th>
                    <th className="py-1.5 font-medium">Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {invoice.timeline.map((t, i) => (
                    <tr key={i}>
                      <td className="py-2 pr-3 whitespace-nowrap">{t.weeks}</td>
                      <td className="py-2 pr-3 font-medium">{t.phase}</td>
                      <td className="py-2 text-neutral-600">{t.deliverables}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className={`mt-8 pt-6 ${rule}`}>
          <p className={k}>{single ? 'Payment' : 'Payments'}</p>
          {status && (
            <div role="status" className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-neutral-800 print:hidden">
              <p>
                {status === 'checking' ? 'Checking your payment…'
                  : status === 'paid' ? 'Payment confirmed. Thank you.'
                  : status === 'unreachable' ? 'We could not check your payment just now. If you were charged, do not pay again.'
                  : 'A payment was started but is not confirmed yet. If you were charged, do not pay again: check again in a few minutes.'}
              </p>
              {(status === 'waiting' || status === 'unreachable') && (
                <button type="button" onClick={() => void settle()} className="mt-2 min-h-11 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold">Check again</button>
              )}
            </div>
          )}
          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3 mt-3 print:hidden" role="alert">
              <p>{error}</p>
              {failedWay && nextUnpaid >= 0 && methods.filter((way) => way !== failedWay).map((way) => (
                <button key={way} type="button" onClick={() => void pay(way, true)} disabled={paying} className="mt-2 mr-2 min-h-11 rounded-full border border-red-300 bg-white px-5 text-sm font-semibold disabled:opacity-50">
                  Pay {cash(milestones[nextUnpaid].amount)} {WAYS[way][0]}
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 divide-y divide-neutral-200 border-y border-neutral-200">
            {rows.map((m, i) => {
              const n = single ? payIdx + 1 : i + 1;
              const isNext = !fullyPaid && !single && i === nextUnpaid;
              return (
                <div key={i} className="py-4 flex justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{n}. {m.name} <span className="text-neutral-500 font-normal">({m.percentage}%)</span></p>
                    {!m.paid && m.trigger && <p className="text-xs text-neutral-500 mt-0.5">Due: {m.trigger}</p>}
                    {m.paid && m.paid_at && <p className="text-xs text-neutral-500 mt-0.5">Paid on {dateOf(m.paid_at)}{m.tx_ref ? ` · Ref ${m.tx_ref}` : ''}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold">{cash(m.amount)}</p>
                    <p className={`text-xs mt-0.5 ${m.paid ? 'text-green-800 font-semibold' : 'text-neutral-500'}`}>{m.paid ? 'Paid' : isNext ? 'Due now' : 'Later'}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {!single && (
            <div className="mt-4 ml-auto max-w-xs text-sm space-y-1">
              <div className="flex justify-between"><span className="text-neutral-600">Total</span><span className="font-semibold">{cash(invoice.total_amount)}</span></div>
              <div className="flex justify-between"><span className="text-neutral-600">Paid</span><span>{cash(paidTotal)}</span></div>
              <div className="flex justify-between border-t border-neutral-900 pt-2 mt-2 text-base"><span className="font-semibold">Balance</span><span className="font-bold">{cash(balance)}</span></div>
            </div>
          )}
        </section>

        {!isReceipt && methods.length > 0 && nextUnpaid >= 0 && (
          <section className="mt-8 print:hidden">
            <p className={k}>Pay online</p>
            {methods.map((way) => (
              <div key={way} className="mt-3">
                <button type="button" onClick={() => pay(way)} disabled={paying} className="min-h-11 text-sm font-semibold rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] px-6 py-3 disabled:opacity-50">Pay {cash(milestones[nextUnpaid].amount)} {WAYS[way][0]}</button>
                <p className="text-xs text-neutral-500 mt-2">{WAYS[way][1]}</p>
              </div>
            ))}
          </section>
        )}

        {!isReceipt && bank?.address && !methods.includes('usdt') && (
          <section className="mt-8 rounded-lg border border-neutral-200 bg-[#fbf8f1] p-5">
            <p className={k}>Pay with {invoice.currency}</p>
            <p className="text-sm mt-2 font-mono font-semibold break-all">{bank.address}</p>
            <p className="text-xs text-neutral-500 mt-1">Send only {invoice.currency} on the {bank.network} network. Money sent any other way is lost. Then send us the transaction ID.</p>
          </section>
        )}

        {!isReceipt && bank?.account_number && (
          <section className="mt-8 rounded-lg border border-neutral-200 bg-[#fbf8f1] p-5">
            <p className={k}>Pay by bank transfer</p>
            <p className="text-sm mt-2">{bank.bank_name} · {bank.account_name} · <span className="font-mono font-semibold">{bank.account_number}</span></p>
            <p className="text-xs text-neutral-500 mt-1">Use <span className="font-mono">{invoice.invoice_number}</span> as the payment reference, then send us the transfer receipt.</p>
          </section>
        )}

        {!single && invoice.exclusions?.length > 0 && (
          <section className={`mt-8 pt-6 ${rule}`}>
            <p className={k}>Not included</p>
            <ul className="mt-2 text-sm text-neutral-700 list-disc pl-5 space-y-0.5">
              {invoice.exclusions.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </section>
        )}

        {!single && !isReceipt && invoice.terms?.length > 0 && (
          <section className={`mt-8 pt-6 ${rule}`}>
            <p className={k}>Terms</p>
            <ol className="mt-2 text-xs text-neutral-600 list-decimal pl-5 space-y-1">
              {invoice.terms.map((t, i) => <li key={i}>{t}</li>)}
            </ol>
          </section>
        )}

        <footer className={`mt-10 pt-5 ${rule} text-center text-xs text-neutral-500`}>
          {isReceipt ? 'Thank you for your payment.' : 'Thank you for your business.'} · YRW Innovative Systems · yourresearchwriter.com.ng
        </footer>
      </article>
    </div>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="paper min-h-screen" />}>
      <InvoiceDocument />
    </Suspense>
  );
}
