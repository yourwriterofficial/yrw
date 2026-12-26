// Online payment: card through Paystack, naira transfer and USDT through Paymonetra. Both accounts send
// their webhooks to the payment router, which passes a notice here; a notice is never trusted, each payment
// is confirmed by asking the provider. No imports, so the tests can load this file directly.
export const PAYSTACK_CURRENCIES = ['NGN', 'USD'];
// The smallest and largest USDT payment Paymonetra converts.
export const USDT_LIMITS = [2, 7000];
const REUSE = 30 * 60 * 1000;

export type Method = 'card' | 'transfer' | 'usdt';
export type Part = { name: string; amount: number; paid?: boolean; paid_at?: string | null; tx_ref?: string | null };
export type Attempt = { reference: string; index: number; minor: number; url: string; at: number; done: boolean; extra?: boolean; via?: 'paystack' | 'paymonetra'; id?: string };
export type PayableInvoice = { invoice_number: string; client_name?: string | null; email?: string | null; currency?: string | null; payment_details?: { network?: string } | null; milestones: Part[]; payment_attempts?: Attempt[] | null };
export type Deps = {
  paystack?: string;
  paystackApi?: string;
  paymonetra?: string;
  paymonetraApi?: string;
  fetch?: typeof fetch;
  now?: number;
  save: (patch: { milestones: Part[]; payment_attempts: Attempt[]; status: string }) => Promise<void>;
};

const statusOf = (parts: Part[]) => (parts.every((p) => p.paid) ? 'PAID' : parts.some((p) => p.paid) ? 'PARTIALLY_PAID' : 'PENDING');
const minorOf = (amount: number) => Math.round(Number(amount) * 100);

async function call(deps: Deps, url: string, key: string, body?: unknown) {
  const res = await (deps.fetch || fetch)(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null);
  const json = res && (await res.json().catch(() => null));
  if (!res?.ok) console.error('payment provider', new URL(url).host, res?.status);
  return res?.ok ? json : null;
}

const paystack = async (deps: Deps, path: string, body?: unknown) => {
  const json = await call(deps, (deps.paystackApi || 'https://api.paystack.co') + path, deps.paystack!, body);
  return json?.status ? json.data : null;
};
const paymonetra = (deps: Deps, path: string, body?: unknown) => call(deps, (deps.paymonetraApi || 'https://api.paymonetra.com/v1') + path, deps.paymonetra!, body);

// The ways the next unpaid part can be paid online.
export function payMethods(invoice: PayableInvoice, keys: { paystack?: string; paymonetra?: string }): Method[] {
  const next = invoice.milestones?.find((p) => !p.paid);
  if (!next) return [];
  const methods: Method[] = [];
  if (keys.paystack && invoice.email && PAYSTACK_CURRENCIES.includes(invoice.currency || '')) methods.push('card');
  if (keys.paymonetra && invoice.currency === 'NGN') methods.push('transfer');
  if (keys.paymonetra && invoice.currency === 'USDT' && next.amount >= USDT_LIMITS[0] && next.amount <= USDT_LIMITS[1]) methods.push('usdt');
  return methods;
}

// A checkout for the next unpaid part.
export async function startCheckout(invoice: PayableInvoice, origin: string, deps: Deps, method: Method = 'card'): Promise<{ url?: string; error?: string }> {
  if (!payMethods(invoice, deps).includes(method)) return { error: 'Online payment is not available for this document.' };
  const now = deps.now ?? Date.now();
  const via: Attempt['via'] = method === 'card' ? 'paystack' : 'paymonetra';
  const index = invoice.milestones.findIndex((p) => !p.paid);
  const minor = minorOf(invoice.milestones[index].amount);
  const attempts = invoice.payment_attempts || [];
  const open = attempts.find((a) => !a.done && (a.via || 'paystack') === via && a.index === index && a.minor === minor && now - a.at < REUSE);
  if (open) return { url: open.url };
  // The reference starts with the app's name, which is how the payment router finds its way back here.
  const tail = crypto.randomUUID().slice(0, 8);
  const reference = via === 'paystack' ? `yrw_${invoice.invoice_number}-${index + 1}-${tail}` : `yrw_pm_${invoice.invoice_number}_${index + 1}_${tail}`;
  const callback = `${origin}/invoice/${invoice.invoice_number}`;
  let url: string | undefined;
  let id: string | undefined;
  if (via === 'paystack') {
    const started = await paystack(deps, '/transaction/initialize', {
      email: invoice.email, amount: minor, currency: invoice.currency, reference, callback_url: callback, metadata: { app: 'yourresearchwriter' },
    });
    url = started?.authorization_url;
  } else {
    const usdt = method === 'usdt';
    const started = await paymonetra(deps, usdt ? '/payments/crypto' : '/payments', {
      ...(usdt ? { coin_amount: minor / 100, network: invoice.payment_details?.network === 'BEP20' ? 'bep20' : 'trc20' } : { amount: Math.ceil(minor / 100) }),
      reference,
      description: `Invoice ${invoice.invoice_number}`,
      ...(invoice.email && { customer_email: invoice.email, customer_name: (invoice.client_name || 'Client').slice(0, 80) }),
      ...(callback.startsWith('https://') && { redirect_url: callback }),
    });
    url = started?.checkout_url;
    id = started?.reference;
  }
  if (!url?.startsWith('https://')) return { error: 'The payment page could not be opened. Try again, or use another way to pay.' };
  await deps.save({
    milestones: invoice.milestones,
    payment_attempts: [...attempts, { reference, index, minor, url, at: now, done: false, via, id }].slice(-20),
    status: statusOf(invoice.milestones),
  });
  return { url };
}

async function settled(attempt: Attempt, currency: string | null | undefined, deps: Deps): Promise<{ paid_at?: string } | null> {
  if (attempt.via === 'paymonetra') {
    if (!deps.paymonetra || !attempt.id) return null;
    const payment = await paymonetra(deps, `/payments/${encodeURIComponent(attempt.id)}`);
    const ok = payment?.reference === attempt.id && ['paid', 'overpaid'].includes(payment.status)
      && (!payment.merchant_reference || payment.merchant_reference === attempt.reference);
    return ok ? {} : null;
  }
  if (!deps.paystack) return null;
  const result = await paystack(deps, `/transaction/verify/${encodeURIComponent(attempt.reference)}`);
  return result?.status === 'success' && result.reference === attempt.reference && result.currency === currency && result.amount >= attempt.minor ? result : null;
}

// Asks the providers about checkouts not yet settled and marks what has been paid. Safe to run again.
export async function confirmPayments(invoice: PayableInvoice, deps: Deps): Promise<{ paid: number }> {
  const parts = invoice.milestones.map((p) => ({ ...p }));
  const attempts = (invoice.payment_attempts || []).map((a) => ({ ...a }));
  let paid = 0;
  let changed = false;
  for (const attempt of attempts.filter((a) => !a.done).slice(-5)) {
    const result = await settled(attempt, invoice.currency, deps);
    if (!result) continue;
    const part = parts[attempt.index];
    attempt.done = true;
    changed = true;
    // Money for a part that is already paid has to be seen, so it can be sent back.
    if (!part || part.paid) attempt.extra = true;
    else {
      Object.assign(part, { paid: true, paid_at: result.paid_at || new Date().toISOString(), tx_ref: attempt.reference });
      paid++;
    }
  }
  if (changed) await deps.save({ milestones: parts, payment_attempts: attempts, status: statusOf(parts) });
  return { paid };
}

// The invoice a webhook is about, taken from the reference.
export const noticeNumber = (body: { data?: { reference?: unknown; merchant_reference?: unknown } } | null) =>
  String(body?.data?.merchant_reference || body?.data?.reference || '').match(/[A-Z]{3}-[A-Z0-9]{6,20}/)?.[0] || '';
