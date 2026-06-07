-- Phase 2: admin-editable pages and blog posts move fully onto Cloudflare.
-- The full HTML lives in R2 (it can be 100-200 KB, too big for D1 statements);
-- D1 holds only the metadata + R2 key. The public _worker.js serves these
-- routes live from D1 + R2, so admin edits go live instantly with no git/rebuild.

CREATE TABLE IF NOT EXISTS pages (
  slug TEXT PRIMARY KEY,                       -- "best-nda-coaching" ("home" for /)
  url TEXT NOT NULL UNIQUE,                     -- "/best-nda-coaching" ("/" for home)
  title TEXT NOT NULL,
  r2_key TEXT NOT NULL,                         -- "pages/best-nda-coaching.html"
  source TEXT NOT NULL DEFAULT 'course' CHECK (source IN ('course', 'custom')),
  published INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_posts (
  slug TEXT PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,                     -- "/post/<slug>"
  title TEXT NOT NULL,
  excerpt TEXT,
  category TEXT,
  r2_key TEXT NOT NULL,                         -- "blog/<slug>.html" (pre-rendered)
  published_date TEXT,
  published INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL,
  sort_order INTEGER
);

CREATE INDEX IF NOT EXISTS idx_pages_published ON pages(published);
CREATE INDEX IF NOT EXISTS idx_blog_published ON blog_posts(published, sort_order);
