// Amounts are stored in whole units (naira, dollars, bitcoin), rounded to what each currency allows.
export const CURRENCIES = {
  NGN: { label: 'Naira (₦)', symbol: '₦', decimals: 2 },
  USD: { label: 'US dollar ($)', symbol: '$', decimals: 2 },
  GBP: { label: 'Pound (£)', symbol: '£', decimals: 2 },
  EUR: { label: 'Euro (€)', symbol: '€', decimals: 2 },
  BTC: { label: 'Bitcoin (BTC)', symbol: 'BTC', decimals: 8 },
  USDT: { label: 'Tether (USDT)', symbol: 'USDT', decimals: 2 },
} as const;

export type Currency = keyof typeof CURRENCIES;
export const currencyOf = (value?: string | null): Currency => (value && Object.hasOwn(CURRENCIES, value) ? (value as Currency) : 'NGN');

export const round = (amount: number, currency?: string | null) => {
  const scale = 10 ** CURRENCIES[currencyOf(currency)].decimals;
  return Math.round((Number(amount) || 0) * scale) / scale;
};

export function money(amount: number | string | null | undefined, currency?: string | null) {
  const code = currencyOf(currency);
  const n = round(Number(amount), code);
  const text = n.toLocaleString('en-NG', { minimumFractionDigits: code === 'BTC' || Number.isInteger(n) ? 0 : 2, maximumFractionDigits: CURRENCIES[code].decimals });
  return code === 'BTC' || code === 'USDT' ? `${text} ${code}` : `${CURRENCIES[code].symbol}${text}`;
}

// Each part by its percentage; the last takes what rounding left over.
export function split<T extends { percentage: number }>(parts: T[], total: number, currency: string): (T & { amount: number })[] {
  let used = 0;
  return parts.map((part, i) => {
    const amount = round(i === parts.length - 1 ? total - used : (total * Number(part.percentage)) / 100, currency);
    used += amount;
    return { ...part, amount };
  });
}

// What is owed or received, counted payment by payment and never adding currencies together.
export function totals(invoices: { currency?: string | null; milestones?: { amount: number; paid?: boolean }[] | null }[], paid: boolean) {
  const sums = new Map<Currency, number>();
  for (const invoice of invoices) {
    for (const part of invoice.milestones || []) {
      if (Boolean(part.paid) !== paid) continue;
      const code = currencyOf(invoice.currency);
      sums.set(code, round((sums.get(code) || 0) + Number(part.amount), code));
    }
  }
  return Array.from(sums).map(([code, sum]) => money(sum, code)).join(' + ') || money(0, 'NGN');
}

export type PayTo = { bank_name?: string; account_name?: string; account_number?: string; network?: string; address?: string };
type PaySettings = { bank_name?: string; account_name?: string; account_number?: string; btc_address?: string; usdt_address?: string; usdt_network?: string };

// Where a client sends money for an invoice in this currency.
export function payTo(settings: PaySettings, currency: string): PayTo | null {
  if (currency === 'BTC') return settings.btc_address ? { network: 'Bitcoin', address: settings.btc_address } : null;
  if (currency === 'USDT') return settings.usdt_address ? { network: settings.usdt_network || 'TRC20', address: settings.usdt_address } : null;
  return settings.account_number ? { bank_name: settings.bank_name, account_name: settings.account_name, account_number: settings.account_number } : null;
}
