'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import PageHeader from '@/app/components/ui/PageHeader';
import Card from '@/app/components/ui/Card';
import Button from '@/app/components/ui/Button';

const escapeHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Compose and send a one-off email in the site's branded email layout. */
export default function SendEmailPage() {
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const html = body
        .trim()
        .split(/\n{2,}/)
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
        .join('');
      const res = await fetch('/api/admin/send-individual-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: to.trim(), subject: subject.trim(), html }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setResult({ ok: true, text: `Sent to ${to.trim()}.` });
        setSubject('');
        setBody('');
      } else {
        setResult({ ok: false, text: data.error || 'The email could not be sent.' });
      }
    } catch {
      setResult({ ok: false, text: 'Network error. Try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto">
      <PageHeader title="Send email" description="Write a message and send it from your site address." />
      <Card className="p-6">
        <form onSubmit={send} className="space-y-4">
          <div>
            <label htmlFor="mail-to" className="block text-sm font-medium mb-1.5">To</label>
            <input id="mail-to" type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="name@example.com" className="input-box w-full" />
          </div>
          <div>
            <label htmlFor="mail-subject" className="block text-sm font-medium mb-1.5">Subject</label>
            <input id="mail-subject" required value={subject} onChange={(e) => setSubject(e.target.value)} className="input-box w-full" />
          </div>
          <div>
            <label htmlFor="mail-body" className="block text-sm font-medium mb-1.5">Message</label>
            <textarea id="mail-body" required rows={10} value={body} onChange={(e) => setBody(e.target.value)} className="input-box w-full" />
            <p className="text-xs text-secondary mt-1.5">Leave a blank line between paragraphs.</p>
          </div>
          {result && (
            <p className={`text-sm ${result.ok ? 'text-success' : 'text-danger'}`} role={result.ok ? 'status' : 'alert'}>{result.text}</p>
          )}
          <Button type="submit" loading={sending} loadingText="Sending…"><Send className="w-4 h-4 mr-2" /> Send email</Button>
        </form>
      </Card>
    </div>
  );
}
