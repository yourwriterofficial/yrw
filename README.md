# YourResearchWriter

Portfolio site for yourresearchwriter.com.ng, with an admin-only area for invoices, receipts, inbox and email.

- Next.js 16, Supabase (admin sign-in and data), Resend/Brevo (email).
- Public pages: portfolio home, privacy, terms. There are no visitor accounts or online payments.
- Admin: `/login` then `/admin` (invoices and receipts, inbox, send email, settings).

## Develop

```bash
npm install
npm run dev
```

## Deploy (Cloudflare Workers)

```bash
npm run deploy:cloudflare
```

This builds with OpenNext and deploys the `researchwriter` worker defined in `wrangler.jsonc`. Secrets (Supabase service key, email keys, VAPID private key, etc.) are set with `npx wrangler secret put <NAME>`.

Portfolio copy lives in `lib/portfolio.ts`.
