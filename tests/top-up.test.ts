import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeDatabase, db } from '../src/server/db.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { CATALOG } from '../content/catalog.ts';

const folder = mkdtempSync(join(tmpdir(), 'every-inch-topup-')), previous = process.env.EVERY_INCH_DB_PATH;
before(() => { closeDatabase(); process.env.EVERY_INCH_DB_PATH = join(folder, 'old.sqlite'); initializeCatalog(); });
after(() => { closeDatabase(); rmSync(folder, { recursive: true, force: true }); if (previous === undefined) delete process.env.EVERY_INCH_DB_PATH; else process.env.EVERY_INCH_DB_PATH = previous; });

test('目录里的说法更新了：没人改过的跟着换，编辑动过的不动', () => {
  const d = db(), old = (id: string) => JSON.stringify({ ...CATALOG.products.find(item => item.id === id)!, pricing: '旧的价钱' });
  for (const id of ['doubao', 'deepseek']) { d.prepare('UPDATE products SET body=? WHERE id=?').run(old(id), id); d.prepare("UPDATE entity_revisions SET body=? WHERE kind='product' AND entity_id=?").run(old(id), id); }
  closeDatabase();
  const catalog = readCatalog(), now = (id: string) => catalog.products.find(item => item.id === id)!.pricing, real = (id: string) => CATALOG.products.find(item => item.id === id)!.pricing;
  assert.equal(now('doubao'), real('doubao')); assert.equal(now('deepseek'), real('deepseek'));
  assert.deepEqual(db().prepare("SELECT version FROM entity_revisions WHERE kind='product' AND entity_id='doubao' ORDER BY version").all().map(row => row.version), [1, 2]);
  closeDatabase(); readCatalog();
  assert.equal(db().prepare("SELECT COUNT(*) n FROM entity_revisions WHERE kind='product' AND entity_id='doubao'").get()!.n, 2);
});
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
test('旧数据库会补上新写的最近变化；编辑撤下的不会又冒出来', () => {
  const d = db(), [fresh, pulled] = CATALOG.updates;
  d.exec('PRAGMA foreign_keys=OFF');
  d.prepare('DELETE FROM content_versions WHERE content_id=?').run(fresh.id); d.prepare('DELETE FROM content_items WHERE id=?').run(fresh.id);
  d.prepare("UPDATE content_items SET status='archived' WHERE id=?").run(pulled.id);
  closeDatabase();
  const ids = readCatalog().updates.map(item => item.id);
  assert.ok(ids.includes(fresh.id)); assert.ok(!ids.includes(pulled.id)); assert.equal(ids.length, CATALOG.updates.length - 1);
  closeDatabase(); readCatalog();
  assert.equal(db().prepare('SELECT COUNT(*) n FROM content_versions WHERE content_id=?').get(fresh.id)!.n, 1);
});
