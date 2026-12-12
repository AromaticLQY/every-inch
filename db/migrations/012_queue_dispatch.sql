-- Small partial indexes keep idle checks bounded to actionable queue states.
-- The original jobs_queue remains available for general status queries.
CREATE INDEX IF NOT EXISTS jobs_queued_dispatch
  ON jobs(cancel_requested,retry_after,created_at)
  WHERE status='queued';
CREATE INDEX IF NOT EXISTS jobs_running_expiry
  ON jobs(status,lease_until)
  WHERE status='running';
