import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
let instance: DatabaseSync | undefined;
let openedPath = '';
export function previewMode() { return process.env.EVERY_INCH_READONLY_DEMO === '1' || Boolean(process.env.VERCEL); }
export function databasePath() { return process.env.EVERY_INCH_DB_PATH || resolve(process.cwd(), '.data/every-inch.sqlite'); }
export function db() {
    const path = previewMode() ? ':memory:' : databasePath();
    if (instance && openedPath === path) return instance;
    if (instance) instance.close();
    instance = undefined;
    openedPath = '';
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    const opened = new DatabaseSync(path, { timeout: 5000 });
    try {
        opened.exec('PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;PRAGMA busy_timeout=5000;');
        opened.exec('CREATE TABLE IF NOT EXISTS migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
        const migrations = resolve(process.cwd(), 'db/migrations');
        for (const file of readdirSync(migrations).filter(n => /^\d+.*\.sql$/.test(n)).sort()) {
            const version = Number(file.split('_')[0]);
            if (opened.prepare('SELECT version FROM migrations WHERE version=?').get(version)) continue;
            opened.exec('BEGIN IMMEDIATE');
            try {
                // A second process may have completed this migration while we
                // waited for its writer lock (not every migration is idempotent).
                if (!opened.prepare('SELECT version FROM migrations WHERE version=?').get(version)) {
                    opened.exec(readFileSync(resolve(migrations, file), 'utf8'));
                    opened.prepare('INSERT INTO migrations VALUES(?,?)').run(version, new Date().toISOString());
                }
                opened.exec('COMMIT');
            } catch (error) {
                if (opened.isTransaction) opened.exec('ROLLBACK');
                throw error;
            }
        }
        instance = opened;
        openedPath = path;
        return instance;
    } catch (error) {
        opened.close();
        throw error;
    }
}

export function closeDatabase() { instance?.close(); instance = undefined; openedPath = ''; }
export function transaction<T>(operation: () => T): T { const d = db(); if (d.isTransaction)
    return operation(); d.exec('BEGIN IMMEDIATE'); try {
    const r = operation();
    d.exec('COMMIT');
    return r;
}
catch (e) {
    d.exec('ROLLBACK');
    throw e;
} }
export function parse<T>(row: Record<string, unknown> | undefined, key = 'body'): T | undefined { return row ? JSON.parse(String(row[key])) as T : undefined; }
