import test, { beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import type { User } from '../src/lib/domain.ts';
import { createUser } from '../src/server/auth.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { initializeCatalog } from '../src/server/repository.ts';
import { claimJob, enqueue, failJob, finishJob, getJob, requestCancel } from '../src/server/queue.ts';

let admin: User;
beforeEach(() => {
    closeDatabase();
    process.env.EVERY_INCH_DB_PATH = join(mkdtempSync(join(tmpdir(), 'every-inch-queue-')), 'state.sqlite');
    delete process.env.EVERY_INCH_READONLY_DEMO; delete process.env.VERCEL;
    initializeCatalog();
    admin = createUser('queue-admin@unit.local', 'Strong-test-password-123', 'Queue admin', 'admin');
});
after(() => closeDatabase());
const job = (id: string, attempts = 3) => enqueue('ingestion', 'fixture', { test: id }, id, admin, attempts);
const iso = (offset: number) => new Date(Date.now() + offset).toISOString();

interface Outcome { claimed?: string | null; token?: string; ok?: boolean; code?: string; status?: string }
function processWorker(work: string) {
    const script = `import {db,closeDatabase} from './src/server/db.ts';
import {claimJob,failJob,finishJob,requestCancel} from './src/server/queue.ts';
db();
process.once('message',()=>{process.send({event:'entering'});try{${work}}catch(error){console.log(JSON.stringify({ok:false,code:error.code}));}finally{closeDatabase();process.disconnect();}});
process.send({event:'ready'});`;
    const child = spawn(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd: process.cwd(), env: process.env, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
    const message = (event: string) => new Promise<void>((resolve, reject) => {
        child.on('message', data => { if ((data as { event?: string }).event === event) resolve(); });
        child.once('error', reject);
        child.once('exit', code => { if (code !== 0) reject(new Error(`worker exited: ${code}`)); });
    });
    const ready = message('ready'), entering = message('entering');
    const result = new Promise<Outcome>((resolve, reject) => {
        let stdout = '', stderr = '';
        child.stdout!.on('data', data => stdout += String(data)); child.stderr!.on('data', data => stderr += String(data));
        child.once('error', reject); child.once('close', code => { if (code !== 0) reject(new Error(stderr)); else { try { resolve(JSON.parse(stdout.trim()) as Outcome); } catch (error) { reject(error); } } });
    });
    return { ready, entering, result, start: () => child.send({ start: true }), stop: () => child.kill() };
}

test('idle polling remains read-only while another connection holds the writer lock', () => {
    const waiting = job('future-retry'), active = job('active-lease');
    db().prepare('UPDATE jobs SET retry_after=? WHERE id=?').run(iso(60000), waiting.id);
    const claimed = claimJob('active-worker')!; assert.equal(claimed.job.id, active.id);
    const connection = new DatabaseSync(process.env.EVERY_INCH_DB_PATH!);
    connection.exec('BEGIN IMMEDIATE');
    db().exec('PRAGMA busy_timeout=20');
    try {
        const changes = db().prepare('SELECT total_changes() n').get()!.n;
        assert.equal(claimJob('idle-worker'), null);
        assert.equal(db().prepare('SELECT total_changes() n').get()!.n, changes);
        assert.equal(db().isTransaction, false);
    } finally { connection.exec('ROLLBACK'); connection.close(); db().exec('PRAGMA busy_timeout=5000'); }
    finishJob(active.id, claimed.token, 'succeeded');
});

test('a newly enqueued job is claimable on the next poll without an added idle delay', () => {
    assert.equal(claimJob('idle'), null);
    const next = job('new-work');
    const claimed = claimJob('ready')!;
    assert.equal(claimed.job.id, next.id);
    assert.equal(claimed.job.attempts, 1);
});

test('idle guard retains expired cancellation and exhausted-lease cleanup', () => {
    const cancelled = job('cancelled-expired'), exhausted = job('exhausted-expired', 1);
    db().prepare("UPDATE jobs SET status='running',cancel_requested=1,attempts=1,lease_until=?,lease_token='old-cancel' WHERE id=?").run(iso(-1000), cancelled.id);
    db().prepare("UPDATE jobs SET status='running',attempts=1,lease_until=?,lease_token='old-exhausted' WHERE id=?").run(iso(-1000), exhausted.id);
    assert.equal(claimJob('cleaner'), null);
    assert.equal(getJob(cancelled.id)?.status, 'cancelled');
    assert.equal(getJob(exhausted.id)?.status, 'failed');
    assert.equal(getJob(exhausted.id)?.error, 'lease_expired_attempts_exhausted');
    assert.equal(claimJob('idle-after-cleanup'), null);
});

test('two independent processes racing to claim one job produce exactly one lease', async () => {
    const next = job('concurrent-claim');
    const workers = ['first', 'second'].map(name => processWorker(`const claim=claimJob(${JSON.stringify(name)});console.log(JSON.stringify({claimed:claim?.job.id??null,token:claim?.token}));`));
    try {
        await Promise.all(workers.map(worker => worker.ready)); workers.forEach(worker => worker.start());
        const outcomes = await Promise.all(workers.map(worker => worker.result));
        assert.equal(outcomes.filter(outcome => outcome.claimed === next.id).length, 1);
        assert.equal(outcomes.filter(outcome => outcome.claimed === null).length, 1);
        assert.equal(getJob(next.id)?.attempts, 1);
        assert.equal(db().prepare('SELECT count(*) n FROM job_attempts WHERE job_id=?').get(next.id)!.n, 1);
    } finally { workers.forEach(worker => worker.stop()); }
});

test('failure reporting cannot retry a lease that expires while waiting for the writer lock', async () => {
    const next = job('expire-while-waiting');
    const claim = claimJob('old-worker')!;
    const worker = processWorker(`const result=failJob(${JSON.stringify(next.id)},${JSON.stringify(claim.token)},'temporary',true);console.log(JSON.stringify({ok:true,status:result.status}));`);
    try {
        await worker.ready;
        db().prepare('UPDATE jobs SET lease_until=? WHERE id=?').run(iso(250), next.id);
        db().exec('BEGIN IMMEDIATE');
        try {
            worker.start(); await worker.entering;
            await new Promise(resolve => setTimeout(resolve, 400));
        } finally { db().exec('COMMIT'); }
        const result = await worker.result;
        assert.deepEqual(result, { ok: false, code: 'LEASE_LOST' });
        assert.equal(getJob(next.id)?.status, 'running');
        assert.equal(db().prepare('SELECT status FROM job_attempts WHERE job_id=?').get(next.id)!.status, 'running');
        const recovered = claimJob('replacement')!;
        assert.equal(recovered.job.id, next.id);
        assert.equal(recovered.job.attempts, 2);
    } finally { worker.stop(); }
});

test('failure reporting cannot mutate a job taken over while waiting for the writer lock', async () => {
    const next = job('takeover-while-waiting');
    const claim = claimJob('old-worker')!;
    const worker = processWorker(`const result=failJob(${JSON.stringify(next.id)},${JSON.stringify(claim.token)},'temporary',true);console.log(JSON.stringify({ok:true,status:result.status}));`);
    try {
        await worker.ready;
        db().exec('BEGIN IMMEDIATE');
        db().prepare('UPDATE jobs SET lease_token=?,lease_until=?,attempts=2 WHERE id=?').run('new-owner-token', iso(30000), next.id);
        try { worker.start(); await worker.entering; await new Promise(resolve => setTimeout(resolve, 100)); }
        finally { db().exec('COMMIT'); }
        assert.deepEqual(await worker.result, { ok: false, code: 'LEASE_LOST' });
        assert.equal(db().prepare('SELECT lease_token,status,attempts FROM jobs WHERE id=?').get(next.id)!.lease_token, 'new-owner-token');
        assert.equal(db().prepare('SELECT status FROM job_attempts WHERE job_id=?').get(next.id)!.status, 'running');
    } finally { worker.stop(); }
});

test('retry delay, cancellation and final-attempt failure retain their state transitions', () => {
    const retried = job('bounded-retry');
    const first = claimJob('retry-worker')!;
    const retryAt = Date.now();
    const waiting = failJob(retried.id, first.token, 'provider-cooldown', true, 120000);
    assert.equal(waiting.status, 'queued');
    assert.ok(Date.parse(String(db().prepare('SELECT retry_after FROM jobs WHERE id=?').get(retried.id)!.retry_after)) >= retryAt + 120000);
    assert.equal(claimJob('too-early'), null);
    requestCancel(retried.id, admin);
    const last = job('last-attempt', 1), claimed = claimJob('last-worker')!;
    assert.equal(claimed.job.id, last.id);
    assert.equal(failJob(last.id, claimed.token, 'final-error', true).status, 'failed');
    const cancelled = job('cancel-during-run'), cancelling = claimJob('cancel-worker')!;
    requestCancel(cancelled.id, admin);
    assert.equal(failJob(cancelled.id, cancelling.token, 'temporary-but-cancelled', true).status, 'cancelled');
    assert.equal(claimJob('finished'), null);
});


test('successful completion cannot use a lease that expires while waiting for the writer lock', async () => {
    const next = job('finish-expire-while-waiting');
    const claim = claimJob('old-worker')!;
    const worker = processWorker(`const result=finishJob(${JSON.stringify(next.id)},${JSON.stringify(claim.token)},'succeeded');console.log(JSON.stringify({ok:true,status:result.status}));`);
    try {
        await worker.ready;
        db().prepare('UPDATE jobs SET lease_until=? WHERE id=?').run(iso(250), next.id);
        db().exec('BEGIN IMMEDIATE');
        try { worker.start(); await worker.entering; await new Promise(resolve => setTimeout(resolve, 400)); }
        finally { db().exec('COMMIT'); }
        assert.deepEqual(await worker.result, { ok: false, code: 'LEASE_LOST' });
        assert.equal(getJob(next.id)?.status, 'running');
        assert.equal(db().prepare('SELECT status FROM job_attempts WHERE job_id=?').get(next.id)!.status, 'running');
        assert.equal(claimJob('replacement')!.job.id, next.id);
    } finally { worker.stop(); }
});

test('successful completion cannot submit a job taken over while waiting for the writer lock', async () => {
    const next = job('finish-takeover-while-waiting');
    const claim = claimJob('old-worker')!;
    const worker = processWorker(`const result=finishJob(${JSON.stringify(next.id)},${JSON.stringify(claim.token)},'succeeded');console.log(JSON.stringify({ok:true,status:result.status}));`);
    try {
        await worker.ready;
        db().exec('BEGIN IMMEDIATE');
        db().prepare('UPDATE jobs SET lease_token=?,lease_until=?,attempts=2 WHERE id=?').run('new-finish-owner', iso(30000), next.id);
        try { worker.start(); await worker.entering; await new Promise(resolve => setTimeout(resolve, 100)); }
        finally { db().exec('COMMIT'); }
        assert.deepEqual(await worker.result, { ok: false, code: 'LEASE_LOST' });
        assert.equal(db().prepare('SELECT lease_token FROM jobs WHERE id=?').get(next.id)!.lease_token, 'new-finish-owner');
        assert.equal(getJob(next.id)?.status, 'running');
        assert.equal(db().prepare('SELECT status FROM job_attempts WHERE job_id=?').get(next.id)!.status, 'running');
    } finally { worker.stop(); }
});

test('cancellation waiting behind a successful completion cannot mutate the terminal job', async () => {
    const next = job('cancel-after-completion');
    const claim = claimJob('finishing-worker')!;
    const worker = processWorker(`const result=requestCancel(${JSON.stringify(next.id)},${JSON.stringify(admin)});console.log(JSON.stringify({ok:true,status:result.status}));`);
    try {
        await worker.ready;
        db().exec('BEGIN IMMEDIATE');
        finishJob(next.id, claim.token, 'succeeded');
        try { worker.start(); await worker.entering; await new Promise(resolve => setTimeout(resolve, 100)); }
        finally { db().exec('COMMIT'); }
        assert.deepEqual(await worker.result, { ok: false, code: 'TERMINAL_JOB' });
        assert.equal(getJob(next.id)?.status, 'succeeded');
        assert.equal(getJob(next.id)?.cancelRequested, false);
        assert.equal(db().prepare("SELECT count(*) n FROM audit_logs WHERE entity_id=? AND action='job.cancel_requested'").get(next.id)!.n, 0);
    } finally { worker.stop(); }
});
