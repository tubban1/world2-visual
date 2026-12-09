CREATE TABLE IF NOT EXISTS visual_works (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL, creation_hash TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS visual_work_versions (
 work_id TEXT NOT NULL REFERENCES visual_works(id) ON DELETE CASCADE,
 version INTEGER NOT NULL CHECK(version BETWEEN 1 AND 20),
 nonce TEXT NOT NULL, ciphertext TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')),
 PRIMARY KEY(work_id,version)
);
CREATE INDEX IF NOT EXISTS visual_works_expiry ON visual_works(expires_at);
