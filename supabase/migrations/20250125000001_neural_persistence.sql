-- Migration: 20250125000001_neural_persistence.sql
-- Description: Persistent storage for market history, prediction accuracy, and model weights to enhance prediction accuracy.

-- 1. Table for high-frequency tick history (digit extraction)
CREATE TABLE IF NOT EXISTS public.market_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol TEXT NOT NULL,
    quote NUMERIC NOT NULL,
    digit SMALLINT NOT NULL,
    epoch BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast lookup by symbol and epoch (for backtesting)
CREATE INDEX IF NOT EXISTS idx_market_history_symbol_epoch ON public.market_history (symbol, epoch DESC);

-- 2. Table for tracking prediction performance (to adjust Meta-Learning weights)
CREATE TABLE IF NOT EXISTS public.prediction_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol TEXT NOT NULL,
    predicted_digit SMALLINT NOT NULL,
    actual_digit SMALLINT,
    confidence NUMERIC(5, 2) NOT NULL,
    epoch_start BIGINT NOT NULL, -- When prediction was made
    epoch_end BIGINT, -- When outcome was verified
    is_correct BOOLEAN,
    entropy NUMERIC(10, 5), -- Snapshot of entropy when prediction was made
    chi_square_uniformity NUMERIC(15, 5), -- Snapshot of Chi-Square when prediction was made
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_prediction_ledger_symbol ON public.prediction_ledger (symbol);
CREATE INDEX IF NOT EXISTS idx_prediction_ledger_correct ON public.prediction_ledger (is_correct);

-- 3. Table for persisting the "Brain" state (Optimized Meta-Learning Weights)
CREATE TABLE IF NOT EXISTS public.brain_state (
    symbol TEXT PRIMARY KEY,
    m1_weight NUMERIC(5, 4) DEFAULT 0.4000, -- 1st order Markov weight
    m2_weight NUMERIC(5, 4) DEFAULT 0.4000, -- 2nd order Markov weight
    fr_weight NUMERIC(5, 4) DEFAULT 0.2000, -- Frequency/EMA weight
    ema_frequencies NUMERIC[] DEFAULT ARRAY[0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1],
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (MANDATORY)
ALTER TABLE public.market_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prediction_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_state ENABLE ROW LEVEL SECURITY;

-- Public read access for historical data (or authenticated only if preferred)
CREATE POLICY "Public read market history" ON public.market_history FOR SELECT TO public USING (true);
CREATE POLICY "Public read prediction ledger" ON public.prediction_ledger FOR SELECT TO public USING (true);
CREATE POLICY "Public read brain state" ON public.brain_state FOR SELECT TO public USING (true);

-- Authenticated write access for authorized tool instances
CREATE POLICY "Auth write market history" ON public.market_history FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth write prediction ledger" ON public.prediction_ledger FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth update brain state" ON public.brain_state FOR ALL TO authenticated USING (true) WITH CHECK (true);