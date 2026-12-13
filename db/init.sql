CREATE TABLE IF NOT EXISTS links (
  code        VARCHAR(32) PRIMARY KEY,
  url         TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  clicks      INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT url_not_empty  CHECK (length(url) > 0),
  CONSTRAINT clicks_nonneg  CHECK (clicks >= 0),
  CONSTRAINT code_format    CHECK (code ~ '^[a-zA-Z0-9_-]{3,32}$')
);