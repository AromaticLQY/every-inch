import test, { beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { CATALOG } from '../content/catalog.ts';
import { closeDatabase, db, transaction } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { createTrial, getTrial, initializeCatalog, readCatalog, saveContent } from '../src/server/repository.ts';
import { getPublications, publicCatalog, saveSuitePublication, PRIVATE_MATERIAL } from '../src/server/publication.ts';
import type { User } from '../src/lib/domain.ts';

let admin: User;
beforeEach(() => {
    closeDatabase();
    const directory = mkdtempSync(join(tmpdir(), 'every-inch-efficient-'));
    process.env.EVERY_INCH_DB_PATH = join(directory, 'state.sqlite');
    process.env.EVERY_INCH_ASSET_DIR = join(directory, 'evidence');
    delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
    initializeCatalog();
    admin = createUser('efficient-admin@unit.local', 'Strong-test-password-123', 'Admin', 'admin');
});
after(() => closeDatabase());

function writeSource(name: string) {
    const source = { ...readCatalog().sources[0], name };
    db().prepare('UPDATE sources SET body=? WHERE id=?').run(JSON.stringify(source), source.id);
}

test('cached catalog preserves independent nested objects and sees same-connection writes immediately', () => {
    const first = readCatalog(), originalTitle = first.methods[0].title;
    first.methods[0].title = 'Caller-local mutation';
    first.methods[0].steps.splice(0, 1);
    const second = readCatalog();
    assert.equal(second.methods[0].title, originalTitle);
    assert.equal(second.methods[0].steps.length, CATALOG.methods[0].steps.length);
    writeSource('Updated source');
    assert.equal(readCatalog().sources[0].name, 'Updated source');
});

test('catalog refreshes after another process commits and after reconnecting to another database', () => {
    const source = { ...readCatalog().sources[0], name: 'Independent writer' };
    const script = `import {db,closeDatabase} from './src/server/db.ts'; db().prepare('UPDATE sources SET body=? WHERE id=?').run(${JSON.stringify(JSON.stringify(source))},${JSON.stringify(source.id)}); closeDatabase();`;
    execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd: process.cwd(), env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    assert.equal(readCatalog().sources.find(s => s.id === source.id)!.name, 'Independent writer');
    closeDatabase();
    process.env.EVERY_INCH_DB_PATH = join(mkdtempSync(join(tmpdir(), 'every-inch-reconnect-')), 'other.sqlite');
    assert.equal(readCatalog().sources.find(s => s.id === source.id)!.name, CATALOG.sources[0].name);
});

test('uncommitted catalog reads never survive rollback in the process cache', () => {
    const original = readCatalog().sources[0].name;
    assert.throws(() => transaction(() => {
        writeSource('Not committed');
        assert.equal(readCatalog().sources[0].name, 'Not committed');
        throw new Error('rollback-test');
    }), /rollback-test/);
    assert.equal(readCatalog().sources[0].name, original);
});

test('catalog keeps last published content during edits and removes it immediately on withdrawal', () => {
    const update = readCatalog().updates[0];
    assert.ok(update);
    saveContent({ ...update, title: '这份改动仍是私有草稿', status: 'draft', expectedVersion: 1 }, admin);
    assert.equal(readCatalog().updates.find(u => u.id === update.id)!.title, update.title);
    saveContent({ ...update, status: 'archived', expectedVersion: 2 }, admin);
    assert.equal(readCatalog().updates.find(u => u.id === update.id), undefined);
});

test('hot catalog reads never bypass fresh publication permissions', () => {
    const raw = readCatalog(), suite = raw.suites[0];
    assert.notEqual(publicCatalog(raw).suites[0].prompt, PRIVATE_MATERIAL);
    readCatalog();
    const permission = getPublications().suites.find(s => s.suiteId === suite.id && s.suiteVersion === suite.version)!;
    saveSuitePublication(admin, { suiteId: suite.id, suiteVersion: suite.version, materialsPublic: false, reason: 'Withdraw materials during permission review', expectedVersion: permission.version });
    assert.equal(publicCatalog(readCatalog()).suites[0].prompt, PRIVATE_MATERIAL);
    assert.equal(readCatalog().suites[0].prompt, suite.prompt);
});

interface Outcome { ok: boolean; code?: string; status?: number }
function writer(script: string, cwd = process.cwd(), environment = process.env) {
    const child = spawn(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd, env: environment, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
    const ready = new Promise<void>((resolve, reject) => { child.once('message', () => resolve()); child.once('error', reject); child.once('exit', code => { if (code !== 0) reject(new Error('Writer exited before ready')); }); });
    const result = new Promise<Outcome>((resolve, reject) => {
        let output = '', errors = '';
        child.stdout!.on('data', data => output += String(data)); child.stderr!.on('data', data => errors += String(data)); child.once('error', reject);
        child.once('close', code => { if (code !== 0) reject(new Error(errors)); else { try { resolve(JSON.parse(output.trim()) as Outcome); } catch (error) { reject(error); } } });
    });
    return { ready, result, start: () => child.send({ start: true }) };
}

test('two independent trial writers using the same token commit exactly one update', async () => {
    const trial = createTrial(admin.id, CATALOG.methods[0].id, 'Original conditions');
    const writers = ['First', 'Second'].map(label => writer(`import { initializeCatalog, updateTrial } from './src/server/repository.ts'; initializeCatalog();
const patch = { result:${JSON.stringify(label)},expectedUpdatedAt:${JSON.stringify(trial.updatedAt)} }; let delayed=false;
Object.defineProperty(patch,'steps',{enumerable:false,get(){if(!delayed){delayed=true;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,150);}return undefined;}});
process.once('message',()=>{try{updateTrial(${JSON.stringify(admin.id)},${JSON.stringify(trial.id)},patch);console.log(JSON.stringify({ok:true}));}catch(error){console.log(JSON.stringify({ok:false,code:error.code,status:error.status}));}process.disconnect();});process.send({ready:true});`));
    await Promise.all(writers.map(w => w.ready)); writers.forEach(w => w.start());
    const results = await Promise.all(writers.map(w => w.result));
    assert.equal(results.filter(r => r.ok).length, 1);
    assert.equal(results.filter(r => r.code === 'VERSION_CONFLICT' && r.status === 409).length, 1);
    const saved = getTrial(admin.id, trial.id)!;
    assert.equal(saved.result, ['First', 'Second'][results.findIndex(r => r.ok)]);
    assert.equal(saved.conditions, trial.conditions);
    assert.equal(db().prepare('SELECT version FROM personal_trials WHERE id=?').get(trial.id)!.version, 2);
});

test('parallel startup rechecks migrations after acquiring the writer lock', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'every-inch-migrate-race-'));
    const migrationDirectory = join(directory, 'db/migrations'); mkdirSync(migrationDirectory, { recursive: true });
    writeFileSync(join(migrationDirectory, '001_first.sql'), 'CREATE TABLE startup(id INTEGER PRIMARY KEY); WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n WHERE x<150000) INSERT INTO startup SELECT x FROM n;');
    writeFileSync(join(migrationDirectory, '002_second.sql'), "ALTER TABLE startup ADD COLUMN label TEXT DEFAULT 'migrated';");
    const path = join(directory, 'startup.sqlite');
    const initial = new DatabaseSync(path); initial.exec('PRAGMA journal_mode=WAL; CREATE TABLE migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)'); initial.close();
    const dbModule = pathToFileURL(resolve('src/server/db.ts')).href;
    const script = `import {db,closeDatabase} from ${JSON.stringify(dbModule)}; process.once('message',()=>{try{const d=db();if(d.prepare('SELECT count(*) n FROM migrations').get().n!==2)throw new Error('missing migration');closeDatabase();console.log(JSON.stringify({ok:true}));}catch(error){console.log(JSON.stringify({ok:false,code:error.code}));}process.disconnect();});process.send({ready:true});`;
    const workers = [writer(script, directory, { ...process.env, EVERY_INCH_DB_PATH: path }), writer(script, directory, { ...process.env, EVERY_INCH_DB_PATH: path })];
    await Promise.all(workers.map(w => w.ready)); workers.forEach(w => w.start());
    const outcomes = await Promise.all(workers.map(w => w.result));
    assert.deepEqual(outcomes, [{ ok: true }, { ok: true }]);
    const verification = new DatabaseSync(path); assert.equal(verification.prepare('SELECT count(*) n FROM startup').get()!.n, 150000); verification.close();
});

test('failed startup closes the half-open connection and can retry a corrected migration', () => {
    const directory = mkdtempSync(join(tmpdir(), 'every-inch-migrate-retry-'));
    const migrationDirectory = join(directory, 'db/migrations'); mkdirSync(migrationDirectory, { recursive: true });
    writeFileSync(join(migrationDirectory, '001_first.sql'), 'CREATE TABLE startup(id INTEGER PRIMARY KEY);');
    const brokenPath = join(migrationDirectory, '002_second.sql');
    writeFileSync(brokenPath, 'ALTER TABLE startup ADD COLUMN label TEXT; THIS IS INVALID SQL;');
    const script = `import assert from 'node:assert/strict'; import {writeFileSync} from 'node:fs'; import {db,closeDatabase} from ${JSON.stringify(pathToFileURL(resolve('src/server/db.ts')).href)}; assert.throws(()=>db()); writeFileSync(${JSON.stringify(brokenPath)},'ALTER TABLE startup ADD COLUMN label TEXT;'); const d=db();assert.equal(d.prepare('SELECT count(*) n FROM migrations').get().n,2);assert.equal(d.prepare('PRAGMA table_info(startup)').all().filter(c=>c.name==='label').length,1);closeDatabase();console.log('recovered');`;
    const result = execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], { cwd: directory, env: { ...process.env, EVERY_INCH_DB_PATH: join(directory, 'state.sqlite') }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    assert.equal(result.trim(), 'recovered');
});
