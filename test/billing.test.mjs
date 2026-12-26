import test from 'node:test';
import assert from 'node:assert/strict';
import { money, split, totals, payTo } from '../lib/money.ts';
import { startCheckout, confirmPayments, payMethods, noticeNumber } from '../lib/invoicePay.ts';

test('money, parts and totals', () => {
  assert.equal(money(850000, 'NGN'), '₦850,000');
  assert.equal(money(0.00125, 'BTC'), '0.00125 BTC');
  assert.equal(money(450.5, 'USDT'), '450.50 USDT');
  assert.equal(money(10, '₦'), '₦10');
  assert.deepEqual(split([{ percentage: 40 }, { percentage: 30 }, { percentage: 30 }], 100.01, 'USD').map((p) => p.amount), [40, 30, 30.01]);
  assert.equal(split([{ percentage: 50 }, { percentage: 50 }], 0.00000003, 'BTC').reduce((s, p) => s + Math.round(p.amount * 1e8), 0), 3);
  const docs = [
    { currency: 'NGN', milestones: [{ amount: 40, paid: true }, { amount: 60, paid: false }] },
    { currency: 'USD', milestones: [{ amount: 5, paid: false }] },
  ];
  assert.equal(totals(docs, true), '₦40');
  assert.equal(totals(docs, false), '₦60 + $5');
  assert.equal(payTo({ account_number: '1' }, 'BTC'), null);
  assert.deepEqual(payTo({ usdt_address: 'T1' }, 'USDT'), { network: 'TRC20', address: 'T1' });
});

test('payment links: reused, confirmed once, and only when Paystack agrees', async () => {
  const invoice = { invoice_number: 'YRW-ABCDEFGHJK', email: 'a@b.co', currency: 'NGN', milestones: [{ name: 'Deposit', amount: 400, paid: false }, { name: 'Final', amount: 600, paid: false }], payment_attempts: [] };
  const asked = [];
  let outcome = {};
  const deps = {
    paystack: 'local-test',
    save: async (patch) => Object.assign(invoice, patch),
    fetch: async (url, init) => {
      if (init.method === 'POST') {
        asked.push(JSON.parse(init.body));
        return Response.json({ status: true, data: { authorization_url: 'https://checkout.example/' + asked.length } });
      }
      const reference = decodeURIComponent(url.split('/').pop());
      return Response.json({ status: true, data: { reference, status: 'success', amount: asked[0].amount, currency: 'NGN', ...outcome } });
    },
  };
  assert.deepEqual(await startCheckout(invoice, 'https://site.test', deps), { url: 'https://checkout.example/1' });
  assert.deepEqual(await startCheckout(invoice, 'https://site.test', deps), { url: 'https://checkout.example/1' });
  assert.equal(asked[0].amount, 40000);
  assert.equal(asked[0].callback_url, 'https://site.test/invoice/YRW-ABCDEFGHJK');
  for (outcome of [{ status: 'abandoned' }, { amount: 100 }, { currency: 'USD' }, { reference: 'other' }]) {
    assert.equal((await confirmPayments(invoice, deps)).paid, 0, JSON.stringify(outcome));
  }
  outcome = {};
  assert.equal((await confirmPayments(invoice, deps)).paid, 1);
  assert.equal((await confirmPayments(invoice, deps)).paid, 0);
  assert.equal(invoice.status, 'PARTIALLY_PAID');
  assert.equal(invoice.milestones[0].paid, true);
  assert.deepEqual(payMethods({ ...invoice, currency: 'BTC' }, { paystack: 'x', paymonetra: 'y' }), []);
  assert.deepEqual(payMethods(invoice, { paystack: 'x', paymonetra: 'y' }), ['card', 'transfer']);
  assert.ok(asked[0].reference.startsWith('yrw_YRW-ABCDEFGHJK-1-'));
  assert.equal(asked[0].metadata.app, 'yourresearchwriter');
});

test('paymonetra: transfer and USDT confirm only when the provider says paid', async () => {
  for (const [currency, method, path] of [['NGN', 'transfer', '/payments'], ['USDT', 'usdt', '/payments/crypto']]) {
    const invoice = { invoice_number: 'YRW-ABCDEFGHJK', client_name: 'Ada', email: 'a@b.co', currency, milestones: [{ name: 'All', amount: 40, paid: false }], payment_attempts: [] };
    let sent;
    let status = 'pending';
    const deps = {
      paymonetra: 'local-test',
      save: async (patch) => Object.assign(invoice, patch),
      fetch: async (url, init) => {
        if (init.method === 'POST') {
          sent = { path: new URL(url).pathname, ...JSON.parse(init.body) };
          return Response.json({ reference: 'pm1', checkout_url: 'https://pay.example/1' });
        }
        return Response.json({ reference: 'pm1', merchant_reference: sent.reference, status });
      },
    };
    assert.deepEqual(await startCheckout(invoice, 'https://site.test', deps, method), { url: 'https://pay.example/1' });
    assert.equal(sent.path, '/v1' + path);
    assert.equal(currency === 'NGN' ? sent.amount : sent.coin_amount, 40);
    assert.equal(noticeNumber({ data: { merchant_reference: sent.reference } }), 'YRW-ABCDEFGHJK');
    assert.equal((await confirmPayments(invoice, deps)).paid, 0);
    status = 'paid';
    assert.equal((await confirmPayments(invoice, deps)).paid, 1);
    assert.equal(invoice.status, 'PAID');
  }
});
