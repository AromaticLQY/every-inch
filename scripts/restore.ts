import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { databasePath, previewMode } from '../src/server/db.ts';
const source = process.argv[2];
if (!source)
    throw new Error('Usage: node --experimental-strip-types scripts/restore.ts /backup [--force]');
if (previewMode())
    throw new Error('Cannot restore into serverless preview.');
const manifest = JSON.parse(readFileSync(resolve(source, 'manifest.json'), 'utf8')) as {
    schema?: number;
};
if (manifest.schema !== 1)
    throw new Error('Unsupported or missing backup manifest.');
const path = resolve(source, 'every-inch.sqlite'), test = new DatabaseSync(path, { readOnly: true });
const check = test.prepare('PRAGMA integrity_check').get();
const evidence = test.prepare('SELECT id,sha256 FROM evidence_assets WHERE deleted_at IS NULL').all();
test.close();
if (Object.values(check || {})[0] !== 'ok')
    throw new Error('Backup integrity check failed.');
for (const row of evidence) {
    const bytes = readFileSync(resolve(source, 'evidence', String(row.id)));
    if (createHash('sha256').update(bytes).digest('hex') !== row.sha256)
        throw new Error(`Evidence integrity check failed for ${row.id}`);
}
const target = databasePath();
if (existsSync(target) && !process.argv.includes('--force'))
    throw new Error('Destination exists. Stop web/worker and pass --force only after retaining a separate backup.');
mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
for (const suffix of ['-wal', '-shm'])
    rmSync(target + suffix, { force: true });
copyFileSync(path, target);
const assets = resolve(source, 'evidence'), assetTarget = resolve(process.env.EVERY_INCH_ASSET_DIR || resolve(process.cwd(), '.data/evidence'));
if (existsSync(assets))
    cpSync(assets, assetTarget, { recursive: true });
const restored = new DatabaseSync(target);
restored.exec('PRAGMA foreign_keys=ON');
for (const row of restored.prepare('SELECT id FROM evidence_assets').all())
    restored.prepare('UPDATE evidence_assets SET path=? WHERE id=?').run(resolve(assetTarget, String(row.id)), String(row.id));
restored.close();
console.log(JSON.stringify({ restored: target, manifest, assetsRebound: true }));
