import { format, isThisYear, isToday } from 'date-fns';
import styles from './inbox.module.css';

export interface Thread { id: string; ref_code: string; mailbox_id: string; subject: string; customer_email: string; customer_name: string | null; status: 'open' | 'pending' | 'resolved' | 'spam'; priority: 'low' | 'normal' | 'high' | 'urgent'; assigned_to: string | null; starred: boolean; unread: boolean; last_message_at: string; preview: string; last_direction: string }
export interface Message { id: string; direction: 'inbound' | 'outbound'; from_address: string; from_name: string | null; to_addresses: string[]; body_text: string | null; created_at: string; sent_by: string | null }
export interface Note { id: string; author_name: string | null; author_email: string; content: string; created_at: string }
export interface Mailbox { id: string; address: string; display_name: string; status: 'active' | 'paused' }
export interface Macro { id: string; title: string; subject: string | null; body: string; category: string }
export type Flash = (ok: boolean, text: string) => void;

export const STATUS_LABEL: Record<Thread['status'], string> = { open: 'Open', pending: 'Waiting for customer', resolved: 'Resolved', spam: 'Spam' };

export async function api<T = Record<string, unknown>>(url: string, method = 'GET', body?: unknown) {
  try {
    const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; needs_update?: boolean };
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: 'No connection. Check your internet and try again.' } as T & { error?: string; needs_update?: boolean } };
  }
}

/** Time for today, day and month for this year, otherwise the date with its year. */
export const shortTime = (d: string) => { const x = new Date(d); return format(x, isToday(x) ? 'HH:mm' : isThisYear(x) ? 'd MMM' : 'd MMM yyyy'); };
export const fullTime = (d: string) => format(new Date(d), 'd MMM yyyy, HH:mm');

export const fillName = (text: string, who: string) => text.replace(/\{\{\s*name\s*\}\}/g, who.trim().split(' ')[0] || 'there');

export function Avatar({ name, small }: { name: string; small?: boolean }) {
  const tone = Array.from(name).reduce((n, c) => n + c.charCodeAt(0), 0) % 4;
  return <span aria-hidden="true" className={`${styles.avatar} ${styles[`tone${tone}`]} ${small ? styles.avatarSmall : ''}`}>{(name.trim()[0] || '?').toUpperCase()}</span>;
}

/** Plain text with web addresses made clickable. Built as text nodes, never as HTML. */
export function Linked({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'])/).map((part, i) => (i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a> : part))}</>;
}
