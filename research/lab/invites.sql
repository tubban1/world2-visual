CREATE TABLE IF NOT EXISTS lab_invites(
 token_hash TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES lab_tasks(id), arm TEXT NOT NULL, producer TEXT NOT NULL, expires_at TEXT NOT NULL, claimed_at TEXT, submitted_at TEXT
);
CREATE TABLE IF NOT EXISTS lab_submissions(
 id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES lab_tasks(id), arm TEXT NOT NULL, producer TEXT NOT NULL, document_json TEXT NOT NULL CHECK(json_valid(document_json) AND length(document_json)<=14000), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','rejected')), created_at TEXT NOT NULL DEFAULT(datetime('now')), UNIQUE(task_id,arm,producer)
);
CREATE INDEX IF NOT EXISTS lab_submissions_status ON lab_submissions(status);
