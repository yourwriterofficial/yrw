import type { ReactNode } from 'react';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

/** Shared frame for the legal pages: the site header and footer around readable, narrow text. */
export default function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro?: string; children: ReactNode }) {
  return (
    <div className="paper min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-4 sm:px-6 pt-28 pb-14">
        <article className="max-w-3xl mx-auto">
          <h1 className="serif text-4xl sm:text-5xl font-semibold">{title}</h1>
          <p className="text-sm text-secondary mt-2">Last updated {updated}</p>
          {intro && <p className="mt-6 text-base leading-relaxed text-secondary">{intro}</p>}
          <div className="mt-8 space-y-8 text-[15px] leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-2 [&_h2]:text-primary [&_p]:text-secondary [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ul]:text-secondary [&_a]:text-accent [&_a]:underline [&_strong]:text-primary">
            {children}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
