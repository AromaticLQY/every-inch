import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { closeDatabase, db, transaction } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { initializeCatalog } from '../src/server/repository.ts';
import { claimJob } from '../src/server/queue.ts';

const directory = mkdtempSync(join(tmpdir(), 'every-inch-queue-bench-'));
process.env.EVERY_INCH_DB_PATH = join(directory, 'state.sqlite');
delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
const counts = { succeeded: 20000, queuedFuture: 4000, runningFresh: 2000 };
const probe = `SELECT
 EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=1)
 OR EXISTS(SELECT 1 FROM jobs WHERE status='running' AND lease_until<?)
 OR EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=0 AND attempts<max_attempts AND retry_after IS NULL)
 OR EXISTS(SELECT 1 FROM jobs WHERE status='queued' AND cancel_requested=0 AND attempts<max_attempts AND retry_after<=?) AS pending`;
const measuredAt = new Date().toISOString();
function oldIdlePoll() {
    return transaction(() => {
        const time = new Date().toISOString();
        db().prepare("UPDATE jobs SET status='cancelled',updated_at=?,lease_token=NULL,lease_until=NULL WHERE cancel_requested=1 AND (status='queued' OR (status='running' AND lease_until<?))").run(time, time);
        db().prepare("UPDATE jobs SET status='failed',error='lease_expired_attempts_exhausted',lease_token=NULL,lease_until=NULL,updated_at=? WHERE status='running' AND lease_until<? AND attempts>=max_attempts").run(time, time);
        const row = db().prepare("SELECT * FROM jobs WHERE cancel_requested=0 AND attempts<max_attempts AND ((status='queued' AND (retry_after IS NULL OR retry_after<=?)) OR (status='running' AND lease_until<?)) ORDER BY created_at LIMIT 1").get(time, time);
        if (row) throw new Error('Synthetic idle benchmark unexpectedly found work');
    });
}
function measure(run: () => unknown) {
    const iterations = 200, rounds = 7, values: number[] = [];
    for (let i = 0; i < 20; i++) run();
    for (let round = 0; round < rounds; round++) {
        const start = performance.now();
        for (let i = 0; i < iterations; i++) run();
        values.push((performance.now() - start) / iterations);
    }
    const sorted = [...values].sort((a, b) => a - b);
    return { iterations, rounds, millisecondsPerPoll: values, medianMilliseconds: sorted[Math.floor(sorted.length / 2)] };
}
try {
    initializeCatalog();
    const admin = createUser('benchmark-queue@unit.local', 'Benchmark-only-password-123', 'Synthetic benchmark', 'admin');
    const time = measuredAt, future = new Date(Date.now() + 86400000).toISOString();
    const insert = db().prepare('INSERT INTO jobs(id,kind,environment,status,payload,attempts,max_attempts,idempotency_key,payload_hash,lease_until,retry_after,cancel_requested,actor_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    transaction(() => {
        for (const [kind, count] of Object.entries(counts)) for (let i = 0; i < count; i++) {
            const id = `${kind}-${i}`, status = kind === 'queuedFuture' ? 'queued' : kind === 'runningFresh' ? 'running' : 'succeeded';
            insert.run(id, 'ingestion', 'fixture', status, '{}', 1, 3, id, id, status === 'running' ? future : null, status === 'queued' ? future : null, 0, admin.id, time, time);
        }
    });
    db().exec('DROP INDEX jobs_queued_dispatch; DROP INDEX jobs_running_expiry;');
    const plansBefore = db().prepare('EXPLAIN QUERY PLAN ' + probe).all(time, time);
    const original = measure(oldIdlePoll);
    const readOnlyWithOriginalIndex = measure(() => claimJob('benchmark'));
    db().exec(readFileSync('db/migrations/012_queue_dispatch.sql', 'utf8'));
    const plansAfter = db().prepare('EXPLAIN QUERY PLAN ' + probe).all(time, time);
    const readOnlyWithPartialIndexes = measure(() => claimJob('benchmark'));
    const report = { measuredAt, scope: 'Synthetic idle local SQLite queue only; no network, model calls, browser latency or real product execution.', environment: { node: process.version, cpu: cpus()[0]?.model, storage: 'temporary local SQLite WAL database' }, counts, original, readOnlyWithOriginalIndex, readOnlyWithPartialIndexes, plansBefore, plansAfter, limitations: ['Synthetic 26,000 jobs; production job distribution and filesystem latency may differ.', 'Reports CPU/wall time per empty poll, not user-facing speedup.', 'Worker poll interval stays 1 second. These changes do not create a scheduler or start a worker.'] };
    mkdirSync('evidence/optimization-20261212', { recursive: true });
    writeFileSync('evidence/optimization-20261212/queue-benchmark.json', JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ originalMs: original.medianMilliseconds, readOnlyOriginalIndexMs: readOnlyWithOriginalIndex.medianMilliseconds, readOnlyPartialIndexMs: readOnlyWithPartialIndexes.medianMilliseconds, jobs: 26000 }));
} finally { closeDatabase(); rmSync(directory, { recursive: true, force: true }); }
