-- Store read-time so the /blog index can be regenerated without losing it.
ALTER TABLE blog_posts ADD COLUMN time_to_read INTEGER;
