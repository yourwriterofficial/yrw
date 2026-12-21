import type { ReactNode } from 'react';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

/** Shared frame for the legal pages: the site header and footer around readable, narrow text. */
export default function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro?: string; children: ReactNode }) {
  return (
    <div className="paper min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-[var(--page-gutter)] pt-28 pb-16">
        <article className="max-w-3xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">YourResearchWriter</p>
          <h1 className="serif text-4xl sm:text-5xl font-semibold leading-[1.05] mt-3">{title}</h1>
          <p className="text-sm text-secondary mt-3">Last updated {updated}</p>
          {intro && <p className="mt-6 text-base leading-relaxed text-secondary">{intro}</p>}
          <div className="mt-10 space-y-8 text-[15px] leading-relaxed [&_h2]:[font-family:var(--font-fraunces),Georgia,serif] [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mb-2 [&_h2]:text-primary [&_p]:text-secondary [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ul]:text-secondary [&_a]:text-accent [&_a]:underline [&_strong]:text-primary">
            {children}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
