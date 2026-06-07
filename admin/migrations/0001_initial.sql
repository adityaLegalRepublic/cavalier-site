CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'super_admin')),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT,
  user_agent TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS content_drafts (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  path TEXT,
  title TEXT NOT NULL,
  body TEXT,
  files_json TEXT,
  metadata TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'submitted', 'rejected', 'published')),
  base_sha TEXT,
  created_by TEXT NOT NULL,
  submitted_by TEXT,
  reviewed_by TEXT,
  published_by TEXT,
  published_commit_sha TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  submitted_at TEXT,
  rejected_at TEXT,
  published_at TEXT,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_content_drafts_status ON content_drafts(status);
CREATE INDEX IF NOT EXISTS idx_content_drafts_created_by ON content_drafts(created_by);
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  details TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (actor_id) REFERENCES users(id)
);

INSERT OR IGNORE INTO users (
  id, username, email, name, role, password_hash, password_salt, is_active, created_at, updated_at
) VALUES (
  '00000000-0000-4000-8000-000000000001',
  'aditya',
  'aditya@cavalier.in',
  'Aditya',
  'super_admin',
  '397ee32e319c6154454c340eeeca1a108f30cec1a1548f4783b04c312b7cd920',
  'efc2de0972074f3d37aed51cda464629',
  1,
  '2026-05-17T00:00:00.000Z',
  '2026-05-17T00:00:00.000Z'
);

INSERT OR IGNORE INTO users (
  id, username, email, name, role, password_hash, password_salt, is_active, created_at, updated_at, created_by
) VALUES (
  '00000000-0000-4000-8000-000000000002',
  'binod',
  'binod@cavalier.in',
  'Binod',
  'admin',
  'bd0a01c03d97c9960cc73999595c3d02ac29597b09a8e94c2dc757d008fefdcb',
  '44a6ba4e3a7a924feac8ef0974d728b1',
  1,
  '2026-05-17T00:00:00.000Z',
  '2026-05-17T00:00:00.000Z',
  '00000000-0000-4000-8000-000000000001'
);
