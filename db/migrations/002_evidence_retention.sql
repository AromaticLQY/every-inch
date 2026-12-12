ALTER TABLE evidence_assets ADD COLUMN expires_at TEXT;
CREATE INDEX IF NOT EXISTS evidence_retention ON evidence_assets(expires_at,deleted_at);
