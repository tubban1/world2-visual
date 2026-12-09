CREATE TABLE IF NOT EXISTS research_capabilities (
 token_hash TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, mode TEXT NOT NULL, input_kind TEXT NOT NULL, layout TEXT NOT NULL, style TEXT NOT NULL, language TEXT NOT NULL
); CREATE INDEX IF NOT EXISTS capability_expiry ON research_capabilities(expires_at);