import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import Reveal from './components/Reveal';
import { CONTACT, FACTS, SERVICES, WORK, PROCESS, PRINCIPLES } from '@/lib/portfolio';

const wrap = 'max-w-[1160px] mx-auto px-[var(--page-gutter)]';
const kicker = 'text-xs font-semibold uppercase tracking-[0.22em] text-accent';
const h2 = 'mt-3 text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]';

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-primary text-primary overflow-x-hidden">
      <Header />

      {/* Hero */}
      <section className="relative hero-glow">
        <div className={`${wrap} pt-36 sm:pt-48 pb-20 sm:pb-28`}>
          <Reveal>
            <p className={kicker}>Research · Writing · Software</p>
            <h1 className="mt-6 max-w-4xl text-[2.6rem] sm:text-7xl font-bold tracking-tight leading-[1.02]">
              Careful research. Clean software. <span className="text-accent">Delivered on time.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-lg sm:text-xl text-secondary leading-relaxed">
              An independent studio for academic and professional writing, data analysis and custom software,
              handled directly from first brief to final handover.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-accent text-[var(--accent-foreground)] text-sm font-semibold hover:bg-accent-hover transition-colors">
                <Mail className="w-4 h-4" /> Start a conversation
              </a>
              <a href="#work" className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-theme text-sm font-medium hover:bg-hover transition-colors">
                See selected work
              </a>
            </div>
          </Reveal>

          <Reveal delay={150} className="mt-20 sm:mt-28">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border)] border border-theme rounded-2xl overflow-hidden">
              {FACTS.map((f) => (
                <div key={f.label} className="bg-primary p-6 sm:p-8">
                  <dt className="text-3xl sm:text-4xl font-bold tracking-tight">{f.value}</dt>
                  <dd className="mt-2 text-xs sm:text-sm text-secondary leading-snug">{f.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Selected work */}
      <section id="work" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme">
        <div className={wrap}>
          <Reveal>
            <p className={kicker}>Selected work</p>
            <h2 className={h2}>The kind of work I take on</h2>
            <p className="mt-4 max-w-2xl text-secondary leading-relaxed">
              Client work is confidential, so these describe the engagements delivered rather than naming clients.
            </p>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-2 gap-5">
            {WORK.map((w, i) => (
              <Reveal key={w.title} delay={(i % 2) * 90} className={i === 0 ? 'md:col-span-2' : ''}>
                <article className="work-card h-full rounded-2xl border border-theme p-7 sm:p-9 flex flex-col">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-secondary">{String(i + 1).padStart(2, '0')}</span>
                    <span className="uppercase tracking-widest text-accent font-semibold">{w.field}</span>
                  </div>
                  <h3 className={`mt-8 font-semibold tracking-tight ${i === 0 ? 'text-2xl sm:text-3xl max-w-2xl' : 'text-xl sm:text-2xl'}`}>{w.title}</h3>
                  <p className="mt-3 text-secondary leading-relaxed max-w-2xl">{w.text}</p>
                  <ul className="mt-auto pt-8 flex flex-wrap gap-2">
                    {w.tags.map((t) => (
                      <li key={t} className="text-xs px-3 py-1.5 rounded-full border border-theme text-secondary">{t}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme bg-secondary">
        <div className={wrap}>
          <Reveal>
            <p className={kicker}>Services</p>
            <h2 className={h2}>What we offer</h2>
          </Reveal>
          <div className="mt-12 divide-y divide-[var(--border)] border-y border-theme">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title}>
                <article className="grid lg:grid-cols-[1fr_1.2fr_1fr] gap-6 lg:gap-12 py-9">
                  <div className="flex gap-5">
                    <span className="font-mono text-sm text-secondary pt-1">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">{s.title}</h3>
                  </div>
                  <p className="text-secondary leading-relaxed">{s.summary}</p>
                  <ul className="space-y-2 text-sm text-secondary">
                    {s.covers.map((c) => (
                      <li key={c} className="flex gap-3"><span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" />{c}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process + principles */}
      <section id="process" className="scroll-mt-20 py-[var(--section-y)] border-t border-theme">
        <div className={`${wrap} grid lg:grid-cols-2 gap-16 lg:gap-24`}>
          <div>
            <Reveal>
              <p className={kicker}>Process</p>
              <h2 className={h2}>How we work together</h2>
            </Reveal>
            <ol className="mt-12 relative space-y-9 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
              {PROCESS.map((p, i) => (
                <li key={p.title} className="relative flex gap-5">
                  <Reveal className="flex gap-5">
                    <span className="relative z-10 w-9 h-9 rounded-full bg-primary border border-theme flex items-center justify-center text-sm font-semibold text-accent shrink-0">{i + 1}</span>
                    <div>
                      <h3 className="font-semibold">{p.title}</h3>
                      <p className="mt-1 text-sm text-secondary leading-relaxed">{p.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Reveal>
              <p className={kicker}>Principles</p>
              <h2 className={h2}>What you can expect</h2>
            </Reveal>
            <ul className="mt-12 grid sm:grid-cols-2 gap-4">
              {PRINCIPLES.map((p, i) => (
                <li key={p.title}>
                  <Reveal delay={i * 80}>
                    <div className="h-full rounded-2xl border border-theme p-6">
                      <h3 className="font-semibold">{p.title}</h3>
                      <p className="mt-2 text-sm text-secondary leading-relaxed">{p.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 pb-[var(--section-y)]">
        <div className={wrap}>
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-theme p-8 sm:p-16 hero-glow">
              <p className={kicker}>Contact</p>
              <h2 className="mt-4 max-w-2xl text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">Have a project in mind?</h2>
              <p className="mt-5 max-w-xl text-secondary leading-relaxed">
                Send a short brief and you will get a clear scope, price and timeline, usually within a day.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-accent text-[var(--accent-foreground)] text-sm font-semibold hover:bg-accent-hover transition-colors">
                  <Mail className="w-4 h-4" /> {CONTACT.email}
                </a>
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-theme text-sm font-medium hover:bg-hover transition-colors">
                  <MessageCircle className="w-4 h-4" /> WhatsApp <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
