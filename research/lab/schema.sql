-- The laboratory uses only curated fixtures and explicitly invited submissions.
CREATE TABLE IF NOT EXISTS lab_tasks(
 id TEXT PRIMARY KEY, benchmark_version TEXT NOT NULL, domain TEXT NOT NULL, intent TEXT NOT NULL, source_hash TEXT NOT NULL, features_json TEXT NOT NULL CHECK(json_valid(features_json)), fact_count INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS lab_trials(
 id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES lab_tasks(id), benchmark_version TEXT NOT NULL, revision TEXT NOT NULL, producer TEXT NOT NULL, arm TEXT NOT NULL, mode TEXT NOT NULL, style TEXT NOT NULL, layout TEXT NOT NULL, viewport INTEGER NOT NULL, document_hash TEXT NOT NULL, source_hash TEXT NOT NULL, elapsed_ms INTEGER NOT NULL, stage_count INTEGER NOT NULL, fact_count INTEGER NOT NULL, visible_facts INTEGER NOT NULL, missing INTEGER NOT NULL, clipped INTEGER NOT NULL, overlap_count INTEGER NOT NULL, small INTEGER NOT NULL, page_overflow INTEGER NOT NULL, browser_errors INTEGER NOT NULL, issues_json TEXT NOT NULL CHECK(json_valid(issues_json)), measurement TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT(datetime('now')), UNIQUE(task_id,benchmark_version,revision,producer,arm,viewport)
);
CREATE INDEX IF NOT EXISTS lab_trials_task ON lab_trials(task_id,arm,viewport);
CREATE TABLE IF NOT EXISTS lab_assessments(
 id TEXT PRIMARY KEY, trial_id TEXT NOT NULL REFERENCES lab_trials(id), evaluator_kind TEXT NOT NULL CHECK(evaluator_kind IN ('human','agent')), evaluator_label TEXT NOT NULL, protocol_version TEXT NOT NULL, correct INTEGER NOT NULL CHECK(correct IN(0,1)), duration_ms INTEGER CHECK(duration_ms>=0), clarity INTEGER CHECK(clarity BETWEEN 1 AND 5), aesthetics INTEGER CHECK(aesthetics BETWEEN 1 AND 5), evidence_status TEXT NOT NULL CHECK(evidence_status IN ('self-reported','supervised')), created_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE INDEX IF NOT EXISTS lab_assessments_trial ON lab_assessments(trial_id,evaluator_kind);
DROP VIEW IF EXISTS lab_content_expression_outcomes;
CREATE VIEW lab_content_expression_outcomes AS SELECT r.revision,t.domain,t.intent,t.features_json,r.arm,r.viewport,count(*) AS trials,sum(r.missing>0) AS missing_trials,sum(r.clipped>0) AS clipped_trials,sum(r.overlap_count>0) AS overlap_trials,sum(r.small>0) AS small_trials,sum(r.browser_errors) AS browser_errors,avg(r.elapsed_ms) AS mean_render_ms FROM lab_trials r JOIN lab_tasks t ON t.id=r.task_id GROUP BY r.revision,t.domain,t.intent,t.features_json,r.arm,r.viewport;
DROP VIEW IF EXISTS lab_comprehension;
CREATE VIEW lab_comprehension AS SELECT r.revision,t.domain,t.intent,r.arm,r.viewport,a.evaluator_kind,a.evidence_status,count(*) AS assessments,avg(a.correct) AS correct_rate,avg(a.duration_ms) AS mean_duration_ms,avg(a.clarity) AS mean_clarity,avg(a.aesthetics) AS mean_aesthetics FROM lab_assessments a JOIN lab_trials r ON r.id=a.trial_id JOIN lab_tasks t ON t.id=r.task_id GROUP BY r.revision,t.domain,t.intent,r.arm,r.viewport,a.evaluator_kind,a.evidence_status;
