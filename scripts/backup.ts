import { backup } from 'node:sqlite';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { db, databasePath, previewMode, closeDatabase } from '../src/server/db.ts';
const destination = process.argv[2];
if (!destination)
    throw new Error('Usage: npm run backup -- /absolute/destination');
if (previewMode())
    throw new Error('Read-only preview has no persistent data to back up.');
const target = resolve(destination);
const assets = resolve(process.env.EVERY_INCH_ASSET_DIR || resolve(process.cwd(), '.data/evidence'));
if(target === assets || target.startsWith(assets + sep))
    throw new Error('Backup destination must not be inside the live evidence directory.');
mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
// Existing backup directories must never be partially overwritten before a later copy fails.
mkdirSync(target, { mode: 0o700 });
await backup(db(), resolve(target, 'every-inch.sqlite'));
try {
    cpSync(assets, resolve(target, 'evidence'), { recursive: true, errorOnExist: true, force: false });
}
catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
        throw error;
}
writeFileSync(resolve(target, 'manifest.json'), JSON.stringify({ schema: 1, createdAt: new Date().toISOString(), source: databasePath(), note: 'Contains private local user data. Keep access restricted.' }, null, 2), { mode: 0o600 });
closeDatabase();
console.log(JSON.stringify({ backup: target }));
