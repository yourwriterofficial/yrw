'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MoreHorizontal, PenLine, Search, Star } from 'lucide-react';
import { api, Avatar, shortTime, STATUS_LABEL, type Macro, type Mailbox, type Thread } from './shared';
import { ThreadView, type Draft } from './ThreadView';
import { ComposePanel, MacrosPanel, MailboxesPanel } from './Panels';
import styles from './inbox.module.css';

const FILTERS = [['open', 'Open'], ['pending', 'Waiting'], ['resolved', 'Resolved'], ['spam', 'Spam'], ['all', 'All']] as const;
type Filter = (typeof FILTERS)[number][0];
type PanelName = 'compose' | 'mailboxes' | 'macros';

export default function AdminInboxPage() {
  const [status, setStatus] = useState<Filter>('open');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [q, setQ] = useState('');
  const [threads, setThreads] = useState<Thread[]>([]);
  const [unread, setUnread] = useState(0);
  const [needsUpdate, setNeedsUpdate] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [panel, setPanel] = useState<PanelName | null>(null);
  const [menu, setMenu] = useState(false);
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([]);
  const [macros, setMacros] = useState<Macro[]>([]);
  const [me, setMe] = useState('');
  // Half-written replies survive moving between conversations.
  const [drafts] = useState(() => new Map<string, Draft>());
  const saveDraft = useCallback((id: string, draft: Draft) => { drafts.set(id, draft); }, [drafts]);
  const request = useRef(0);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flash = useCallback((ok: boolean, text: string) => {
    clearTimeout(noteTimer.current);
    setNote({ ok, text });
    noteTimer.current = setTimeout(() => setNote(null), 4500);
  }, []);

  const load = useCallback(async () => {
    const turn = ++request.current;
    const p = new URLSearchParams({ status, ...(unreadOnly ? { unread: '1' } : {}), ...(q.trim() ? { q: q.trim() } : {}) });
    const r = await api<{ threads?: Thread[]; counts?: { unread: number }; me?: string }>(`/api/admin/inbox/threads?${p}`);
    if (turn !== request.current) return; // a newer search has started
    setNeedsUpdate(!!r.data.needs_update);
    setError(r.ok || r.data.needs_update ? '' : r.data.error || 'Could not load the inbox.');
    if (r.ok) { setThreads(r.data.threads || []); setUnread(r.data.counts?.unread || 0); setMe(r.data.me || ''); }
    setLoading(false);
  }, [status, unreadOnly, q]);

  useEffect(() => { const t = setTimeout(() => { void load(); }, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
  // New mail shows up without a refresh.
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) void load(); }, 30_000); return () => clearInterval(t); }, [load]);

  const loadMailboxes = useCallback(async () => { const r = await api<{ mailboxes?: Mailbox[] }>('/api/admin/inbox/mailboxes'); setMailboxes(r.data.mailboxes || []); }, []);
  const loadMacros = useCallback(async () => { const r = await api<{ macros?: Macro[] }>('/api/admin/inbox/macros'); setMacros(r.data.macros || []); }, []);
  useEffect(() => { void loadMailboxes(); void loadMacros(); }, [loadMailboxes, loadMacros]);

  const openThread = (id: string) => { setSelected(id); setPanel(null); };
  const openPanel = (name: PanelName) => { setPanel(name); setMenu(false); };
  const stopPicking = () => { setPicking(false); setChecked([]); };
  const toggle = (id: string) => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const batch = async (action: string, value?: string) => {
    if (!checked.length) return;
    if (action === 'delete' && !confirm(`Delete ${checked.length} conversation(s) for good?`)) return;
    const r = await api('/api/admin/inbox/threads/batch', 'POST', { ids: checked, action, value });
    flash(r.ok, r.ok ? 'Done.' : r.data.error || 'Could not do that.');
    if (r.ok && action === 'delete' && selected && checked.includes(selected)) setSelected(null);
    stopPicking();
    await load();
  };

  const reading = !!selected || !!panel;

  return (
    <div className={`${styles.app} ${reading ? styles.reading : ''}`}>
      <aside className={styles.sidebar} aria-label="Conversations">
        <div className={styles.listHead}>
          <h1 className="serif">Inbox{unread > 0 && <span>{unread} unread</span>}</h1>
          <button type="button" className={styles.primary} onClick={() => openPanel('compose')}><PenLine size={16} /> Compose</button>
          <div className={styles.menuWrap} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false); }}>
            <button type="button" className={styles.icon} aria-label="More" aria-expanded={menu} onClick={(e) => { e.currentTarget.focus(); setMenu(!menu); }}><MoreHorizontal size={20} /></button>
            {menu && (
              <div className={styles.menu}>
                <button type="button" onClick={() => { setPicking(true); setMenu(false); }}>Select conversations</button>
                <button type="button" onClick={() => openPanel('macros')}>Saved replies</button>
                <button type="button" onClick={() => openPanel('mailboxes')}>Mailboxes</button>
              </div>
            )}
          </div>
        </div>
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input type="search" className={styles.field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or subject" aria-label="Search the inbox" />
        </label>
        <div className={styles.filters} role="group" aria-label="Show">
          {FILTERS.map(([value, label]) => <button key={value} type="button" onClick={() => setStatus(value)} aria-pressed={status === value}>{label}</button>)}
          <button type="button" onClick={() => setUnreadOnly(!unreadOnly)} aria-pressed={unreadOnly}>Unread</button>
        </div>
        {needsUpdate && <p className={styles.warning}>The inbox needs the latest database update (20261115050000_shared_support_inbox.sql). Until then, incoming emails only alert the admins.</p>}
        {error && <p className={styles.warning} role="alert">{error}</p>}

        <ul className={styles.list}>
          {loading && <li className={styles.empty}>Loading…</li>}
          {!loading && !error && threads.length === 0 && <li className={styles.empty}>{q.trim() ? 'Nothing matches that search.' : 'No conversations here.'}</li>}
          {threads.map((t) => {
            const name = t.customer_name || t.customer_email;
            const isUnread = t.unread && t.id !== selected;
            return (
              <li key={t.id} className={picking ? styles.pickRow : ''}>
                {picking && <label className={styles.pick}><input type="checkbox" checked={checked.includes(t.id)} onChange={() => toggle(t.id)} aria-label={`Select ${t.subject}`} /></label>}
                <button type="button" className={`${styles.row} ${isUnread ? styles.unread : ''}`} aria-current={selected === t.id} onClick={() => (picking ? toggle(t.id) : openThread(t.id))}>
                  <Avatar name={name} />
                  <span className={styles.name}>{name}</span>
                  <time dateTime={t.last_message_at}>{t.starred && <Star size={12} className={styles.starred} aria-label="Starred" />}{shortTime(t.last_message_at)}</time>
                  <span className={styles.subject}>{t.subject}</span>
                  <span className={styles.preview}>{t.last_direction === 'outbound' ? 'You: ' : ''}{t.preview}</span>
                  {isUnread && <span className={styles.dot} aria-label="Unread" />}
                  {(t.status !== 'open' || t.priority !== 'normal' || t.assigned_to) && (
                    <span className={styles.tags}>
                      {t.status !== 'open' && <span>{STATUS_LABEL[t.status]}</span>}
                      {t.priority !== 'normal' && <span className={`${styles.priority} ${t.priority === 'urgent' || t.priority === 'high' ? styles.tagHot : ''}`}>{t.priority} priority</span>}
                      {t.assigned_to && <span>{t.assigned_to.split('@')[0]}</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {picking && (
          <div className={styles.batch}>
            <b>{checked.length} selected</b>
            <button type="button" className={styles.button} disabled={!checked.length} onClick={() => batch('status', 'resolved')}>Resolve</button>
            <button type="button" className={styles.button} disabled={!checked.length} onClick={() => batch('read')}>Mark read</button>
            <button type="button" className={styles.button} disabled={!checked.length} onClick={() => batch('status', 'spam')}>Spam</button>
            <button type="button" className={`${styles.button} ${styles.danger}`} disabled={!checked.length} onClick={() => batch('delete')}>Delete</button>
            <button type="button" className={styles.link} onClick={stopPicking}>Done</button>
          </div>
        )}
      </aside>

      <div className={styles.main}>
        {panel === 'compose' && <ComposePanel mailboxes={mailboxes} macros={macros} flash={flash} onClose={() => setPanel(null)} onSent={(id) => { openThread(id); flash(true, 'Message sent.'); void load(); }} />}
        {panel === 'mailboxes' && <MailboxesPanel mailboxes={mailboxes} flash={flash} onClose={() => setPanel(null)} reload={async () => { await loadMailboxes(); await load(); }} />}
        {panel === 'macros' && <MacrosPanel macros={macros} flash={flash} onClose={() => setPanel(null)} reload={loadMacros} />}
        {!panel && selected && (
          <ThreadView key={selected} id={selected} me={me} stamp={threads.find((t) => t.id === selected)?.last_message_at} mailboxes={mailboxes} macros={macros} draft={drafts.get(selected)} onDraft={saveDraft} flash={flash}
            onBack={() => setSelected(null)} onChanged={() => { void load(); }} onDeleted={() => { setSelected(null); void load(); }} />
        )}
        {!panel && !selected && <div className={styles.placeholder}><p>Choose a conversation to read it.</p></div>}
      </div>

      {note && <p className={`${styles.toast} ${note.ok ? '' : styles.toastError}`} role="status">{note.text}</p>}
    </div>
  );
}
