CREATE TABLE IF NOT EXISTS public.scores (
  id          SERIAL PRIMARY KEY,
  player      VARCHAR(16) NOT NULL,
  score       INTEGER NOT NULL CHECK (score BETWEEN 0 AND 5000),
  outcome     VARCHAR(10) NOT NULL CHECK (outcome IN ('selesai', 'skors', 'do', 'api', 'apinpc')),
  violations  INTEGER NOT NULL DEFAULT 0,   -- jumlah pelanggaran
  sick        INTEGER NOT NULL DEFAULT 0,   -- orang sakit akibat asap
  helped      INTEGER NOT NULL DEFAULT 0,   -- orang yang ditolong
  stopped     INTEGER NOT NULL DEFAULT 0,   -- kebakaran yang dicegah
  classes     INTEGER NOT NULL DEFAULT 0,   -- kelas yang diikuti
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scores_ranking ON public.scores (score DESC, created_at);


ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
