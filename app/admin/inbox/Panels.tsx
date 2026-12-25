'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { api, fillName, type Flash, type Macro, type Mailbox } from './shared';
import styles from './inbox.module.css';

function Panel({ title, hint, onClose, children }: { title: string; hint?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <section className={styles.thread} aria-label={title}>
      <div className={styles.threadHead}>
        <button type="button" className={styles.icon} onClick={onClose} aria-label="Close"><ArrowLeft size={20} /></button>
        <div className={styles.title}><h2 className="serif">{title}</h2>{hint && <p>{hint}</p>}</div>
      </div>
      <div className={styles.scroll}><div className={styles.panel}>{children}</div></div>
    </section>
  );
}

export function ComposePanel({ mailboxes, macros, onClose, onSent, flash }: { mailboxes: Mailbox[]; macros: Macro[]; onClose: () => void; onSent: (threadId: string) => void; flash: Flash }) {
  const active = mailboxes.filter((m) => m.status === 'active');
  const [picked, setPicked] = useState('');
  const mailboxId = picked || active[0]?.id || '';
  const [to, setTo] = useState('');
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await api<{ thread_id?: string }>('/api/admin/inbox/send', 'POST', { mailbox_id: mailboxId, to, subject, body, customer_name: name || undefined });
    setBusy(false);
    if (r.ok && r.data.thread_id) onSent(r.data.thread_id); else flash(false, r.data.error || 'Could not send.');
  };
  const applyMacro = (id: string) => {
    const m = macros.find((x) => x.id === id);
    if (!m) return;
    setBody((b) => (b ? b + '\n\n' : '') + fillName(m.body, name || to.split('@')[0]));
    if (m.subject) setSubject(m.subject);
  };

  return (
    <Panel title="New message" onClose={onClose}>
      <form onSubmit={send} className={styles.form}>
        {active.length === 0 && <p className={styles.warning}>Add a mailbox first (menu, then Mailboxes).</p>}
        <label>From<select className={styles.field} value={mailboxId} onChange={(e) => setPicked(e.target.value)}>{active.map((m) => <option key={m.id} value={m.id}>{m.address}</option>)}</select></label>
        <label>To<input className={styles.field} type="email" required value={to} onChange={(e) => setTo(e.target.value)} autoComplete="off" /></label>
        <label>Their name (optional)<input className={styles.field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
        <label>Subject<input className={styles.field} required maxLength={250} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        {macros.length > 0 && (
          <select className={styles.field} value="" onChange={(e) => applyMacro(e.target.value)} aria-label="Insert a saved reply">
            <option value="" disabled>Insert a saved reply</option>
            {macros.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        )}
        <label>Message<textarea className={styles.field} required rows={8} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <button type="submit" className={styles.primary} disabled={busy || !mailboxId}>{busy ? 'Sending…' : 'Send message'}</button>
      </form>
    </Panel>
  );
}

export function MailboxesPanel({ mailboxes, reload, onClose, flash }: { mailboxes: Mailbox[]; reload: () => Promise<void>; onClose: () => void; flash: Flash }) {
  const [address, setAddress] = useState('');
  const [displayName, setDisplayName] = useState('');
  const add = async (e: FormEvent) => {
    e.preventDefault();
    const r = await api('/api/admin/inbox/mailboxes', 'POST', { address, display_name: displayName });
    flash(r.ok, r.ok ? 'Mailbox added.' : r.data.error || 'Could not add it.');
    if (r.ok) { setAddress(''); setDisplayName(''); await reload(); }
  };
  const toggle = async (m: Mailbox) => {
    const r = await api('/api/admin/inbox/mailboxes', 'PATCH', { id: m.id, status: m.status === 'active' ? 'paused' : 'active' });
    flash(r.ok, r.ok ? 'Saved.' : r.data.error || 'Could not save.');
    await reload();
  };
  return (
    <Panel title="Mailboxes" hint="Replies go out from the address that received the mail" onClose={onClose}>
      <ul className={styles.rows}>
        {mailboxes.length === 0 && <li>No mailboxes yet.</li>}
        {mailboxes.map((m) => (
          <li key={m.id}>
            <span><b>{m.display_name}</b><small>{m.address}{m.status === 'paused' ? ' · paused' : ''}</small></span>
            <button type="button" className={styles.button} onClick={() => toggle(m)}>{m.status === 'active' ? 'Pause' : 'Resume'}</button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className={styles.form}>
        <label>New address<input className={styles.field} type="email" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="hello@yourresearchwriter.com.ng" /></label>
        <label>Name shown<input className={styles.field} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Support" /></label>
        <button type="submit" className={styles.primary}>Add mailbox</button>
      </form>
    </Panel>
  );
}

export function MacrosPanel({ macros, reload, onClose, flash }: { macros: Macro[]; reload: () => Promise<void>; onClose: () => void; flash: Flash }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const r = await api('/api/admin/inbox/macros', 'POST', { title, subject, body });
    flash(r.ok, r.ok ? 'Saved reply added.' : r.data.error || 'Could not save.');
    if (r.ok) { setTitle(''); setSubject(''); setBody(''); await reload(); }
  };
  const del = async (m: Macro) => {
    if (!confirm(`Delete "${m.title}"?`)) return;
    const r = await api(`/api/admin/inbox/macros?id=${m.id}`, 'DELETE');
    if (!r.ok) flash(false, r.data.error || 'Could not delete it.');
    await reload();
  };
  return (
    <Panel title="Saved replies" hint={<>Use {'{{name}}'} for the customer&apos;s first name</>} onClose={onClose}>
      <ul className={styles.rows}>
        {macros.length === 0 && <li>No saved replies yet.</li>}
        {macros.map((m) => (
          <li key={m.id}>
            <span><b>{m.title}</b><small>{m.category}</small></span>
            <button type="button" className={`${styles.button} ${styles.danger}`} onClick={() => del(m)}>Delete</button>
          </li>
        ))}
      </ul>
      <form onSubmit={save} className={styles.form}>
        <label>Title<input className={styles.field} required value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Subject (optional)<input className={styles.field} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label>Reply text<textarea className={styles.field} required rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hello {{name}}, …" /></label>
        <button type="submit" className={styles.primary}>Save reply</button>
      </form>
    </Panel>
  );
}
