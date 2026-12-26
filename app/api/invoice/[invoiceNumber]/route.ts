import { NextResponse } from 'next/server';
import { overLimit, clientIp } from '@/lib/rateLimit';
import { loadInvoice } from '@/lib/invoiceStore';
import { payMethods } from '@/lib/invoicePay';

// Anyone holding an invoice's link may read that one invoice. Fetched with the service-role client,
// so the table itself stays closed to the public.
export async function GET(request: Request, { params }: { params: Promise<{ invoiceNumber: string }> }) {
  if (overLimit(`invoice:${clientIp(request)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a few minutes.' }, { status: 429 });
  }
  const data = await loadInvoice((await params).invoiceNumber);
  if (!data) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

  // References and checkout addresses stay on the server.
  const { payment_attempts, ...invoice } = data;
  return NextResponse.json({
    invoice,
    methods: payMethods(data, { paystack: process.env.PAYSTACK_SECRET_KEY, paymonetra: process.env.PAYMONETRA_SECRET_KEY }),
    waiting: (payment_attempts || []).some((a) => !a.done),
  });
}
