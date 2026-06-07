-- Daily current-affairs articles (NDA + CDS). Body HTML lives in R2; metadata here.
-- Served at /{exam}-current-affairs/{date}/{slug} by the public worker.
CREATE TABLE IF NOT EXISTS ca_articles (
  id TEXT PRIMARY KEY,
  exam TEXT NOT NULL,                  -- nda | cds-ota
  date TEXT NOT NULL,                  -- YYYY-MM-DD
  slug TEXT NOT NULL,
  url  TEXT NOT NULL UNIQUE,           -- /nda-current-affairs/2026-06-05/<slug>
  title TEXT NOT NULL,
  meta_description TEXT,
  category TEXT,
  tags TEXT,                           -- JSON array
  faq TEXT,                            -- JSON array (optional)
  related TEXT,                        -- JSON array (optional)
  reading_time INTEGER,
  r2_key TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at TEXT,
  updated_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_caa_unique ON ca_articles(exam, date, slug);
CREATE INDEX IF NOT EXISTS idx_caa_list ON ca_articles(exam, date DESC);
