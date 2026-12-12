import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { closeDatabase, databasePath, previewMode } from '../src/server/db.ts';
if (previewMode())
    throw new Error('Cannot initialize a read-only preview as persistent storage.');
initializeCatalog();
const c = readCatalog();
console.log(JSON.stringify({ database: databasePath(), methods: c.methods.length, suites: c.suites.length, sources: c.sources.length }));
closeDatabase();
