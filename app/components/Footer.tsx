import Link from 'next/link';
import { CONTACT } from '@/lib/portfolio';

export default function Footer() {
  return (
    <footer className="border-t border-theme pt-12 pb-safe bg-card">
      <div className="max-w-[1100px] mx-auto px-[var(--page-gutter)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-10">
          <div>
            <div className="serif text-xl font-semibold">YourResearchWriter</div>
            <p className="text-xs text-secondary mt-2 max-w-xs leading-relaxed">
              Research, writing and software by YRW Innovative Systems, for clients across Nigeria and beyond.
            </p>
          </div>
          <div className="text-sm text-secondary space-y-1">
            <a href={`mailto:${CONTACT.email}`} className="block hover:text-primary">{CONTACT.email}</a>
            <a href={CONTACT.whatsapp} className="block hover:text-primary" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
        <div className="py-6 border-t border-theme flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-secondary">
          <p>© {new Date().getFullYear()} YRW Innovative Systems. YourResearchWriter is our trading name. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-primary">Privacy</Link>
            <Link href="/terms" className="hover:text-primary">Terms</Link>
            <Link href="/login" className="hover:text-primary">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
