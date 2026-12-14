import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeDatabase, db } from '../src/server/db.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { CATALOG } from '../content/catalog.ts';

const folder = mkdtempSync(join(tmpdir(), 'raspberry-topup-')), previous = process.env.RASPBERRY_DB_PATH;
before(() => { closeDatabase(); process.env.RASPBERRY_DB_PATH = join(folder, 'old.sqlite'); initializeCatalog(); });
after(() => { closeDatabase(); rmSync(folder, { recursive: true, force: true }); if (previous === undefined) delete process.env.RASPBERRY_DB_PATH; else process.env.RASPBERRY_DB_PATH = previous; });

test('旧数据库会补上新加的工具，编辑改过的内容不动', () => {
  const d = db(), kimi = JSON.parse(String(d.prepare('SELECT body FROM products WHERE id=?').get('kimi')!.body));
  d.exec('PRAGMA foreign_keys=OFF');
  for (const id of ['doubao', 'workbuddy']) d.prepare('DELETE FROM products WHERE id=?').run(id);
  d.prepare('DELETE FROM sources WHERE id=?').run('src-workbuddy');
  d.prepare('UPDATE products SET body=? WHERE id=?').run(JSON.stringify({ ...kimi, summary: '编辑改过的说明' }), 'kimi');
  closeDatabase();
  const catalog = readCatalog();
  assert.equal(catalog.products.length, CATALOG.products.length); assert.equal(catalog.sources.length, CATALOG.sources.length);
  assert.ok(catalog.products.some(item => item.id === 'workbuddy'));
  assert.equal(catalog.products.find(item => item.id === 'kimi')!.summary, '编辑改过的说明');
  assert.equal(readCatalog().products.length, CATALOG.products.length);
});
