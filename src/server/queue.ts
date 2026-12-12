import { randomUUID } from 'node:crypto';
import type { Job, User } from '../lib/domain.ts';
import { db, transaction } from './db.ts';
import { assert } from './errors.ts';
import { audit, hash, now } from './repository.ts';
export function jobFrom(row: Record<string, unknown>): Job { return { id: String(row.id), kind: String(row.kind), environment: row.environment as Job['environment'], status: row.status as Job['status'], payload: JSON.parse(String(row.payload)), attempts: Number(row.attempts), maxAttempts: Number(row.max_attempts), idempotencyKey: String(row.idempotency_key), leaseUntil: row.lease_until ? String(row.lease_until) : null, cancelRequested: Boolean(row.cancel_requested), error: row.error ? String(row.error) : null, createdAt: String(row.created_at), updatedAt: String(row.updated_at) }; }
export function getJob(id: string) { const row = db().prepare('SELECT * FROM jobs WHERE id=?').get(id); return row ? jobFrom(row) : undefined; }
export function enqueue(kind: string, environment: 'live' | 'fixture', payload: Record<string, unknown>, idempotencyKey: string, actor: User, maxAttempts = 3) { const signature = hash({ kind, environment, payload }); return transaction(() => { const old = db().prepare('SELECT * FROM jobs WHERE idempotency_key=?').get(idempotencyKey); if (old) {
    assert(old.payload_hash === signature, 409, 'IDEMPOTENCY_CONFLICT', '相同幂等键已经用于不同参数。');
    return jobFrom(old);
} const id = randomUUID(), time = now(); db().prepare('INSERT INTO jobs(id,kind,environment,status,payload,attempts,max_attempts,idempotency_key,payload_hash,actor_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(id, kind, environment, 'queued', JSON.stringify(payload), 0, maxAttempts, idempotencyKey, signature, actor.id, time, time); audit(actor.id, 'job.enqueue', 'job', id, null, { kind, environment }); return getJob(id)!; }); }
/** The idle worker must not take SQLite's single writer lock. These indexed
 * probes are only a hint: all eligibility is checked again under the lock. */
function hasQueueWork(at: number) {
    const time = new Date(at).toISOString();
    const row = db().prepare(`SELECT
      EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=1)
      OR EXISTS(SELECT 1 FROM jobs WHERE status='running' AND lease_until<?)
      OR EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=0 AND attempts<max_attempts AND retry_after IS NULL)
      OR EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=0 AND attempts<max_attempts AND retry_after<=?) AS pending`).get(time, time);
    return Boolean(row?.pending);
}
export function claimJob(worker: string, leaseMs = 30000, at?: number) {
    if (!hasQueueWork(at ?? Date.now())) return null;
    return transaction(() => {
        // Refresh the clock after any writer-lock wait. An explicitly supplied
        // clock remains useful for deterministic lease-recovery tests.
        const clock = at ?? Date.now(), time = new Date(clock).toISOString();
        db().prepare("UPDATE jobs SET status='cancelled',updated_at=?,lease_token=NULL,lease_until=NULL WHERE cancel_requested=1 AND (status='queued' OR (status='running' AND lease_until<?))").run(time, time);
        db().prepare("UPDATE jobs SET status='failed',error='lease_expired_attempts_exhausted',lease_token=NULL,lease_until=NULL,updated_at=? WHERE status='running' AND lease_until<? AND attempts>=max_attempts").run(time, time);
        const row = db().prepare("SELECT * FROM jobs WHERE cancel_requested=0 AND attempts<max_attempts AND ((status='queued' AND (retry_after IS NULL OR retry_after<=?)) OR (status='running' AND lease_until<?)) ORDER BY created_at,id LIMIT 1").get(time, time);
        if (!row) return null;
        const token = `${worker}:${randomUUID()}`, attempt = Number(row.attempts) + 1;
        db().prepare("UPDATE jobs SET status='running',attempts=?,lease_token=?,lease_until=?,updated_at=? WHERE id=?").run(attempt, token, new Date(clock + leaseMs).toISOString(), time, String(row.id));
        db().prepare('INSERT INTO job_attempts VALUES(?,?,?,?,?,?,?,?)').run(randomUUID(), String(row.id), attempt, token, time, null, 'running', null);
        return { job: getJob(String(row.id))!, token };
    });
}
export function heartbeat(id: string, token: string, leaseMs = 30000) { const time = Date.now(); const result = db().prepare("UPDATE jobs SET lease_until=?,updated_at=? WHERE id=? AND lease_token=? AND status='running' AND cancel_requested=0 AND lease_until>?").run(new Date(time + leaseMs).toISOString(), new Date(time).toISOString(), id, token, new Date(time).toISOString()); return Number(result.changes) > 0; }
export function finishJob(id: string, token: string, status: Job['status'], error: string | null = null) {
    assert(['waiting_review', 'succeeded', 'partial', 'failed', 'cancelled'].includes(status), 422, 'INVALID_JOB_STATUS', '无效的结束状态。');
    return transaction(() => {
        // The lease must still be valid after acquiring the writer lock.
        const time = now();
        const row = db().prepare("SELECT * FROM jobs WHERE id=? AND lease_token=? AND status='running' AND lease_until>?").get(id, token, time);
        assert(row, 409, 'LEASE_LOST', '任务租约已失效，不可提交旧结果。');
        const finalStatus = Number(row.cancel_requested) === 1 ? 'cancelled' : status;
        db().prepare('UPDATE jobs SET status=?,error=?,lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=?').run(finalStatus, error, time, id);
        db().prepare('UPDATE job_attempts SET ended_at=?,status=?,error=? WHERE job_id=? AND lease_token=?').run(time, finalStatus, error, id, token);
        return getJob(id)!;
    });
}
export function failJob(id: string, token: string, error: string, retryable: boolean, retryAfterMs = 0) {
    return transaction(() => {
        // Acquire the writer lock before reading the lease or the clock. A
        // different worker may recover the job while this worker waits.
        const time = now();
        const row = db().prepare("SELECT * FROM jobs WHERE id=? AND lease_token=? AND status='running' AND lease_until>?").get(id, token, time);
        assert(row, 409, 'LEASE_LOST', '任务租约已失效。');
        if (retryable && Number(row.attempts) < Number(row.max_attempts) && !Number(row.cancel_requested)) {
            const requestedDelay = Number.isFinite(retryAfterMs) ? Math.max(0, Math.min(86400000, retryAfterMs)) : 0;
            const retryAt = new Date(Date.now() + Math.max(requestedDelay, Math.min(60000, 1000 * 2 ** Number(row.attempts))) + Math.floor(Math.random() * 500)).toISOString();
            db().prepare("UPDATE jobs SET status='queued',retry_after=?,error=?,lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=? AND lease_token=? AND status='running'").run(retryAt, error, time, id, token);
            db().prepare("UPDATE job_attempts SET ended_at=?,status='retry',error=? WHERE job_id=? AND lease_token=?").run(time, error, id, token);
            return getJob(id)!;
        }
        return finishJob(id, token, 'failed', error);
    });
}
export function requestCancel(id: string, actor: User) {
    return transaction(() => {
        const job = getJob(id);
        assert(job, 404, 'NOT_FOUND', '任务不存在。');
        assert(['queued', 'running'].includes(job.status), 409, 'TERMINAL_JOB', '任务已结束或等待复核，不能取消。');
        db().prepare("UPDATE jobs SET cancel_requested=1,status=CASE WHEN status='queued' THEN 'cancelled' ELSE status END,updated_at=? WHERE id=?").run(now(), id);
        audit(actor.id, 'job.cancel_requested', 'job', id);
        return getJob(id)!;
    });
}
