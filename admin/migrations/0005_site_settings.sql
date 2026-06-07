-- Site-wide editable settings (header/footer HTML + CSS). The public worker
-- reads these and injects them into every page; the admin "Header & Footer"
-- editor writes them. Empty table => the worker falls back to code defaults.
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT,
  updated_by TEXT
);
