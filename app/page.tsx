import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import { CONTACT, SERVICES, WORK, PROCESS, PRINCIPLES } from '@/lib/portfolio';

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-primary text-primary overflow-x-hidden">
      <Header />

      {/* Intro */}
      <section className="px-[var(--page-gutter)] pt-32 sm:pt-40 pb-20">
        <div className="max-w-[1100px] mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Research · Writing · Software</p>
          <h1 className="mt-5 max-w-4xl text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Careful research and clean software, delivered on time.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-secondary leading-relaxed">
            YourResearchWriter is an independent studio for academic and professional writing, data analysis, and custom software.
            Every engagement is handled directly, from first brief to final handover.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={`mailto:${CONTACT.email}`}
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-[var(--accent-foreground)] text-sm font-medium hover:bg-accent-hover transition-colors"
            >
              <Mail className="w-4 h-4" /> Start a conversation
            </a>
            <a
              href="#work"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-theme text-sm font-medium hover:bg-hover transition-colors"
            >
              See selected work
            </a>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 px-[var(--page-gutter)] py-[var(--section-y)] border-t border-theme">
        <div className="max-w-[1100px] mx-auto">
          <SectionHead kicker="Services" title="What we offer" />
          <div className="mt-12 grid md:grid-cols-2 gap-px bg-[var(--border)] border border-theme rounded-[var(--radius-card)] overflow-hidden">
            {SERVICES.map((s) => (
              <article key={s.title} className="bg-primary p-8">
                <h3 className="text-xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-3 text-secondary leading-relaxed">{s.summary}</p>
                <ul className="mt-5 space-y-2 text-sm text-secondary">
                  {s.covers.map((c) => (
                    <li key={c} className="flex gap-3"><span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" />{c}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Work */}
      <section id="work" className="scroll-mt-20 px-[var(--page-gutter)] py-[var(--section-y)] border-t border-theme">
        <div className="max-w-[1100px] mx-auto">
          <SectionHead kicker="Selected work" title="Types of engagement" />
          <p className="mt-4 max-w-2xl text-secondary">
            Client work is confidential, so these describe the kind of projects delivered rather than naming clients.
          </p>
          <div className="mt-12 divide-y divide-[var(--border)] border-y border-theme">
            {WORK.map((w, i) => (
              <div key={w.title} className="grid md:grid-cols-[80px_1fr_1.4fr] gap-4 md:gap-8 py-8">
                <span className="text-sm font-mono text-secondary">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{w.title}</h3>
                  <p className="mt-1 text-xs uppercase tracking-widest text-accent">{w.field}</p>
                </div>
                <p className="text-secondary leading-relaxed">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process + principles */}
      <section id="process" className="scroll-mt-20 px-[var(--page-gutter)] py-[var(--section-y)] border-t border-theme">
        <div className="max-w-[1100px] mx-auto grid lg:grid-cols-2 gap-16">
          <div>
            <SectionHead kicker="Process" title="How we work together" />
            <ol className="mt-10 space-y-8">
              {PROCESS.map((p, i) => (
                <li key={p.title} className="flex gap-5">
                  <span className="w-9 h-9 rounded-full border border-theme flex items-center justify-center text-sm font-medium text-accent shrink-0">{i + 1}</span>
                  <div>
                    <h3 className="font-medium">{p.title}</h3>
                    <p className="mt-1 text-sm text-secondary leading-relaxed">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHead kicker="Principles" title="What you can expect" />
            <ul className="mt-10 space-y-8">
              {PRINCIPLES.map((p) => (
                <li key={p.title}>
                  <h3 className="font-medium">{p.title}</h3>
                  <p className="mt-1 text-sm text-secondary leading-relaxed">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 px-[var(--page-gutter)] py-[var(--section-y)] border-t border-theme">
        <div className="max-w-[1100px] mx-auto rounded-[var(--radius-panel)] p-8 sm:p-14" style={{ background: 'var(--g-tonal)' }}>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl">Have a project in mind?</h2>
          <p className="mt-4 text-secondary max-w-xl leading-relaxed">
            Send a short brief and you will get a clear scope, price and timeline, usually within a day.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-[var(--accent-foreground)] text-sm font-medium hover:bg-accent-hover transition-colors">
              <Mail className="w-4 h-4" /> {CONTACT.email}
            </a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-theme text-sm font-medium hover:bg-hover transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function SectionHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{kicker}</p>
      <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">{title}</h2>
    </div>
  );
}
