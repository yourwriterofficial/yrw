import { ImageResponse } from 'next/og';
import { PDFDocument } from 'pdf-lib';
import { money as format, type PayTo } from '@/lib/money';

export type InvoiceRenderMilestone = { name: string; percentage: number; amount: number; paid: boolean; paid_at?: string | null };

export type InvoiceRenderData = {
  invoice_number: string;
  client_name: string;
  email?: string | null;
  company_name?: string | null;
  project_title?: string | null;
  total_amount: number;
  currency?: string | null;
  milestones?: InvoiceRenderMilestone[];
  created_at: string;
  status: string;
  payment_details?: PayTo | null;
};

const WIDTH = 900;
const INK = '#17130f';
const MUTED = '#6b6253';
const LINE = '#e4dccb';
const GREEN = '#0f4a3a';
const PAPER = '#fbf8f1';

const money = (cur: string, n: number) => format(n, cur);
const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const label = { display: 'flex', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' as const, color: MUTED, fontWeight: 700 };

function buildElement(data: InvoiceRenderData) {
  const cur = data.currency || 'NGN';
  const milestones = data.milestones || [];
  const isReceipt = data.status === 'PAID';
  const paidTotal = milestones.filter((m) => m.paid).reduce((a, m) => a + Number(m.amount), 0);
  const balance = Math.max(0, Number(data.total_amount) - paidTotal);
  const bank = data.payment_details;

  return (
    <div style={{ width: WIDTH, display: 'flex', flexDirection: 'column', background: PAPER, color: INK, fontFamily: 'sans-serif', padding: '56px 64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, color: GREEN }}>YRW Innovative Systems</div>
          <div style={{ display: 'flex', fontSize: 13, color: MUTED, marginTop: 6 }}>Trading as YourResearchWriter</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>{isReceipt ? 'Receipt' : 'Invoice'}</div>
          <div style={{ display: 'flex', fontSize: 14, color: MUTED, marginTop: 4, fontFamily: 'monospace' }}>{data.invoice_number}</div>
        </div>
      </div>

      <div style={{ display: 'flex', height: 2, background: GREEN, marginTop: 28, marginBottom: 28 }} />

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={label}>{isReceipt ? 'Received from' : 'Billed to'}</div>
          <div style={{ display: 'flex', fontSize: 22, fontWeight: 700, marginTop: 8 }}>{data.client_name}</div>
          {data.company_name ? <div style={{ display: 'flex', fontSize: 14, color: MUTED, marginTop: 3 }}>{data.company_name}</div> : null}
          {data.email ? <div style={{ display: 'flex', fontSize: 14, color: MUTED, marginTop: 3 }}>{data.email}</div> : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <div style={label}>{isReceipt ? 'Amount received' : 'Amount due'}</div>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: GREEN, marginTop: 6 }}>{money(cur, isReceipt ? data.total_amount : balance)}</div>
          <div style={{ display: 'flex', fontSize: 13, color: MUTED, marginTop: 2 }}>{isReceipt ? 'Paid in full' : `Issued ${day(data.created_at)}`}</div>
        </div>
      </div>

      {data.project_title ? (
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 30 }}>
          <div style={label}>For</div>
          <div style={{ display: 'flex', fontSize: 18, marginTop: 8 }}>{data.project_title}</div>
        </div>
      ) : null}

      {milestones.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 30, borderTop: `1px solid ${LINE}` }}>
          {milestones.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: `1px solid ${LINE}` }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', fontSize: 16, fontWeight: 700 }}>{m.name}</div>
                <div style={{ display: 'flex', fontSize: 12, color: MUTED, marginTop: 3 }}>
                  {m.percentage}%{m.paid && m.paid_at ? ` · paid ${day(m.paid_at)}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', fontSize: 16, fontWeight: 700, marginRight: 16 }}>{money(cur, m.amount)}</div>
                <div style={{ display: 'flex', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', padding: '5px 12px', borderRadius: 20, color: m.paid ? GREEN : '#a15c07', background: m.paid ? '#dcebe3' : '#f6e8cf' }}>
                  {m.paid ? 'Paid' : 'Due'}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: 20 }}>
        <div style={{ display: 'flex', width: 300, justifyContent: 'space-between', fontSize: 14, color: MUTED }}><div style={{ display: 'flex' }}>Total</div><div style={{ display: 'flex' }}>{money(cur, data.total_amount)}</div></div>
        <div style={{ display: 'flex', width: 300, justifyContent: 'space-between', fontSize: 14, color: MUTED, marginTop: 6 }}><div style={{ display: 'flex' }}>Paid</div><div style={{ display: 'flex' }}>{money(cur, paidTotal)}</div></div>
        <div style={{ display: 'flex', width: 300, justifyContent: 'space-between', fontSize: 18, fontWeight: 700, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${INK}` }}><div style={{ display: 'flex' }}>Balance</div><div style={{ display: 'flex' }}>{money(cur, balance)}</div></div>
      </div>

      {!isReceipt && bank?.address ? (
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 32, padding: 18, border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff' }}>
          <div style={label}>Pay on the {bank.network} network</div>
          <div style={{ display: 'flex', fontSize: 15, marginTop: 8 }}>{bank.address}</div>
        </div>
      ) : null}

      {!isReceipt && bank?.account_number ? (
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 32, padding: 18, border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff' }}>
          <div style={label}>Pay by bank transfer</div>
          <div style={{ display: 'flex', fontSize: 15, marginTop: 8 }}>{bank.bank_name} · {bank.account_name} · {bank.account_number}</div>
          <div style={{ display: 'flex', fontSize: 12, color: MUTED, marginTop: 4 }}>Use {data.invoice_number} as the payment reference.</div>
        </div>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40, fontSize: 12, color: MUTED }}>
        {isReceipt ? 'Thank you for your payment.' : 'Thank you for your business.'} YRW Innovative Systems · yourresearchwriter.com.ng
      </div>
    </div>
  );
}

export async function renderInvoicePng(data: InvoiceRenderData): Promise<Buffer> {
  const milestoneCount = (data.milestones || []).length;
  const height = 640 + milestoneCount * 70 + (data.project_title ? 70 : 0) + ((data.payment_details?.account_number || data.payment_details?.address) && data.status !== 'PAID' ? 120 : 0);
  const image = new ImageResponse(buildElement(data), { width: WIDTH, height });
  const arrayBuffer = await image.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function renderInvoicePdf(data: InvoiceRenderData): Promise<Buffer> {
  const pngBuffer = await renderInvoicePng(data);
  const pdfDoc = await PDFDocument.create();
  const pngImage = await pdfDoc.embedPng(pngBuffer);
  const { width, height } = pngImage;
  const page = pdfDoc.addPage([width, height]);
  page.drawImage(pngImage, { x: 0, y: 0, width, height });
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
