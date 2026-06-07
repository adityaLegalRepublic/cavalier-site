-- Current affairs PDFs are stored fully on Cloudflare: metadata in D1, the PDF
-- file in R2. No GitHub involved. Both the admin Worker (writes) and the public
-- _worker.js (reads) bind to this same database.
CREATE TABLE IF NOT EXISTS current_affairs (
  id TEXT PRIMARY KEY,
  exam TEXT NOT NULL CHECK (exam IN ('nda', 'cds-ota')),
  type TEXT NOT NULL CHECK (type IN ('weekly', 'monthly', 'six-month')),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  r2_key TEXT NOT NULL UNIQUE,
  content_type TEXT,
  size_bytes INTEGER,
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ca_exam_type ON current_affairs(exam, type);
CREATE INDEX IF NOT EXISTS idx_ca_date ON current_affairs(date);
