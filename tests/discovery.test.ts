import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../content/catalog.ts';
import {
  browseProducts, browseUpdates, browseEvaluations, filterProducts, filterUpdates, filterEvaluations,
  discoveryPath, readDiscoveryQuery,
} from '../src/lib/discovery.ts';
import { rankCatalog } from '../src/lib/search.ts';

test('tool task search uses the same conjunctive task vocabulary as global search', () => {
  const query = readDiscoveryQuery({ q: '会议 负责人' }, 'product');
  const products = filterProducts(CATALOG, query).items;
  assert.ok(products.length > 0);
  assert.deepEqual(products.map(item => item.id), rankCatalog(CATALOG, query.q, 'product').map(hit => hit.id));
  assert.ok(products.every(product => product.taskIds.includes('meeting-actions')));
  assert.equal(filterProducts(CATALOG, { ...query, q: '会议 香蕉' }).items.length, 0);
});

test('hard filters reject unknown values and conflicting task constraints before matching', () => {
  const productQuery = readDiscoveryQuery({ q: 'Claude', task: 'missing-task' }, 'product');
  assert.deepEqual(filterProducts(CATALOG, productQuery).items, []);
  assert.deepEqual(filterProducts(CATALOG, { ...productQuery, task: '', language: 'unknown-language' }).items, []);
  const evaluationQuery = readDiscoveryQuery({ scenario: 'education', task: 'csv-clean', q: 'CSV' }, 'evaluation');
  assert.deepEqual(filterEvaluations(CATALOG, evaluationQuery).items, []);
  const result = filterEvaluations(CATALOG, { ...evaluationQuery, scenario: 'admin' });
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].taskId, 'csv-clean');
});

test('task and scenario slugs retain the same strict candidate set as ids', () => {
  const catalog = structuredClone(CATALOG);
  const task = catalog.tasks.find(item => item.id === 'csv-clean')!;
  const scenario = catalog.scenarios.find(item => item.id === task.scenarioId)!;
  task.slug = 'clean-a-csv';
  scenario.slug = 'office-work';
  const raw = { task: task.id, scenario: scenario.id };
  const byId = filterEvaluations(catalog, readDiscoveryQuery(raw, 'evaluation'));
  const bySlug = filterEvaluations(catalog, readDiscoveryQuery({ task: task.slug, scenario: scenario.slug }, 'evaluation'));
  assert.deepEqual(bySlug, byId);
  assert.deepEqual(filterProducts(catalog, readDiscoveryQuery({ task: task.slug }, 'product')), filterProducts(catalog, readDiscoveryQuery(raw, 'product')));
});

test('query recovery and pagination URLs preserve every supported constraint and encode user input', () => {
  const query = readDiscoveryQuery({ q: ['CSV & 去重', 'ignored'], task: 'csv-clean', language: '中文', page: '3', scenario: 'ignored', external: 'ignored' }, 'product');
  const next = new URL(discoveryPath('/tools', query, { page: '4' }), 'https://example.test');
  assert.equal(next.searchParams.get('q'), 'CSV & 去重');
  assert.equal(next.searchParams.get('task'), 'csv-clean');
  assert.equal(next.searchParams.get('language'), '中文');
  assert.equal(next.searchParams.get('page'), '4');
  assert.equal(next.searchParams.has('scenario'), false);
  const removed = new URL(discoveryPath('/tools', query, { task: '' }), 'https://example.test');
  assert.equal(removed.searchParams.get('q'), 'CSV & 去重');
  assert.equal(removed.searchParams.get('language'), '中文');
  assert.equal(removed.searchParams.has('task'), false);
  assert.equal(removed.searchParams.has('page'), false);
});

test('invalid, oversized and exhausted pages preserve filters and offer an honest empty page', () => {
  for (const page of ['0', '-1', '1.5', 'NaN', '99999999999999999']) {
    const result = browseProducts(CATALOG, readDiscoveryQuery({ q: 'Claude', page }, 'product'));
    assert.equal(result.invalidPage, true, page);
    assert.equal(result.page, 1);
    assert.equal(result.items[0]?.id, 'claude');
  }
  const result = browseProducts(CATALOG, readDiscoveryQuery({ q: 'Claude', page: '99' }, 'product'));
  assert.equal(result.total, 1);
  assert.equal(result.outOfRange, true);
  assert.equal(result.items.length, 0);
});

test('section filtering does not truncate ranked results at the global search page limit', () => {
  const catalog = structuredClone(CATALOG);
  const base = catalog.products[0];
  catalog.products = Array.from({ length: 125 }, (_, index) => ({ ...base, id: `matching-${String(index).padStart(3, '0')}`, slug: `matching-${index}`, name: `matching tool ${index}` }));
  const query = readDiscoveryQuery({ q: 'matching tool' }, 'product');
  const all = filterProducts(catalog, query);
  assert.equal(all.items.length, 125);
  const ids: string[] = [];
  for (let page = 1; page <= 11; page++) {
    const result = browseProducts(catalog, { ...query, page: String(page) });
    assert.equal(result.total, 125);
    assert.equal(result.pageCount, 11);
    ids.push(...result.items.map(item => item.id));
  }
  assert.equal(new Set(ids).size, 125);
  assert.deepEqual(ids, all.items.map(item => item.id));
});

test('section search rejects oversized or meaningless queries without treating them as browse-all', () => {
  for (const kind of ['product', 'update', 'evaluation'] as const) {
    const browse = kind === 'product' ? browseProducts : kind === 'update' ? browseUpdates : browseEvaluations;
    const long = browse(CATALOG, readDiscoveryQuery({ q: 'x'.repeat(201) }, kind));
    assert.equal(long.issue, 'too_long');
    assert.equal(long.total, 0);
    const empty = browse(CATALOG, readDiscoveryQuery({ q: '帮我一下' }, kind));
    assert.equal(empty.issue, 'no_keywords');
    assert.equal(empty.total, 0);
  }
});

test('new-use lists include published records only and are ordered by the date shown on the row', () => {
  const catalog = structuredClone(CATALOG);
  const base = catalog.updates[0];
  catalog.updates = [
    { ...base, id: 'a', title: 'meeting first', updatedAt: '2025-01-01', publishedAt: '2026-01-01' },
    { ...base, id: 'b', title: 'meeting latest', updatedAt: '2025-02-01', publishedAt: '2024-01-01' },
    { ...base, id: 'c', title: 'privatecanary', status: 'draft', updatedAt: '2026-01-01' },
  ];
  assert.deepEqual(filterUpdates(catalog, readDiscoveryQuery({}, 'update')).items.map(item => item.id), ['a', 'b']);
  assert.equal(filterUpdates(catalog, readDiscoveryQuery({ q: 'privatecanary' }, 'update')).items.length, 0);
});

test('browsing cannot mutate source objects, private evaluation inputs, or catalogue order', () => {
  const catalog = structuredClone(CATALOG);
  catalog.suites[0].prompt = 'privatecanary';
  catalog.suites[0].cases[0].input = 'privatecanary';
  const before = JSON.stringify(catalog);
  assert.deepEqual(filterEvaluations(catalog, readDiscoveryQuery({ q: 'privatecanary' }, 'evaluation')).items, []);
  browseProducts(catalog, readDiscoveryQuery({}, 'product'));
  browseUpdates(catalog, readDiscoveryQuery({}, 'update'));
  assert.equal(JSON.stringify(catalog), before);
});

test('工具库能按能不能商用来筛，没读到协议的两边都不算', () => {
  const ids = (use: string) => filterProducts(CATALOG, readDiscoveryQuery({ use }, 'product')).items.map(item => item.id);
  const ok = ids('ok'), no = ids('no');
  assert.ok(ok.includes('kimi') && ok.includes('napkin') && !ok.includes('doubao'));
  assert.ok(no.includes('doubao') && no.includes('wenku') && !no.includes('kimi'));
  for (const id of ['gamma', 'minimax', 'zai', 'wps-ai']) assert.ok(!ok.includes(id) && !no.includes(id), id);
  assert.deepEqual(ids('别的'), []);
  assert.equal(discoveryPath('/tools', readDiscoveryQuery({ use: 'ok', page: '2' }, 'product')), '/tools?use=ok');
});
