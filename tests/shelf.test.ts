import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../content/catalog.ts';
import { PICKS } from '../content/picks.ts';
import { freshModels } from '../src/lib/fresh.ts';
import { META } from '../src/lib/models.ts';
import { quickest, starters } from '../src/lib/starters.ts';
import { meets, NEEDS, pickTools, sayWish } from '../src/lib/tool-line.ts';
import { GROUPS, shelfOf } from '../src/lib/tool-shelf.ts';

test('工具架子：一款不少，没核到的不算符合，条件越多剩得越少', () => {
  const items = shelfOf(CATALOG), none = { needs: [], thing: null, q: '' };
  assert.equal(items.length, CATALOG.products.length); assert.deepEqual(pickTools(items, none), items);
  for (const item of items) { assert.ok(GROUPS.some(group => group.id === item.group), item.name); if (item.free === null) assert.equal(meets(item, 'free'), false, item.name); if (item.sell === 'unknown') assert.equal(meets(item, 'sell'), false, item.name); assert.equal(item.uses.filter(use => !use.more).length, new Set(item.uses.map(use => use.slug)).size, item.name); }
  for (const item of items) assert.equal(item.price !== '', item.free !== true, item.name); assert.match(items.find(item => item.id === 'midjourney')!.price, /美元/);
  // 国内的在前；同样是国内的，被选中的事多的在前。
  for (const [index, item] of items.slice(1).entries()) { const last = items[index]; assert.ok(Number(last.home) > Number(item.home) || last.home === item.home && last.uses.length >= item.uses.length, `${last.name} → ${item.name}`); }
  let left = items.length; const needs: (typeof NEEDS)[number][0][] = [];
  for (const [need] of NEEDS) { needs.push(need); const now = pickTools(items, { ...none, needs: [...needs] }); assert.ok(now.length <= left && now.every(item => needs.every(one => meets(item, one)))); left = now.length; }
  assert.ok(left > 0);
  for (const pick of PICKS) for (const item of pickTools(items, { ...none, thing: pick.slug })) assert.ok(item.uses.some(use => use.slug === pick.slug) || item.beside === pick.slug);
  assert.equal(pickTools(items, { ...none, q: '通义' })[0].id, 'qianwen'); assert.ok(pickTools(items, { ...none, q: '做视频' }).some(item => item.id === 'kling')); assert.deepEqual(pickTools(items, { ...none, q: 'zzqq' }), []);
});
test('工具库的标题就是条件说成的一句话，数和下面列的对得上', () => {
  const items = shelfOf(CATALOG), things = PICKS.map(item => ({ slug: item.slug, short: item.short })), say = (wish: Parameters<typeof pickTools>[1]) => sayWish(wish, pickTools(items, wish).length, things);
  assert.equal(say({ needs: [], thing: null, q: '' }), `${items.length} 款工具，先挑能用的`);
  const wish = { needs: ['home', 'free'] as ('home' | 'free')[], thing: 'deck', q: '' }; assert.equal(say(wish), `能做 PPT、国内直接能用、有免费版的，有 ${pickTools(items, wish).length} 款`);
  assert.equal(say({ needs: ['sell'], thing: null, q: ' zzqq ' }), '和“zzqq”有关、能商用的，一款都没有');
});
test('这个月新出的：日期在一个月里，赢没赢按误差算，不按差几分算', () => {
  const list = freshModels(); assert.ok(list.length > 0);
  for (const { model, past, exam, cost, say } of list) {
    const age = (Date.parse(META.fetchedAt) - Date.parse(model.released)) / 864e5; assert.ok(age >= 0 && age <= 32, model.name); assert.ok(say && !/undefined|NaN/.test(say), model.name);
    if (past) assert.ok(past.released < model.released && past.org === model.org, model.name); else { assert.equal(exam, 'none'); assert.equal(cost, 'none'); }
    if (exam === 'up') assert.ok(model.eci![1] > past!.eci![2]); if (exam === 'same') { assert.ok(model.eci![1] <= past!.eci![2] && model.eci![2] >= past!.eci![1]); assert.match(say, /误差|一样/); }
    if (cost === 'same') assert.match(say, /没变/);
  }
});
test('记录是空的时候，摊开的事和站里的一样多，每件都有步数', () => {
  const list = starters(); assert.equal(list.length, PICKS.length); assert.equal(new Set(list.map(item => item.slug)).size, PICKS.length); assert.ok(list.every(item => item.steps > 2));
  const quick = quickest(CATALOG); assert.equal(quick.length, 5); assert.ok(quick.every((item, index) => !index || quick[index - 1].minutes <= item.minutes));
});
