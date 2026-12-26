'use client';

import { useState, type FormEvent } from 'react';
import s from '@/app/landing.module.css';
import { CONTACT, SERVICES } from '@/lib/portfolio';

/** Writes the enquiry into a WhatsApp or email message. Nothing is sent to or stored on this site. */
export default function BriefForm() {
  const [service, setService] = useState(SERVICES[0].title);
  const [deadline, setDeadline] = useState('');
  const [details, setDetails] = useState('');

  const message = () => {
    const due = deadline
      ? new Date(`${deadline}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : 'Not set yet';
    return `Hello, I need help with: ${service}\nDeadline: ${due}\n\n${details.trim()}`.trim();
  };

  const sendWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(message())}`, '_blank', 'noopener,noreferrer');
  };

  const sendEmail = () => {
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Brief: ${service}`)}&body=${encodeURIComponent(message())}`;
  };

  return (
    <form className={s.form} onSubmit={sendWhatsApp}>
      <label>
        What do you need?
        <select value={service} onChange={(e) => setService(e.target.value)}>
          {SERVICES.map((x) => <option key={x.title}>{x.title}</option>)}
          <option>Something else</option>
        </select>
      </label>
      <label>
        When is it due? (optional)
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </label>
      <label>
        Tell us about it
        <textarea rows={4} maxLength={1200} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Topic, word count, level of study, referencing style" />
      </label>
      <div className={s.formActions}>
        <button type="submit" className={s.btnDark}>Send on WhatsApp</button>
        <button type="button" className={s.btnLine} onClick={sendEmail}>Send by email</button>
      </div>
      <p className={s.formNote}>Your message opens in WhatsApp or your email app, ready for you to check and send. Attach your draft there.</p>
    </form>
  );
}
