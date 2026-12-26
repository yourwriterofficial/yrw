import { NextResponse } from 'next/server';
import { overLimit, clientIp } from '@/lib/rateLimit';
import { loadInvoice, paymentDeps } from '@/lib/invoiceStore';
import { confirmPayments } from '@/lib/invoicePay';

export async function POST(request: Request, { params }: { params: Promise<{ invoiceNumber: string }> }) {
  if (overLimit(`invoice-check:${clientIp(request)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a few minutes.' }, { status: 429 });
  }
  const invoice = await loadInvoice((await params).invoiceNumber);
  if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  return NextResponse.json(await confirmPayments(invoice, paymentDeps(invoice.invoice_number)));
}
