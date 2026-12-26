import type { Metadata } from 'next';
import LegalPage from '@/app/components/LegalPage';
import { CONTACT } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that apply to work agreed with YourResearchWriter.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="26 December 2026"
      intro="These terms apply to work agreed with YRW Innovative Systems, trading as YourResearchWriter. The scope, price and timeline of each project are confirmed in writing and on the invoice before work begins."
    >
      <section>
        <h2>Quotes and invoices</h2>
        <p>Every project starts with a written scope and price. Each invoice states its currency (Nigerian Naira, US dollars, USDT or Bitcoin) and is payable in the ways shown on it, which may include card, bank transfer or crypto. Online payments are processed by Paystack or Paymonetra. Crypto transfers cannot be reversed, so check the address and network before you send. A receipt is issued once payment is confirmed.</p>
      </section>
      <section>
        <h2>Delivery and revisions</h2>
        <p>Work is delivered in the stages agreed in the scope. Reasonable revisions within the agreed scope are included. Changes outside the scope are quoted separately.</p>
      </section>
      <section>
        <h2>Ownership</h2>
        <p>On full payment, ownership of the delivered work passes to the client. Until then it remains the property of YourResearchWriter.</p>
      </section>
      <section>
        <h2>Confidentiality</h2>
        <p>Client briefs, drafts and files are kept confidential and are not published or shared.</p>
      </section>
      <section>
        <h2>Academic integrity</h2>
        <p>Writing and research work is provided as reference and study material. Clients are responsible for using it in line with their institution&apos;s rules.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Questions about these terms: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
      </section>
    </LegalPage>
  );
}
