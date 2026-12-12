import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../content/catalog.ts';
import { parseSearchQuery, rankMethods, searchCatalog } from '../src/lib/search.ts';
import { searchQueries } from '../fixtures/search/queries.ts';

test('authored task retrieval set resolves concrete tasks and rejects unrelated conjuncts', () => {
  for (const sample of searchQueries) {
    const hits = rankMethods(CATALOG, sample.query);
    assert.equal(hits[0]?.id || null, sample.expected, sample.query);
  }
});
test('keywords are conjunctive across fields; zero result is not silently broadened', () => {
  assert.equal(rankMethods(CATALOG, '会议 负责人')[0]?.id, 'meeting-actions');
  assert.deepEqual(rankMethods(CATALOG, '会议 香蕉'), []);
  assert.deepEqual(rankMethods(CATALOG, 'claude nonexisting'), []);
  assert.deepEqual(rankMethods(CATALOG, 'id'), []); // not a partial word in paid or other internals
});
test('full-width Latin, punctuation, case and repeated terms normalize without extra score', () => {
  assert.equal(rankMethods(CATALOG, 'ＣＳＶ，清洗')[0]?.id, 'csv-clean');
  assert.deepEqual(rankMethods(CATALOG, 'CSV CSV'), rankMethods(CATALOG, 'csv'));
  assert.equal(searchCatalog(CATALOG, ' Ｃｌａｕｄｅ ').hits[0]?.kind, 'product');
  assert.equal(searchCatalog(CATALOG, 'Notebook LM').hits[0]?.id, 'notebooklm');
});
test('specific product names rank above incidental product references without claiming quality', () => {
  const result = searchCatalog(CATALOG, 'Claude');
  assert.equal(result.hits[0]?.id, 'claude');
  assert.equal(result.hits[0]?.kind, 'product');
  assert.ok(result.hits[0]?.matches.some(match => match.field === '名称'));
  assert.ok(result.counts.method > 0);
  assert.ok(result.hits.every(hit => !('score' in hit) && !('verification' in hit)));
});
test('query work is bounded; a generic request does not return the full catalogue', () => {
  assert.equal(parseSearchQuery('x'.repeat(201)).issue, 'too_long');
  assert.equal(parseSearchQuery(Array.from({ length: 25 }, (_, i) => `word${i}`).join(' ')).issue, 'too_many_terms');
  assert.equal(parseSearchQuery('帮我一下').issue, 'no_keywords');
  assert.deepEqual(searchCatalog(CATALOG, '').hits, []);
  assert.deepEqual(searchCatalog(CATALOG, '帮我一下').hits, []);
  assert.deepEqual(searchCatalog(CATALOG, 'x'.repeat(100000)).hits, []);
});
test('ranking keeps the eligible candidate set and never relaxes hard filters', () => {
  const allowed = CATALOG.methods.filter(method => method.privacy === 'local');
  const ranked = rankMethods(CATALOG, '会议', allowed);
  assert.deepEqual(ranked, []);
  assert.ok(rankMethods(CATALOG, 'CSV', allowed).every(hit => allowed.some(method => method.id === hit.id)));
  assert.deepEqual(rankMethods(CATALOG, 'CSV', []), []);
});
test('only explicit public search fields are indexed; raw prompts, private cases and drafts cannot leak', () => {
  const catalog = structuredClone(CATALOG);
  const secret = 'canaryprivateword';
  catalog.methods[0].prompt = secret;
  catalog.suites[0].prompt = secret;
  catalog.suites[0].cases[0].input = secret;
  catalog.suites[0].cases[0].expected = secret;
  catalog.products[0].privacy = secret;
  catalog.updates[0].title = secret;
  catalog.updates[0].status = 'draft';
  assert.equal(searchCatalog(catalog, secret).total, 0);
  assert.doesNotMatch(JSON.stringify(searchCatalog(catalog, '会议')), new RegExp(secret));
});
test('editing public content changes the next lookup without a timed stale index', () => {
  const catalog = structuredClone(CATALOG);
  assert.equal(searchCatalog(catalog, 'newkeyword').total, 0);
  catalog.methods[0].title = 'newkeyword';
  assert.equal(searchCatalog(catalog, 'newkeyword').hits[0]?.id, catalog.methods[0].id);
});
test('category counts and stable pagination preserve all results without duplication', () => {
  const all = searchCatalog(CATALOG, 'Claude', { limit: 100 });
  const first = searchCatalog(CATALOG, 'Claude', { limit: 2 });
  const second = searchCatalog(CATALOG, 'Claude', { limit: 2, offset: first.nextOffset! });
  assert.deepEqual([...first.hits, ...second.hits].map(hit => `${hit.kind}:${hit.id}`), all.hits.slice(0, 4).map(hit => `${hit.kind}:${hit.id}`));
  const methods = searchCatalog(CATALOG, 'Claude', { kind: 'method', limit: 100 });
  assert.equal(methods.total, all.counts.method);
  assert.ok(methods.hits.every(hit => hit.kind === 'method'));
  assert.equal(searchCatalog(CATALOG, 'Claude', { offset: 999 }).hits.length, 0);
});
test('search is pure and leaves frozen protocol bodies and content order unchanged', () => {
  const before = JSON.stringify(CATALOG);
  searchCatalog(CATALOG, '会议');
  rankMethods(CATALOG, 'CSV');
  assert.equal(JSON.stringify(CATALOG), before);
});
