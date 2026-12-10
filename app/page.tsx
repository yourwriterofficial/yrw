import Link from 'next/link';
import { ArrowRight, Check, Mail, MessageCircle } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import Reveal from './components/Reveal';
import { CONTACT, FAQ, PROCESS, SERVICES, SITES } from '@/lib/portfolio';

const wrap = 'max-w-[1160px] mx-auto px-[var(--page-gutter)]';
const kicker = 'text-xs font-semibold uppercase tracking-[0.24em] text-accent';
const h2 = 'serif mt-3 text-4xl sm:text-6xl font-semibold leading-[1.03]';
const quoteHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Project quote request')}&body=${encodeURIComponent('Hi, I need help with:\n\nDeadline:\n\n')}`;

const btnPrimary = 'inline-flex items-center gap-2 h-13 px-7 py-3.5 rounded-full bg-accent text-[var(--accent-foreground)] font-medium hover:bg-accent-hover transition-colors';
const btnGhost = 'inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[var(--border-strong)] font-medium hover:bg-hover transition-colors';

export default function PortfolioPage() {
  return (
    <div className="paper min-h-screen overflow-x-hidden">
      <Header />

      {/* Hero */}
      <section className={`${wrap} pt-36 sm:pt-44 pb-20 sm:pb-28`}>
        <Reveal>
          <p className={kicker}>Research · Writing · Software</p>
          <h1 className="serif mt-6 max-w-5xl text-[2.8rem] sm:text-7xl lg:text-[6rem] font-semibold leading-[0.98]">
            Words, data and software that hold up under pressure.
          </h1>
          <div className="mt-10 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-end">
            <p className="text-lg sm:text-xl text-secondary leading-relaxed max-w-xl">
              We write the dissertation, run the analysis, design the CV and build the product. Message us and a real person replies within five minutes.
            </p>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a href={quoteHref} className={btnPrimary}><Mail className="w-4 h-4" /> Get a reply in 5 minutes</a>
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={btnGhost}><MessageCircle className="w-4 h-4" /> WhatsApp</a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Work teaser */}
      <section id="work" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme">
        <div className={wrap}>
          <Reveal>
            <p className={kicker}>Portfolio and samples</p>
            <h2 className={`${h2} max-w-3xl`}>Judge the work, not the promise.</h2>
            <p className="mt-5 max-w-xl text-secondary leading-relaxed">
              Live products we built and run, plus original samples of our CVs, writing and statistics work.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-5">
              {SITES.map((s) => (
                <li key={s.name}>
                  <div className="site-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.image} alt={`${s.name} home page`} width={1060} height={670} loading="lazy" className="w-full aspect-[1060/670] object-cover object-top block" />
                  </div>
                  <p className="serif mt-3 text-lg font-semibold">{s.name}</p>
                  <p className="text-xs uppercase tracking-widest text-secondary">{s.kind}</p>
                </li>
              ))}
            </ul>
            <Link href="/work" className={`${btnPrimary} mt-12`}>View the full portfolio and samples <ArrowRight className="w-4 h-4" /></Link>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme">
        <div className={wrap}>
          <Reveal>
            <p className={kicker}>Services</p>
            <h2 className={`${h2} max-w-3xl`}>What we take on.</h2>
          </Reveal>
          <div className="mt-12 divide-y divide-[var(--border)] border-y border-theme">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title}>
                <article className="grid lg:grid-cols-[1fr_1.2fr_1fr] gap-6 lg:gap-12 py-9">
                  <div className="flex gap-5">
                    <span className="serif text-accent text-lg pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="serif text-2xl font-semibold leading-tight">{s.title}</h3>
                  </div>
                  <p className="text-secondary leading-relaxed">{s.summary}</p>
                  <ul className="space-y-2 text-sm text-secondary">
                    {s.covers.map((c) => <li key={c} className="flex gap-3"><Check className="w-4 h-4 mt-0.5 text-accent shrink-0" />{c}</li>)}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme bg-secondary">
        <div className={wrap}>
          <Reveal>
            <p className={kicker}>Process</p>
            <h2 className={`${h2} max-w-3xl`}>Brief to handover, in four steps.</h2>
          </Reveal>
          <ol className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS.map((p, i) => (
              <li key={p.title}>
                <Reveal delay={i * 80}>
                  <span className="serif text-6xl text-accent leading-none">{i + 1}</span>
                  <h3 className="mt-4 font-semibold text-lg">{p.title}</h3>
                  <p className="mt-2 text-secondary leading-relaxed">{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme">
        <div className="max-w-[820px] mx-auto px-[var(--page-gutter)]">
          <Reveal>
            <p className={kicker}>Questions</p>
            <h2 className={h2}>Asked before every project.</h2>
          </Reveal>
          <div className="mt-10 divide-y divide-[var(--border)] border-y border-theme">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-accent text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-secondary leading-relaxed max-w-2xl">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 pb-[var(--section-y)]">
        <div className={wrap}>
          <Reveal>
            <div className="rounded-[2rem] bg-[#0f2a22] text-[#f5f0e6] p-10 sm:p-20">
              <h2 className="serif max-w-3xl text-4xl sm:text-6xl font-semibold leading-[1.02]">Send the brief. Hear back in five minutes.</h2>
              <p className="mt-6 max-w-xl text-lg text-[#c9d6cf] leading-relaxed">
                Tell us what you need and when. You get a reply fast, then a clear scope, price and timeline. No payment until you agree.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <a href={quoteHref} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#f5f0e6] text-[#0f2a22] font-medium hover:bg-white transition-colors"><Mail className="w-4 h-4" /> {CONTACT.email}</a>
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#f5f0e6]/40 font-medium hover:bg-white/10 transition-colors"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
              </div>
              <p className="mt-10 text-sm text-[#9fb2a8]">YRW Innovative Systems · a registered business, trading as YourResearchWriter</p>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
