// lib/emailTemplates.ts

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://yourresearchwriter.com.ng';

const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString('en-NG')}`;

// High-End Professional Base HTML Template
// Table-based layout with explicit widths/bgcolor attributes so it degrades
// gracefully in Outlook desktop (which ignores max-width on divs, CSS
// gradients, and border-radius) while still looking sharp in Gmail/Apple
// Mail/etc. Keep this light-background + solid-color approach — no
// gradients or background-clip:text — to avoid unreadable text in clients
// that strip unsupported CSS.
const baseLayout = (content: string) => {
  const headerBg = '#065f46';
  const badgeText = 'Official Service Notification';
  const badgeColor = '#a7f3d0';
  const siteUrl = SITE_URL;
  const logoHtml = `<a href="${SITE_URL}" class="logo">YourResearch<span>Writer</span></a>`;
  const footerText = `© ${new Date().getFullYear()} YRW Innovative Systems (YourResearchWriter). Plagiarism-Free Academic &amp; Professional Writing.<br>Direct Support: <a href="https://wa.me/2348121443666">WhatsApp Customer Desk</a>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>YourResearchWriter</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background-color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #18181b;
    }
    .brand-badge {
      display: inline-block;
      padding: 4px 12px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 100px;
      color: ${badgeColor};
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    .logo {
      font-size: 24px;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -0.5px;
      text-decoration: none;
    }
    .logo span {
      color: #6ee7b7;
    }
    h1 {
      font-size: 21px;
      font-weight: 800;
      color: #18181b;
      margin-bottom: 14px;
      letter-spacing: -0.3px;
    }
    h2 {
      font-size: 16px;
      font-weight: 800;
      color: #059669;
      margin-bottom: 12px;
    }
    p {
      font-size: 14px;
      color: #3f3f46;
      margin-bottom: 16px;
    }
    .card {
      background: #f9fafb;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 22px;
      margin: 20px 0;
    }
    .card-label {
      font-size: 10px;
      color: #71717a;
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 6px;
    }
    .order-id {
      font-size: 18px;
      font-weight: 800;
      color: #18181b;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .price-tag {
      font-size: 30px;
      font-weight: 900;
      color: #059669;
      margin: 10px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: #059669;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 6px;
      font-weight: 800;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 20px;
    }
    .divider {
      height: 1px;
      background: #e4e4e7;
      margin: 18px 0;
    }
    .badge-status {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 100px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      background: #ecfdf5;
      color: #059669;
      border: 1px solid #a7f3d0;
    }
    .footer {
      padding: 22px 32px;
      text-align: center;
      font-size: 11px;
      color: #a1a1aa;
      border-top: 1px solid #e4e4e7;
      background: #fafafa;
    }
    .footer a {
      color: #059669;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body style="background-color:#f4f4f5;">
<!--[if mso]>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;">
    <tr>
      <td align="center" style="padding: 30px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#ffffff; border:1px solid #e4e4e7; border-radius:16px; overflow:hidden;">
          <tr>
            <td bgcolor="${headerBg}" style="background-color:${headerBg}; padding:32px 32px; text-align:center;">
              <div class="brand-badge">${badgeText}</div>
              <div>${logoHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td class="footer">
              ${footerText}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
<!--[if mso]></td></tr></table><![endif]-->
</body>
</html>
`;
};

/**
 * "Bulletproof" CTA button. Outlook's Word rendering engine ignores padding on
 * <a>, which turned the old .cta-button into a plain text link — so we emit a
 * VML rounded rect for MSO and a normal padded anchor everywhere else.
 */
export const ctaButton = (text: string, url: string) => `
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 22px;">
        <tr><td align="center">
          <!--[if mso]>
          <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:46px;v-text-anchor:middle;width:300px;" arcsize="13%" fillcolor="#059669" stroke="f">
            <w:anchorlock/>
            <center style="color:#ffffff;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;">${text}</center>
          </v:roundrect>
          <![endif]-->
          <!--[if !mso]><!-->
          <a href="${url}" class="cta-button" style="display:inline-block;background-color:#059669;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:6px;font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">${text}</a>
          <!--<![endif]-->
        </td></tr>
      </table>`;

export const emailTemplates = {
  // Client: Order confirmation (immediately after submission)
  invoiceIssued: (data: { legal_name: string; invoice_number: string; total_amount: number; invoice_url: string; project_title?: string; is_receipt?: boolean }) => ({
    subject: `${data.is_receipt ? 'Receipt' : 'Invoice'} ${data.invoice_number} from YRW Innovative Systems`,
    html: baseLayout(`
      <h1>${data.is_receipt ? 'Payment received, thank you' : 'Your invoice is ready'}</h1>
      <p>Dear ${data.legal_name}, ${data.is_receipt ? `here is your receipt <strong>#${data.invoice_number}</strong>` : `invoice <strong>#${data.invoice_number}</strong>`} for ${formatNaira(data.total_amount)}${data.project_title ? ` (${data.project_title})` : ''}.</p>
      ${ctaButton(data.is_receipt ? 'View receipt' : 'View invoice', data.invoice_url)}
    `),
  }),

  magicLinkLogin: (data: { name: string; actionLink: string; title?: string; introHtml?: string; ctaText?: string }) => ({
    subject: data.title || 'Your login link — YourResearchWriter',
    html: baseLayout(`
      <h1>${data.title || 'Access Your Dashboard'}</h1>
      <p>Hi ${data.name},</p>
      ${data.introHtml || '<p>Click the button below to securely log in — no password needed.</p>'}
      ${ctaButton(data.ctaText || 'Log In Now', data.actionLink)}
    `),
  }),


};

/** Wraps message content in the YourResearchWriter email design. */
export function emailShell(bodyHtml: string, ctaText?: string, ctaUrl?: string): string {
  return baseLayout(`${bodyHtml}${ctaText && ctaUrl ? ctaButton(ctaText, ctaUrl) : ''}`);
}
