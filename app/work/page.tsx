import { Mail } from 'lucide-react';
import type { Metadata } from 'next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import { CvCreative, CvExecutive, CvMinimal } from '../components/samples/CvSamples';
import WritingSample from '../components/samples/WritingSample';
import StatsSample from '../components/samples/StatsSample';
import { CONTACT } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'Writing samples',
  description: 'Original CV, essay and statistics samples from YourResearchWriter.',
};

const wrap = 'max-w-[1160px] mx-auto px-[var(--page-gutter)]';
const quoteHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Project quote request')}&body=${encodeURIComponent('Hi, I need help with:\n\nDeadline:\n\n')}`;

export default function WorkPage() {
  return (
    <div className="paper min-h-screen overflow-x-hidden">
      <Header />

      <section className={`${wrap} pt-36 sm:pt-44 pb-16`}>
        <Reveal>
          <h1 className="serif max-w-4xl text-[2.6rem] sm:text-7xl font-semibold leading-[1]">Samples of our writing</h1>
          <p className="mt-6 max-w-xl text-lg text-secondary leading-relaxed">
            Everything here was written and designed from scratch for this page. No copied text, no borrowed templates, no real client details.
          </p>
          <nav className="mt-8 flex flex-wrap gap-3 text-sm">
            {[['#cvs', 'CVs'], ['#writing', 'Writing'], ['#research', 'Research']].map(([h, l]) => (
              <a key={h} href={h} className="px-4 py-2 rounded-full border border-[var(--border-strong)] hover:bg-hover transition-colors">{l}</a>
            ))}
          </nav>
        </Reveal>
      </section>

      <section id="samples" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme bg-secondary">
        <div className={wrap}>
          <div id="cvs" className="scroll-mt-24">
            <Reveal>
              <h3 className="serif text-3xl font-semibold">Premium CVs</h3>
              <p className="mt-2 text-secondary max-w-xl">Three designs for three kinds of career. Each is built to be read in thirty seconds.</p>
            </Reveal>
            <div className="mt-8 flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 -mx-[var(--page-gutter)] px-[var(--page-gutter)] md:mx-0 md:px-0">
              {[
                { c: <CvExecutive />, name: 'Executive', note: 'Senior leadership' },
                { c: <CvMinimal />, name: 'Minimal', note: 'ATS-friendly' },
                { c: <CvCreative />, name: 'Creative', note: 'Design and media' },
              ].map((x, i) => (
                <Reveal key={x.name} delay={i * 90} className="snap-start shrink-0 md:shrink">
                  {x.c}
                  <p className="mt-4 text-sm"><span className="font-semibold">{x.name}</span> <span className="text-secondary">· {x.note}</span></p>
                </Reveal>
              ))}
            </div>
          </div>

          <div id="writing" className="mt-24 scroll-mt-24">
            <Reveal>
              <h3 className="serif text-3xl font-semibold">Writing</h3>
              <p className="mt-2 text-secondary max-w-xl">An original piece, set the way it would be published.</p>
            </Reveal>
            <Reveal className="mt-8"><WritingSample /></Reveal>
          </div>

          <div id="research" className="mt-24 scroll-mt-24">
            <Reveal>
              <h3 className="serif text-3xl font-semibold">Research and statistics</h3>
              <p className="mt-2 text-secondary max-w-xl">A worked analysis: the data, the test, the chart and the write-up, ready to drop into a thesis.</p>
            </Reveal>
            <Reveal className="mt-8"><StatsSample /></Reveal>
          </div>
        </div>
      </section>

      <section className="pb-28 sm:pb-[var(--section-y)]">
        <div className={wrap}>
          <Reveal>
            <div className="rounded-[2rem] bg-[#0f2a22] text-[#f5f0e6] p-10 sm:p-16">
              <h2 className="serif max-w-2xl text-3xl sm:text-5xl font-semibold leading-[1.05]">Want work like this? Say hello.</h2>
              <p className="mt-5 max-w-xl text-[#c9d6cf] leading-relaxed">You will hear back within minutes.</p>
              <a href={quoteHref} className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#f5f0e6] text-[#0f2a22] font-medium hover:bg-white transition-colors"><Mail className="w-4 h-4" /> {CONTACT.email}</a>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
