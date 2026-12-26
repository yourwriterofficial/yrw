'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Save } from 'lucide-react';
import PageHeader from '@/app/components/ui/PageHeader';
import Card from '@/app/components/ui/Card';
import Button from '@/app/components/ui/Button';
import { showToast } from '@/app/components/ui/Toast';

interface InvoiceDefaults {
  contact_email?: string;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  developer_signature_name?: string;
  default_terms?: string[];
  btc_address?: string;
  usdt_address?: string;
  usdt_network?: string;
}

const label = 'text-[10px] uppercase font-black tracking-widest text-secondary block mb-2';

export default function SettingsPage() {
  const [defaults, setDefaults] = useState<InvoiceDefaults | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('invoice_defaults').select('*').eq('id', 1).maybeSingle();
      setDefaults(data || {});
    })();
  }, []);

  const save = async () => {
    if (!defaults) return;
    setSaving(true);
    const { error } = await supabase.from('invoice_defaults').upsert({
      id: 1,
      contact_email: defaults.contact_email,
      bank_name: defaults.bank_name,
      account_name: defaults.account_name,
      account_number: defaults.account_number,
      developer_signature_name: defaults.developer_signature_name,
      default_terms: defaults.default_terms,
      btc_address: (defaults.btc_address || '').trim(),
      usdt_address: (defaults.usdt_address || '').trim(),
      usdt_network: defaults.usdt_network || 'TRC20',
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) showToast(`Failed to save: ${error.message}`, 'error');
    else showToast('Invoice defaults saved', 'success');
  };

  const set = (patch: Partial<InvoiceDefaults>) => setDefaults((d) => ({ ...(d || {}), ...patch }));

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto space-y-8">
      <PageHeader title="Settings" description="Details that appear on every invoice and receipt." />

      {defaults && (
        <Card padding="lg" className="space-y-5">
          <div>
            <label className={label}>Contact email (shown on invoices)</label>
            <input type="email" className="input-box w-full" value={defaults.contact_email || ''} onChange={(e) => set({ contact_email: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={label}>Bank name</label>
              <input className="input-box w-full" value={defaults.bank_name || ''} onChange={(e) => set({ bank_name: e.target.value })} />
            </div>
            <div>
              <label className={label}>Account name</label>
              <input className="input-box w-full" value={defaults.account_name || ''} onChange={(e) => set({ account_name: e.target.value })} />
            </div>
            <div>
              <label className={label}>Account number</label>
              <input className="input-box w-full" value={defaults.account_number || ''} onChange={(e) => set({ account_number: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <label className={label}>Bitcoin address (for BTC invoices)</label>
              <input className="input-box w-full font-mono" autoComplete="off" spellCheck={false} value={defaults.btc_address || ''} onChange={(e) => set({ btc_address: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>USDT address</label>
              <input className="input-box w-full font-mono" autoComplete="off" spellCheck={false} value={defaults.usdt_address || ''} onChange={(e) => set({ usdt_address: e.target.value })} />
            </div>
            <div>
              <label className={label}>USDT network</label>
              <select className="input-box w-full" value={defaults.usdt_network || 'TRC20'} onChange={(e) => set({ usdt_network: e.target.value })}>
                <option>TRC20</option><option>BEP20</option><option>ERC20</option>
              </select>
            </div>
          </div>
          <div>
            <label className={label}>Signature name</label>
            <input className="input-box w-full" value={defaults.developer_signature_name || ''} onChange={(e) => set({ developer_signature_name: e.target.value })} />
          </div>
          <div>
            <label className={label}>Default terms (one per line)</label>
            <textarea
              className="input-box w-full font-mono"
              rows={6}
              value={(defaults.default_terms || []).join('\n')}
              onChange={(e) => set({ default_terms: e.target.value.split('\n').filter((l) => l.trim()) })}
            />
          </div>
          <Button onClick={save} loading={saving} loadingText="Saving…"><Save className="w-4 h-4 mr-2" /> Save defaults</Button>
        </Card>
      )}
    </div>
  );
}
