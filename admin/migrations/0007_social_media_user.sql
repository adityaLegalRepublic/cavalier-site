-- Social Media operator login for the Social Carousel tool.
--
-- SQLite can't ALTER a CHECK constraint, and D1 enforces foreign keys during
-- migrations (so a users-table rebuild fails while sessions/drafts/audit
-- reference it). Instead we add a nullable `scope` column (safe, no rebuild):
-- a row with scope='social' is treated as the restricted "social" role by the
-- worker, while its stored role stays 'admin' to satisfy the existing CHECK.
ALTER TABLE users ADD COLUMN scope TEXT;

-- Seed the operator. role='admin' + scope='social' => effective role "social"
-- (Social Carousel only). Password: PBKDF2-SHA256, 100000 iters, 256-bit.
INSERT OR IGNORE INTO users (
  id, username, email, name, role, scope, password_hash, password_salt, is_active, created_at, updated_at, created_by
) VALUES (
  '00000000-0000-4000-8000-000000000003',
  'social-media',
  'social-media@cavalier.in',
  'Social Media',
  'admin',
  'social',
  '385aa035c5287fe213e50c76a7e16a969761ee502261525a9412cc50ad07a23e',
  '3a5155aa443d06e1fe20221b7d0a2047',
  1,
  '2026-06-07T00:00:00.000Z',
  '2026-06-07T00:00:00.000Z',
  '00000000-0000-4000-8000-000000000001'
);
