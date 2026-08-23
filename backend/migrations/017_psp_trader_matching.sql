-- PSP: внутренний матчинг мерчант → трейдер
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS trader_casino_id UUID REFERENCES casinos(id) ON DELETE SET NULL;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS settled_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_transactions_trader_casino_id
    ON transactions(trader_casino_id) WHERE trader_casino_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_transactions_expires_at
    ON transactions(expires_at) WHERE status IN ('NEW', 'ASSIGNED', 'WAITING_PAYMENT');
