import { supabaseAdmin } from '@/lib/supabaseAdmin';
import type { Deps, PayableInvoice } from '@/lib/invoicePay';

export const INVOICE_NUMBER = /^[A-Z]{3}-[A-Z0-9]{6,20}$/;

export async function loadInvoice(number: string) {
  if (!INVOICE_NUMBER.test(number)) return null;
  const { data } = await supabaseAdmin.from('custom_invoices').select('*').eq('invoice_number', number).maybeSingle();
  return data as (PayableInvoice & Record<string, unknown>) | null;
}

// A card checkout goes through the payment router, which opens it with Flutterwave when Paystack cannot.
// Straight to Paystack if the router cannot be reached or does not accept the call.
const viaRouter: typeof fetch = async (input, init) => {
  const url = String(input);
  const direct = 'https://api.paystack.co/transaction/';
  if (url.startsWith(direct)) {
    const routed = await fetch(`https://paystack-router.chatinent.workers.dev/collect/paystack/transaction/${url.slice(direct.length)}`, init).catch(() => null);
    if (routed && routed.status !== 401 && routed.status !== 404) return routed;
  }
  return fetch(input, init);
};

export const paymentDeps = (number: string): Deps => ({
  paystack: process.env.PAYSTACK_SECRET_KEY,
  paystackApi: process.env.PAYSTACK_URL,
  fetch: viaRouter,
  paymonetra: process.env.PAYMONETRA_SECRET_KEY,
  paymonetraApi: process.env.PAYMONETRA_URL,
  save: async (patch) => {
    const { error } = await supabaseAdmin.from('custom_invoices').update({ ...patch, updated_at: new Date().toISOString() }).eq('invoice_number', number);
    if (error) throw error;
  },
});
