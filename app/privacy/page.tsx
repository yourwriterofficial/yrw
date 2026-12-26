import type { Metadata } from 'next';
import LegalPage from '@/app/components/LegalPage';
import { CONTACT } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What personal information YourResearchWriter collects, why, and your choices.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="26 December 2026"
      intro="This is the site of YRW Innovative Systems, trading as YourResearchWriter. It has no visitor accounts. Clients can pay an invoice online from its invoice page. This page explains the personal information we handle."
    >
      <section>
        <h2>What we collect</h2>
        <p>When you email or message us, we receive your name, contact details and whatever you share about your project. When we issue an invoice or receipt, we record the client name, email, phone, company and address needed on it. The brief form on our home page stores nothing on this site: it opens a message in WhatsApp or your email app for you to send.</p>
      </section>
      <section>
        <h2>Payments</h2>
        <p>Card payments are processed by Paystack, and online bank transfers and USDT payments by Paymonetra. We pass them your name, email, the amount and the invoice number as needed to take the payment. Card details are entered on the provider&apos;s own page and never reach us. We keep the payment reference and whether it was paid. Crypto transfers are recorded publicly on their blockchain.</p>
        <p>Anyone who has the link to an invoice can view it, so share it only with people who should see it.</p>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To reply to your enquiry and agree a scope, price and timeline.</li>
          <li>To deliver the work, take payment and send invoices and receipts.</li>
          <li>To keep records required for accounting.</li>
        </ul>
      </section>
      <section>
        <h2>Who sees it</h2>
        <p>Only the site administrator. We do not sell personal data or use client work for marketing. We rely on service providers for hosting, database storage, sending email and processing payments, and they receive only what they need to do that.</p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete the personal data we hold about you. Email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> and we will respond promptly. You may also complain to the Nigeria Data Protection Commission.</p>
      </section>
    </LegalPage>
  );
}
