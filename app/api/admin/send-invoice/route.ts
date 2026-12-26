import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { sendSystemEmail } from '@/lib/emailService';
import { emailTemplates } from '@/lib/emailTemplates';
import { renderInvoicePng, renderInvoicePdf } from '@/lib/invoiceRender';
import { money } from '@/lib/money';

const WHATSAPP_NUMBER = '2348121443666';

/**
 * Sends an invoice or receipt to its client, by email or WhatsApp, and records
 * how/when it was sent. Accepts either an existing `invoiceNumber`, or an
 * `orderId` (in which case the invoice is created/refreshed from the order
 * first — so admins can "Send as Invoice" straight from the orders table).
 * `format` (optional): 'image' | 'pdf' — when set, the invoice is rendered and
 * either attached to the email (real attachment) or uploaded to a private
 * storage bucket and linked via a time-limited signed URL for WhatsApp
 * (wa.me can't carry a native file attachment, only a pre-filled message).
 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  try {
    const { invoiceNumber, via, format } = await req.json();
    if (!invoiceNumber || (via !== 'EMAIL' && via !== 'WHATSAPP')) {
      return NextResponse.json({ error: 'invoiceNumber and via (EMAIL|WHATSAPP), are required.' }, { status: 400 });
    }
    const wantsFile = format === 'image' || format === 'pdf';

    const { data: invoice, error } = await guard.admin
      .from('custom_invoices')
      .select('*')
      .eq('invoice_number', invoiceNumber)
      .single();
    if (error || !invoice) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }

    const docWord = invoice.status === 'PAID' ? 'Receipt' : 'Invoice';
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin;
    const invoiceUrl = `${baseUrl}/invoice/${invoice.invoice_number}`;

    let whatsappUrl: string | undefined;

    // Render + store the file once, reused by whichever channel needs it.
    let fileBuffer: Buffer | null = null;
    let fileExt = format === 'pdf' ? 'pdf' : 'png';
    if (wantsFile) {
      fileBuffer = format === 'pdf' ? await renderInvoicePdf(invoice) : await renderInvoicePng(invoice);
    }

    if (via === 'EMAIL') {
      if (!invoice.email) {
        return NextResponse.json({ error: 'This invoice has no client email on file.' }, { status: 400 });
      }
      const tpl = emailTemplates.invoiceIssued({
        legal_name: invoice.client_name || 'Client',
        invoice_number: invoice.invoice_number,
        total_amount: Number(invoice.total_amount || 0),
        currency: invoice.currency,
        invoice_url: invoiceUrl,
        project_title: invoice.project_title,
        is_receipt: invoice.status === 'PAID',
      });
      const attachments = fileBuffer
        ? [{ filename: `${docWord.toLowerCase()}-${invoice.invoice_number}.${fileExt}`, content: fileBuffer }]
        : undefined;
      await sendSystemEmail({ to: invoice.email, subject: tpl.subject, html: tpl.html, attachments });
    } else {
      let shareLink = invoiceUrl;
      if (fileBuffer) {
        const storagePath = `${invoice.invoice_number}/${docWord.toLowerCase()}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await guard.admin.storage
          .from('invoices')
          .upload(storagePath, fileBuffer, {
            contentType: fileExt === 'pdf' ? 'application/pdf' : 'image/png',
            upsert: true,
          });
        if (!uploadErr) {
          const { data: signedData } = await guard.admin.storage
            .from('invoices')
            .createSignedUrl(storagePath, 60 * 60 * 24 * 7); // 7 days
          if (signedData?.signedUrl) shareLink = signedData.signedUrl;
        }
      }
      const msg = `Hi ${invoice.client_name || ''}, here is your ${docWord.toLowerCase()} #${invoice.invoice_number} from YRW Innovative Systems (${money(invoice.total_amount, invoice.currency)}): ${shareLink}`;
      const phone = (invoice.phone || '').replace(/[^0-9]/g, '');
      const target = phone && phone.length >= 10 ? phone : WHATSAPP_NUMBER;
      whatsappUrl = `https://wa.me/${target}?text=${encodeURIComponent(msg)}`;
    }

    await guard.admin
      .from('custom_invoices')
      .update({ sent_via: via, sent_at: new Date().toISOString() })
      .eq('id', invoice.id);

    return NextResponse.json({ success: true, whatsappUrl });
  } catch (err: any) {
    console.error('send-invoice error:', err);
    return NextResponse.json({ error: err.message || 'Failed to send invoice' }, { status: 500 });
  }
}
