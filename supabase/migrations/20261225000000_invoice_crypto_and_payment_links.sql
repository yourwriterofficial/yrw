-- Coin wallet addresses for invoices, and the record of Paystack checkouts opened for each invoice.
ALTER TABLE invoice_defaults
  ADD COLUMN IF NOT EXISTS btc_address TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS usdt_address TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS usdt_network TEXT NOT NULL DEFAULT 'TRC20';

ALTER TABLE custom_invoices
  ADD COLUMN IF NOT EXISTS payment_attempts JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE custom_invoices ALTER COLUMN currency SET DEFAULT 'NGN';
