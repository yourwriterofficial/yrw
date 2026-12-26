import Link from 'next/link';
import Header from './components/Header';
import Footer from './components/Footer';
import Manuscript from './components/landing/Manuscript';
import BriefForm from './components/landing/BriefForm';
import FabGuard from './components/landing/FabGuard';
import SampleGallery from './components/landing/SampleGallery';
import { CONTACT, FAQ, PROCESS, SERVICES } from '@/lib/portfolio';
import s from './landing.module.css';

const hello = `${CONTACT.whatsapp}?text=${encodeURIComponent('Hello, I have a draft or topic I would like help with.')}`;
const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Project quote request')}&body=${encodeURIComponent('Hi, I need help with:\n\nDeadline:\n\n')}`;

/** A small example of the work, shown beside each of the three main services. */
const SPECIMENS = [
  <div key="edit" className={s.slip}>
    <p className={s.slipTitle}>Proofreading marks</p>
    <ul className={s.marks}>
      <li><del>recieved</del> <ins>received</ins></li>
      <li><del>in regards to</del> <ins>about</ins></li>
      <li><del>the data is</del> <ins>the data are</ins></li>
    </ul>
  </div>,
  <div key="ref" className={s.slip}>
    <p className={s.slipTitle}>A reference in APA style (invented source)</p>
    <p className={s.reference}>Bello, A. (2021). Weekly tutoring and examination performance. <em>Journal of Learning Support, 8</em>(2), 41–55.</p>
  </div>,
  <div key="data" className={s.slip}>
    <p className={s.slipTitle}>Mean exam score (illustrative data)</p>
    <dl className={s.bars}>
      <div><dt>Control</dt><dd><span style={{ width: '77%' }} />69.50</dd></div>
      <div><dt>Tutoring</dt><dd><span style={{ width: '86%' }} />77.25</dd></div>
    </dl>
    <p className={s.stat}>t(14) = 3.14, p = .007, d = 1.57</p>
  </div>,
];

export default function LandingPage() {
  const main = SERVICES.slice(0, 3);
  const more = SERVICES.slice(3);

  return (
    <div className={`paper ${s.page}`}>
      <Header onDark />

      <main>
        <section className={s.desk}>
          <div className={`${s.wrap} ${s.heroGrid}`}>
            <div>
              <h1 className={s.h1}>Editing and research help your examiner can’t pick apart.</h1>
              <p className={s.lead}>
                Send a draft, or just a topic. We edit, research, analyse the data and format the references, and a real person usually replies within five minutes.
              </p>
              <div className={s.actions} data-own-whatsapp>
                <a href={hello} target="_blank" rel="noopener noreferrer" className={s.btnMark}>Message us on WhatsApp</a>
                <a href="#contact" className={s.btnGhost}>Send your brief</a>
              </div>
              <p className={s.fine}>A clear scope, price and timeline before you pay anything.</p>
            </div>
            <Manuscript />
          </div>
        </section>

        <section id="services" className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2}>What we can take off your desk</h2>
            <div className={s.mainServices}>
              {main.map((x, i) => (
                <article key={x.title} className={s.service}>
                  <div>
                    <h3 className={s.h3}>{x.title}</h3>
                    <p className={s.body}>{x.summary}</p>
                    <ul className={s.covers}>{x.covers.map((c) => <li key={c}>{c}</li>)}</ul>
                  </div>
                  {SPECIMENS[i]}
                </article>
              ))}
            </div>

            <div className={s.moreServices}>
              {more.map((x) => (
                <article key={x.title}>
                  <h3 className={s.h4}>{x.title}</h3>
                  <p className={s.body}>{x.summary}</p>
                  <ul className={s.covers}>{x.covers.map((c) => <li key={c}>{c}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="samples" className={`${s.section} ${s.desk}`}>
          <div className={s.wrap}>
            <h2 className={s.h2}>Read the work before you hire</h2>
            <p className={s.lead}>Pages of the kinds of writing we do, written for this site with invented names, sources and figures. Choose one to read it.</p>
            <SampleGallery />
            <Link href="/work" className={`${s.btnGhost} ${s.more}`}>See CV designs and longer samples</Link>
          </div>
        </section>

        <section id="process" className={`${s.section} ${s.band}`}>
          <div className={s.wrap}>
            <h2 className={s.h2}>From first message to final file</h2>
            <ol className={s.steps}>
              {PROCESS.map((p) => (
                <li key={p.title}>
                  <h3 className={s.h4}>{p.title}</h3>
                  <p className={s.body}>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className={`${s.section} ${s.faqSection}`}>
          <div className={`${s.wrap} ${s.faqGrid}`}>
            <h2 className={s.h2}>Asked before every project</h2>
            <div className={s.faq}>
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className={`${s.section} ${s.desk} ${s.contact}`}>
          <div className={`${s.wrap} ${s.contactGrid}`} data-own-whatsapp>
            <div>
              <h2 className={s.h2}>Send the brief</h2>
              <p className={s.lead}>Tell us what you need and when. You get a reply, then a clear scope, price and timeline. No payment until you agree.</p>
              <ul className={s.direct}>
                <li><span>WhatsApp</span><a href={hello} target="_blank" rel="noopener noreferrer">+234 812 144 3666</a></li>
                <li><span>Email</span><a href={mail}>{CONTACT.email}</a></li>
              </ul>
              <p className={s.fine}>YRW Innovative Systems, a registered business, trading as YourResearchWriter.</p>
            </div>
            <BriefForm />
          </div>
        </section>
      </main>

      <Footer />
      <FabGuard />
    </div>
  );
}
