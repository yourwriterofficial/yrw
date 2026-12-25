'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, SlidersHorizontal, Star, Trash2 } from 'lucide-react';
import { oneLine, splitQuoted } from '@/lib/quotes';
import { api, Avatar, fillName, fullTime, Linked, shortTime, STATUS_LABEL, type Flash, type Macro, type Mailbox, type Message, type Note, type Thread } from './shared';
import styles from './inbox.module.css';

export interface Draft { body: string; note: string }
interface Data { thread: Thread; messages: Message[]; notes: Note[]; mailbox: Mailbox | null }

export function ThreadView({ id, me, stamp, mailboxes, macros, draft, onDraft, onBack, onChanged, onDeleted, flash }: {
  id: string; me: string; stamp?: string; mailboxes: Mailbox[]; macros: Macro[]; draft?: Draft; onDraft: (id: string, draft: Draft) => void;
  onBack: () => void; onChanged: () => void; onDeleted: () => void; flash: Flash;
}) {
  const [d, setD] = useState<Data | null>(null);
  const [failed, setFailed] = useState('');
  const [mailboxId, setMailboxId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState(draft?.body || '');
  const [noteText, setNoteText] = useState(draft?.note || '');
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [details, setDetails] = useState(false);
  const [tools, setTools] = useState(false);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  // The list reloads as filters change; the open conversation must not reload (and be marked read) with it.
  const changed = useRef(onChanged);
  useEffect(() => { changed.current = onChanged; }, [onChanged]);

  const load = useCallback(async () => {
    const r = await api<Data>(`/api/admin/inbox/threads/${id}`);
    if (!r.ok) { setFailed(r.data.error || 'Could not open the conversation.'); return; }
    setFailed('');
    setD(r.data);
    setMailboxId((m) => m || r.data.thread.mailbox_id);
    setSubject((s) => s || `Re: ${r.data.thread.subject}`);
    changed.current();
  }, [id]);
  useEffect(() => { void load(); }, [load]);

  // A new message on the open conversation appears without reopening it.
  const seen = useRef(stamp);
  useEffect(() => {
    if (stamp && seen.current && stamp !== seen.current) void load();
    if (stamp) seen.current = stamp;
  }, [stamp, load]);

  const count = d ? d.messages.length + d.notes.length : 0;
  // Start at the newest message.
  useLayoutEffect(() => { const el = scrollRef.current; if (el) el.scrollTop = el.scrollHeight; }, [count]);
  useEffect(() => { onDraft(id, { body, note: noteText }); }, [onDraft, id, body, noteText]);
  // The box grows with the text (up to the CSS limit).
  useLayoutEffect(() => { const el = textRef.current; if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px`; } }, [body, noteText, mode, count]);

  if (!d) {
    return (
      <div className={styles.placeholder}>
        <p>{failed || 'Opening…'}</p>
        {failed && <button type="button" className={styles.button} onClick={onBack}>Back to the list</button>}
      </div>
    );
  }
  const t = d.thread;
  const who = t.customer_name || t.customer_email;
  const senders = mailboxes.filter((m) => m.status === 'active');

  const patch = async (p: Record<string, unknown>) => {
    const r = await api(`/api/admin/inbox/threads/${id}`, 'PATCH', p);
    if (!r.ok) flash(false, r.data.error || 'Could not update.');
    await load();
  };
  // Opening a conversation marks it read, so leave it after marking it unread.
  const markUnread = async () => {
    const r = await api(`/api/admin/inbox/threads/${id}`, 'PATCH', { unread: true });
    if (!r.ok) return flash(false, r.data.error || 'Could not update.');
    changed.current();
    onBack();
  };
  const send = async (setStatus?: 'resolved') => {
    if (busy || !body.trim()) return;
    setBusy(true);
    const r = await api('/api/admin/inbox/send', 'POST', { mailbox_id: mailboxId || t.mailbox_id, thread_id: t.id, to: t.customer_email, subject, body, customer_name: t.customer_name || undefined, set_status: setStatus });
    setBusy(false);
    if (!r.ok) return flash(false, r.data.error || 'Could not send.');
    setBody('');
    flash(true, 'Reply sent.');
    await load();
  };
  const addNote = async () => {
    if (busy || !noteText.trim()) return;
    setBusy(true);
    const r = await api('/api/admin/inbox/notes', 'POST', { thread_id: t.id, content: noteText });
    setBusy(false);
    if (!r.ok) return flash(false, r.data.error || 'Could not save the note.');
    setNoteText('');
    await load();
  };
  const applyMacro = (macroId: string) => {
    const m = macros.find((x) => x.id === macroId);
    if (!m) return;
    setBody((b) => (b ? b + '\n\n' : '') + fillName(m.body, who.split('@')[0]));
    if (m.subject) { setSubject(m.subject); setDetails(true); }
  };
  const remove = async () => {
    if (!confirm('Delete this conversation for good?')) return;
    const r = await api(`/api/admin/inbox/threads/${t.id}`, 'DELETE');
    if (r.ok) onDeleted(); else flash(false, r.data.error || 'Could not delete it.');
  };

  // Messages and private notes in the order they happened.
  const feed = [
    ...d.messages.map((m, i) => ({ at: m.created_at, m, n: null, older: i < d.messages.length - 2 })),
    ...d.notes.map((n) => ({ at: n.created_at, m: null, n, older: false })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  return (
    <section className={styles.thread} aria-label="Conversation">
      <div className={styles.threadHead}>
        <button type="button" className={`${styles.icon} ${styles.back}`} onClick={onBack} aria-label="Back to the list"><ArrowLeft size={20} /></button>
        <div className={styles.title}>
          <h2 className="serif">{t.subject}</h2>
          <p title={t.customer_email}>{t.customer_name ? `${t.customer_name}, ` : ''}{t.customer_email} · {t.ref_code}</p>
        </div>
        <button type="button" className={styles.icon} onClick={() => patch({ starred: !t.starred })} aria-label={t.starred ? 'Remove star' : 'Star'} aria-pressed={t.starred}><Star size={19} className={t.starred ? styles.starred : ''} /></button>
        <button type="button" className={`${styles.icon} ${styles.toolsToggle}`} onClick={() => setTools(!tools)} aria-label="Conversation settings" aria-expanded={tools}><SlidersHorizontal size={19} /></button>
      </div>
      <div className={`${styles.tools} ${tools ? styles.toolsOpen : ''}`}>
        <select className={styles.field} value={t.status} onChange={(e) => patch({ status: e.target.value })} aria-label="Status">{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className={styles.field} value={t.priority} onChange={(e) => patch({ priority: e.target.value })} aria-label="Priority">{['low', 'normal', 'high', 'urgent'].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)} priority</option>)}</select>
        <button type="button" className={styles.button} onClick={() => patch({ assigned_to: t.assigned_to ? null : me || null })}>{t.assigned_to ? `Unassign ${t.assigned_to.split('@')[0]}` : 'Assign to me'}</button>
        <button type="button" className={styles.button} onClick={markUnread}>Mark unread</button>
        <button type="button" className={`${styles.icon} ${styles.danger}`} onClick={remove} aria-label="Delete conversation"><Trash2 size={18} /></button>
      </div>

      <div className={styles.scroll} ref={scrollRef}>
        <ol className={styles.feed}>
          {feed.map((f) => {
            if (f.n) {
              return (
                <li key={`n-${f.n.id}`} className={styles.note}>
                  <p className={styles.noteBy}>Private note by {f.n.author_name || f.n.author_email} · {fullTime(f.n.created_at)}</p>
                  <p className={styles.text}>{f.n.content}</p>
                </li>
              );
            }
            const m = f.m!;
            const out = m.direction === 'outbound';
            const name = out ? (m.sent_by ? `You (${m.sent_by.split('@')[0]})` : 'You') : m.from_name || m.from_address;
            const open = opened[m.id] ?? !f.older;
            const { visible, quoted } = splitQuoted(m.body_text);
            return (
              <li key={`m-${m.id}`} className={`${styles.message} ${out ? styles.mine : ''}`}>
                <button type="button" className={styles.messageHead} aria-expanded={open} onClick={() => setOpened((o) => ({ ...o, [m.id]: !open }))}>
                  <Avatar name={out ? m.from_name || 'You' : name} small />
                  <b>{name}</b>
                  <time dateTime={m.created_at} title={fullTime(m.created_at)}>{open ? fullTime(m.created_at) : shortTime(m.created_at)}</time>
                  <span>{open ? `to ${m.to_addresses?.join(', ') || (out ? t.customer_email : d.mailbox?.address || '')}` : oneLine(m.body_text) || '(No text)'}</span>
                </button>
                {open && (
                  <div className={styles.messageBody}>
                    <div className={styles.text}><Linked text={visible || '(No text)'} /></div>
                    {quoted && (
                      <>
                        <button type="button" className={styles.quoteToggle} aria-expanded={!!history[m.id]} onClick={() => setHistory((h) => ({ ...h, [m.id]: !h[m.id] }))}>{history[m.id] ? 'Hide quoted text' : 'Show quoted text'}</button>
                        {history[m.id] && <div className={styles.quoted}><Linked text={quoted} /></div>}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <form className={`${styles.composer} ${mode === 'note' ? styles.composerNote : ''}`} onSubmit={(e) => { e.preventDefault(); void (mode === 'reply' ? send() : addNote()); }}>
        <div className={styles.composerInner}>
          <div className={styles.composerTop}>
            <div className={styles.segmented} role="group" aria-label="Write">
              <button type="button" aria-pressed={mode === 'reply'} onClick={() => setMode('reply')}>Reply</button>
              <button type="button" aria-pressed={mode === 'note'} onClick={() => setMode('note')}>Note</button>
            </div>
            {mode === 'reply' && macros.length > 0 && (
              <select className={`${styles.field} ${styles.macros}`} value="" onChange={(e) => applyMacro(e.target.value)} aria-label="Insert a saved reply">
                <option value="" disabled>Saved replies</option>
                {macros.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            )}
            {mode === 'reply' && <button type="button" className={styles.link} aria-expanded={details} onClick={() => setDetails(!details)}>Details</button>}
          </div>
          {mode === 'reply' && details && (
            <div className={styles.details}>
              <select className={styles.field} value={mailboxId} onChange={(e) => setMailboxId(e.target.value)} aria-label="Send from">{senders.map((m) => <option key={m.id} value={m.id}>{m.display_name} &lt;{m.address}&gt;</option>)}</select>
              <input className={styles.field} value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" />
            </div>
          )}
          <div className={styles.composerRow}>
            <textarea
              ref={textRef}
              rows={1}
              className={styles.field}
              value={mode === 'reply' ? body : noteText}
              onChange={(e) => (mode === 'reply' ? setBody : setNoteText)(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit(); }}
              placeholder={mode === 'reply' ? `Reply to ${who}` : 'Only the team sees this'}
              aria-label={mode === 'reply' ? 'Reply' : 'Private note'}
            />
            <div className={styles.send}>
              {mode === 'reply' && <button type="button" className={styles.button} onClick={() => send('resolved')} disabled={busy || !body.trim()}>Send and resolve</button>}
              <button type="submit" className={styles.primary} disabled={busy || !(mode === 'reply' ? body : noteText).trim()}>{mode === 'note' ? 'Add note' : busy ? 'Sending…' : 'Send'}</button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
