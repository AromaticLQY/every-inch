import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../content/catalog.ts';
import { METHOD_KITS } from '../content/kits.ts';
import { PICKS } from '../content/picks.ts';
import { front, sheetOf } from '../src/lib/arena.ts';
import { methodPick, methodsFor } from '../src/lib/method-picks.ts';

test('十一个方法都说了该用哪个 AI，每个角色要么指到一项盲测，要么直接写给谁', () => {
  assert.deepEqual(Object.keys(METHOD_KITS).sort(), CATALOG.methods.map(item => item.id).sort());
  for (const [id, kit] of Object.entries(METHOD_KITS)) {
    assert.ok(kit.roles[0].ability, `${id} 的主活没有盲测可依据`); assert.ok(kit.gap.length > 10, id);
    for (const role of kit.roles) { assert.notEqual(Boolean(role.ability), Boolean(role.who), role.job); if (role.ability) assert.ok(sheetOf(role.ability), role.ability); assert.doesNotMatch(role.who ?? '', /。$/, role.job); }
    for (const [scene, condition] of kit.cases ?? []) assert.ok(PICKS.find(item => item.slug === scene)?.conditions.some(item => item.id === condition), `${id} → ${scene}/${condition}`);
  }
});
test('推荐的就是主活那项盲测里分不出高下的几家，打开的按钮也只从里面挑', () => {
  for (const method of CATALOG.methods) {
    const pick = methodPick(method.id, CATALOG.products)!, main = METHOD_KITS[method.id].roles[0].ability!;
    assert.ok(pick.home.length && pick.home.every(row => row.home && row.top), method.id); assert.ok(pick.away.every(row => !row.home && row.top), method.id);
    assert.deepEqual(pick.home.map(row => row.org).sort(), front(main, true).map(row => row.org).sort());
    assert.deepEqual(pick.open.map(item => item.name), [pick.home[0], pick.away[0]].filter(Boolean).map(row => row.product), `${method.id} 的按钮和页头对不上`);
    const names = [...pick.home, ...pick.away].map(row => row.product);
    assert.ok(pick.open.length > 0 && pick.open.every(item => names.includes(item.name) && item.url.startsWith('https://')), method.id);
    assert.ok(pick.open.every(item => CATALOG.products.find(entry => entry.name === item.name)?.commercial !== 'unread'), method.id);
    assert.equal(pick.cases.length, METHOD_KITS[method.id].cases?.length ?? 0);
  }
  assert.equal(methodPick('没有这个方法', CATALOG.products), null);
});
test('协议没读到的、没收进工具库的，推荐时都会提醒', () => {
  const said = methodPick('csv-clean', CATALOG.products)!, labels = said.wary.flatMap(group => group.items.map(item => item.name));
  for (const row of [...said.home, ...said.away]) { const product = CATALOG.products.find(item => item.name === row.product); if (!product || product.commercial === 'unread') assert.ok(labels.includes(row.product), row.product); }
});
test('工具页列出先试它的方法，也不丢掉方法里写到它的', () => {
  const qianwen = methodsFor(CATALOG, 'qianwen').map(item => item.id); assert.ok(qianwen.includes('channel-copy'));
  for (const product of CATALOG.products) for (const method of CATALOG.methods) if (method.productIds.includes(product.id)) assert.ok(methodsFor(CATALOG, product.id).includes(method), `${product.id} ${method.id}`);
});
