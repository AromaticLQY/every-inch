import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { handleApi } from '../src/server/api.ts';
import { closeDatabase, db } from '../src/server/db.ts';
import { createUser } from '../src/server/auth.ts';
import { initializeCatalog, readCatalog } from '../src/server/repository.ts';
import { filterProducts, filterUpdates, filterEvaluations, readDiscoveryQuery } from '../src/lib/discovery.ts';
import type { User } from '../src/lib/domain.ts';
import { getOverview } from '../src/server/execution.ts';
import { getSourceReview } from '../src/server/editorial.ts';

process.env.EVERY_INCH_DB_PATH = join(mkdtempSync(join(tmpdir(), 'every-inch-refinement-')), 'db.sqlite');
delete process.env.VERCEL; delete process.env.EVERY_INCH_READONLY_DEMO;
let admin: User, adminCookie = '', readerCookie = '';
function request(path: string, cookie = '') {
  return handleApi(new Request('http://localhost/api/' + path, { headers: cookie ? { Cookie: cookie } : {} }));
}
before(async () => {
  initializeCatalog();
  for (const role of ['admin', 'user'] as const) {
    const user = createUser(`${role}@refinement.local`, 'Local-fixture-pass-1728', role, role);
    const response = await handleApi(new Request('http://localhost/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Every-Inch-CSRF': '1' }, body: JSON.stringify({ email: user.email, password: 'Local-fixture-pass-1728' }) }));
    const cookie = response.headers.get('set-cookie')!.split(';')[0];
    if (role === 'admin') { admin = user; adminCookie = cookie; } else readerCookie = cookie;
  }
});
after(() => closeDatabase());

test('three discovery APIs share page matching, preserve legacy pagination and strict task constraints', async () => {
  const catalog = readCatalog();
  for (const [path, kind, select] of [['tools', 'product', filterProducts], ['discover', 'update', filterUpdates], ['evaluations', 'evaluation', filterEvaluations]] as const) {
    const raw = { q: '会议 负责人', task: catalog.tasks.find(task => task.id === 'meeting-actions')!.slug };
    const expected = select(catalog, readDiscoveryQuery(raw, kind)).items;
    const response = await request(`${path}?${new URLSearchParams({ ...raw, page_size: '1', cursor: '0' })}`);
    assert.equal(response.status, 200);
    const { data } = await response.json();
    assert.equal(data.total, expected.length);
    assert.deepEqual(data.items.map((item: { id?: string; suite?: { id: string } }) => item.suite?.id ?? item.id), expected.slice(0, 1).map(item => item.id));
    assert.equal(data.nextCursor, expected.length > 1 ? '1' : null);
    const impossible = await (await request(`${path}?task=not-a-real-task&q=${encodeURIComponent('会议')}`)).json();
    assert.equal(impossible.data.total, 0);
    assert.equal((await request(`${path}?q=${'a'.repeat(201)}`)).status, 400);
    assert.equal((await request(`${path}?page_size=101`)).status, 400);
  }
  const source = await (await request('tools?q=ChatGPT&language=unknown-language')).json();
  assert.equal(source.data.total, 0);
  const padded = { task: ' meeting-actions ', language: ' zh-CN ' };
  const matching = filterProducts(catalog, readDiscoveryQuery(padded, 'product')).items;
  assert.ok(matching.length > 0);
  const normalized = await (await request(`tools?${new URLSearchParams(padded)}`)).json();
  assert.deepEqual(normalized.data.items.map((item: { id: string }) => item.id), matching.map(item => item.id));
});

test('revision drafting endpoints are private, role checked and do not return list data for a missing revision', async () => {
  const path = 'admin/source-revisions/missing-revision/draft';
  assert.equal((await request(path)).status, 401);
  assert.equal((await request(path, readerCookie)).status, 403);
  const missing = await request(path, adminCookie);
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), 'no-store');
  assert.equal(missing.headers.get('etag'), null);
});

test('established public publication metadata is read without taking a writer lock; withdrawals still apply immediately', async () => {
  const suite = readCatalog().suites[0];
  const warm = await request(`evaluations/${suite.id}`);
  assert.equal(warm.status, 200);
  const writer = new DatabaseSync(process.env.EVERY_INCH_DB_PATH!);
  db().exec('PRAGMA busy_timeout=50');
  writer.exec('BEGIN IMMEDIATE');
  try {
    const response = await request(`evaluations/${suite.id}`);
    assert.equal(response.status, 200, 'a live writer must not block an established public read');
  } finally { writer.exec('ROLLBACK'); writer.close(); db().exec('PRAGMA busy_timeout=5000'); }
  const prior = db().prepare('SELECT materials_public FROM suite_publication WHERE suite_id=? AND suite_version=?').get(suite.id,suite.version)!;
  db().prepare('UPDATE suite_publication SET materials_public=0 WHERE suite_id=? AND suite_version=?').run(suite.id,suite.version);
  const withdrawn = await (await request(`evaluations/${suite.id}`)).json();
  assert.equal(withdrawn.data.suite.materialsVisibility, 'private');
  db().prepare('UPDATE suite_publication SET materials_public=? WHERE suite_id=? AND suite_version=?').run(Number(prior.materials_public),suite.id,suite.version);
});

test('admin source queue sends short previews; opening review still returns exact full originals and claims', () => {
  const source = readCatalog().sources[0];
  const originalText = 'PRIVATE-RAW-ONLY-ON-DEMAND 原创软件样例。'.repeat(330).slice(0, 12000);
  const claim = { text: 'PRIVATE-CLAIM-ONLY-ON-DEMAND', source_locator: originalText.slice(0, 200), kind: 'vendor_claim' };
  const packet = { environment: 'fixture', originalText, requestedUrl: source.url, note: '仅测软件传输，不是真实新闻。', ai: { draft: { relevant: true, title: '原创软件样例的短标题', summary: '只用于测量来源列表传输。', claims: Array.from({ length: 20 }, () => claim), action_steps: ['私有步骤'], limitations: ['私有限制'] } }, unexpectedSecret: 'PRIVATE-EXTRA-FIELD' };
  const time = new Date().toISOString();
  for (let i = 0; i < 100; i++) db().prepare('INSERT INTO source_items VALUES(?,?,?,?,?,?,?,?)').run(`summary-${i}`, source.id, `${source.url}${source.url.includes('?') ? '&' : '?'}summary-test=${i}`, `summary-hash-${i}`, 'needs_review', JSON.stringify(packet), time, time);
  const overview = getOverview(), serialized = JSON.stringify(overview.sourceItems);
  assert.equal(overview.sourceItems.length, 100);
  assert.ok(!serialized.includes('PRIVATE-'));
  assert.ok(serialized.includes('原创软件样例的短标题'));
  assert.ok(overview.sourceItems.every(item => item.body.previewOnly));
  const full = getSourceReview(admin, 'summary-0');
  assert.equal(full.item.body.originalText, originalText);
  assert.deepEqual((full.item.body.ai as typeof packet.ai).draft.claims, packet.ai.draft.claims);
  const oldRows = overview.sourceItems.map(item => ({ ...item, body: packet }));
  const beforeBytes = Buffer.byteLength(JSON.stringify(oldRows)), afterBytes = Buffer.byteLength(serialized);
  assert.ok(afterBytes < beforeBytes / 10, 'source list should exclude repeated full originals');
  console.log(JSON.stringify({ metric: 'source-list-payload', syntheticItems: 100, beforeBytes, afterBytes, reductionPercent: Math.round((1 - afterBytes / beforeBytes) * 10000) / 100, scope: 'sourceItems JSON only; original fixtures, not browser latency or real production traffic' }));
});
