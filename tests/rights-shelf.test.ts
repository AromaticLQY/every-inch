import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../content/catalog.ts';
import { PICKS } from '../content/picks.ts';
import { besideOf, termsOf } from '../src/lib/shelf.ts';
import { pickTools } from '../src/lib/tool-line.ts';
import { shelfOf } from '../src/lib/tool-shelf.ts';
import { fits, loosen, sortShelf, type Want } from '../src/lib/shelf-match.ts';
import { sortByRights } from '../src/lib/rights.ts';

const deck = PICKS.find(item => item.slug === 'deck')!, { lines, from, to } = termsOf(deck, CATALOG.products)!;
const left = (...wants: Want[]) => lines.filter(line => fits(line, wants)).map(line => line.name);
test('十款 PPT 工具都在工具库里，条款有出处有日期；没测评过的照实说', () => {
  assert.equal(lines.length, 10); assert.equal(new Set(lines.map(line => line.href)).size, 10); assert.ok(from <= to);
  assert.deepEqual(lines.filter(line => !line.tested).map(line => line.name), ['AiPPT', '夸克 PPT', '美图 LivePPT', 'iSlide']);
  for (const row of deck.shelf!.rows) { const product = CATALOG.products.find(item => item.name === row.name || item.name.startsWith(row.name))!; assert.ok(product.policySourceIds!.length, row.name); assert.ok(row.free.say && row.data.say, row.name); }
});
test('没写清楚的不当成可以；一款不剩时说得出去掉哪条', () => {
  assert.deepEqual(left('sell'), ['AiPPT', 'Kimi', '千问']); assert.deepEqual(left('sell', 'free'), ['Kimi', '千问']); assert.deepEqual(left('sell', 'data'), ['AiPPT']);
  assert.deepEqual(left('sell', 'free', 'data'), []); assert.deepEqual(loosen(lines, ['sell', 'free', 'data']).map(item => [item.want, item.count]), [['sell', 2], ['free', 1], ['data', 2]]);
  const sorted = sortShelf(lines, ['data']); assert.equal(sorted.length, 10); assert.deepEqual(sorted.slice(0, 3).map(line => line.name), ['AiPPT', '豆包', 'Gamma']); assert.deepEqual(sortShelf(lines, []), lines);
});
test('协议不许商用的，不会出现在接活那一栏的“可以”里', () => {
  const groups = sortByRights(deck.shelf!.rows.map(row => row.name), CATALOG.products), of = (ok: boolean) => groups.filter(group => group.ok === ok).flatMap(group => group.items.map(item => item.name));
  assert.ok(of(false).includes('夸克 PPT') && of(false).includes('百度文库')); assert.ok(of(true).includes('AiPPT')); assert.equal(PICKS.filter(pick => pick.shelf).length, 1);
});
test('没被推荐选中的，工具库里按这件事也筛得出来，并指回那张表', () => {
  const found = pickTools(shelfOf(CATALOG), { needs: [], thing: 'deck', q: '' });
  for (const id of ['aippt', 'quark-ppt', 'liveppt', 'islide']) { assert.equal(found.find(item => item.id === id)?.beside, 'deck', id); assert.equal(besideOf(PICKS, id)?.slug, 'deck'); }
  assert.equal(besideOf(PICKS, 'kimi'), undefined); assert.ok(found.some(item => item.id === 'kimi' && item.beside === null)); assert.equal(pickTools(shelfOf(CATALOG), { needs: [], thing: 'contract', q: '' }).some(item => item.id === 'aippt'), false);
});
