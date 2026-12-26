import { NextResponse } from 'next/server';
import { overLimit, clientIp } from '@/lib/rateLimit';
import { loadInvoice, paymentDeps } from '@/lib/invoiceStore';
import { confirmPayments, noticeNumber } from '@/lib/invoicePay';

// A notice from the payment router. It only names the invoice; the provider is asked whether it was paid.
export async function POST(request: Request) {
  if (overLimit(`webhook:${clientIp(request)}`, 300, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }
  const invoice = await loadInvoice(noticeNumber(await request.json().catch(() => null)));
  return NextResponse.json(invoice ? await confirmPayments(invoice, paymentDeps(invoice.invoice_number)) : { paid: 0 });
}
