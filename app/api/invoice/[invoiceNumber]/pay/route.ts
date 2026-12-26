import { NextResponse } from 'next/server';
import { overLimit, clientIp } from '@/lib/rateLimit';
import { loadInvoice, paymentDeps } from '@/lib/invoiceStore';
import { startCheckout } from '@/lib/invoicePay';

export async function POST(request: Request, { params }: { params: Promise<{ invoiceNumber: string }> }) {
  if (overLimit(`invoice-pay:${clientIp(request)}`, 15, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  }
  const invoice = await loadInvoice((await params).invoiceNumber);
  if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  const origin = (process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/+$/, '');
  const { method } = await request.json().catch(() => ({ method: 'card' }));
  const { url, error } = await startCheckout(invoice, origin, paymentDeps(invoice.invoice_number), method || 'card');
  return error ? NextResponse.json({ error }, { status: 502 }) : NextResponse.json({ url });
}
