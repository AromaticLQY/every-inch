import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENA } from '../content/arena.data.ts';
import { KITS } from '../content/kits.ts';
import { PICKS } from '../content/picks.ts';
import { monthly, WAYS } from '../content/ways.ts';
import { CATALOG } from '../content/catalog.ts';
import { bargains, bestOfEach, better, chance, homeLine, jobCost, joinNames, money, keyOf, ORG_BY_NAME, ORG_OF, PART_OF, place, placeText, scale, SHEETS, sheetOf, steal, verdict, type Entry } from '../src/lib/arena.ts';
import { TESTS } from '../src/lib/arena-tests.ts';
import { crossCheck } from '../src/lib/cross-check.ts';
import { MAKERS } from '../src/lib/makers.ts';
import { strengthText } from '../src/lib/picks.ts';
import { TOOLS } from '../src/lib/tools.ts';
import { chosenSides, examStrips, priceStrip, rounds, sidesFrom, voteStrips } from '../src/lib/versus.ts';
import { apart, hang, headline, tally } from '../src/lib/strip.ts';

const entry = (org: string, score: number, error: number, home = false): Entry => ({ model: `${org}-${score}`, org, product: org, company: org, home, score, low: score - error, high: score + error, votes: 1000 });

test('榜单数据没坏：分数在误差里、从高到低、日期不超过取数那天', () => {
  assert.equal(SHEETS.length, TESTS.length);
  for (const sheet of SHEETS) {
    assert.match(sheet.date, /^2026-\d\d-\d\d$/); assert.ok(sheet.date <= ARENA.fetchedAt, sheet.test.id); assert.ok(sheet.total >= sheet.entries.length);
    sheet.entries.forEach((row, index) => { assert.ok(row.low <= row.score && row.score <= row.high, row.model); assert.ok(row.votes > 0); assert.ok(MAKERS[row.org]); if (index) assert.ok(sheet.entries[index - 1].score >= row.score, row.model); });
    assert.equal(new Set(sheet.entries.map(row => row.model)).size, sheet.entries.length, sheet.test.id);
    assert.ok(sheet.entries.some(row => row.home), `${sheet.test.id} 没有国产`);
    for (const row of sheet.entries) assert.ok(TOOLS[row.product], `${row.product} 没登记颜色`);
    for (const slug of sheet.test.scenes) assert.ok(PICKS.some(pick => pick.slug === slug), slug);
  }
  for (const price of Object.values(ARENA.prices)) assert.ok(price.input >= 0 && price.output > 0 && price.context > 1000);
});
test('误差碰到一起就不分高下，名次写成一段', () => {
  const rows = place([entry('a', 1500, 10), entry('b', 1485, 10), entry('c', 1450, 10), entry('d', 1300, 5)]);
  assert.deepEqual(rows.map(placeText), ['1–2', '1–2', '3', '4']); assert.deepEqual(rows.map(row => row.top), [true, true, false, false]);
  assert.equal(better(rows[0], rows[1]), null); assert.equal(better(rows[0], rows[2]), 'a'); assert.equal(better(rows[3], rows[2]), 'b');
});
test('每家只留最好的一款', () => {
  const rows = bestOfEach([entry('a', 1400, 5), entry('a', 1500, 5), entry('b', 1450, 5)]);
  assert.deepEqual(rows.map(row => row.score), [1500, 1450]);
});
test('分差换成一百次里选中几次', () => {
  assert.equal(chance(1500, 1500), 50); assert.equal(chance(1560, 1500), 59); assert.equal(chance(1500, 1560), 41); assert.equal(chance(400, 0), 91);
});
test('划算线：同样的钱没有更好的，同样的分没有更便宜的', () => {
  const points = [{ score: 10, cost: 1 }, { score: 9, cost: 2 }, { score: 15, cost: 3 }, { score: 15, cost: 4 }];
  assert.deepEqual(bargains(points).map(item => item.cost), [1, 3]);
  // 差得太多、便宜得不够、第一名没有报价，都不能说“只低一点又便宜得多”
  const near = { score: 1450, cost: 2 }, far = { score: 1300, cost: .1 }, lead = { score: 1500, cost: 12 };
  assert.deepEqual(steal([lead, near, far], lead), { ...near, less: 50, times: 6 });
  assert.equal(steal([lead, far], lead), null);
  assert.equal(steal([lead, { score: 1490, cost: 5 }], lead), null);
  assert.equal(steal([near, far], { score: 1500, cost: null }), null);
  assert.equal(jobCost({ input: 3, output: 15 }), 4.5); assert.deepEqual([0.2, 4.5, 6, 12.4].map(money), ['$0.20', '$4.5', '$6', '$12']);
});
test('刻度取整，所有误差线都落在里面', () => {
  for (const sheet of SHEETS) { const { min, max, ticks } = scale(sheet.entries); assert.ok(sheet.entries.every(row => row.low >= min && row.high <= max)); assert.ok(ticks.length >= 3 && ticks.length <= 8, `${sheet.test.id} ${ticks}`); assert.equal(ticks.at(-1), max); }
});
test('结论读得通，中英文之间有空格；不是投票的不说盲选', () => {
  assert.equal(joinNames(['Kimi', '千问', 'Claude']), 'Kimi、千问和 Claude'); assert.equal(joinNames(['Gemini', 'Claude']), 'Gemini 和 Claude'); assert.equal(joinNames(['千问', '豆包']), '千问和豆包');
  assert.equal(verdict(place([entry('Kimi', 1500, 5), entry('豆包', 1400, 5)])), 'Kimi 领先');
  for (const sheet of SHEETS) { const line = homeLine(sheet); if (line && sheet.test.how === 'usage') assert.doesNotMatch(line, /盲选/); if (line) assert.doesNotMatch(line, /undefined|NaN|null|[A-Za-z][一-鿿]|[一-鿿][A-Za-z]/, line); }
});
test('场景推荐会拿去和盲测对：站得住、对不上、没法对，三种都说清楚', () => {
  assert.equal(crossCheck('copy', '千问')!.say, null); assert.match(crossCheck('copy', '豆包')!.say!, /底子更好的是/);
  assert.deepEqual(crossCheck('deck', 'Gamma')!.lines, []); assert.match(crossCheck('deck', 'Gamma')!.say!, /没法对照/); assert.equal(crossCheck('copy', null), null);
  for (const org of [...Object.values(ORG_OF), ...Object.values(ORG_BY_NAME)]) assert.ok(MAKERS[org], org);
  for (const pick of PICKS) for (const item of pick.conditions) { const check = crossCheck(pick.slug, item.pick); if (check) assert.ok(check.lines.length || check.say, item.label); }
});
test('一份个人打的分，不能写得像正经测评', () => {
  const copy = PICKS.find(pick => pick.slug === 'copy')!, research = PICKS.find(pick => pick.slug === 'research')!;
  assert.match(strengthText(copy.conditions.find(item => item.id === 'social')!, copy.evidence), /个人测评，仅供参考/);
  assert.equal(strengthText(research.conditions.find(item => item.id === 'fake')!, research.evidence), '有一份公开测评');
});
test('摆一起比：认得新旧两种地址，重复和认不出的丢掉，最多四款', () => {
  const all = sidesFrom(CATALOG.products), keys = (query: Record<string, string>) => chosenSides(all, query).map(item => item.key);
  assert.deepEqual(keys({ t: 'kimi,qianwen,doubao' }), ['kimi', 'qianwen', 'doubao']); assert.deepEqual(keys({ a: 'kimi', b: 'qianwen' }), ['kimi', 'qianwen']);
  assert.deepEqual(keys({ t: 'moonshot,kimi,alibaba,nobody' }), ['kimi', 'qianwen']); assert.equal(keys({ t: 'kimi,qianwen,doubao,chatgpt,claude' }).length, 4);
  assert.ok(keys({}).length >= 2); assert.equal(keys({ t: 'kimi' }).length, 2); assert.equal(new Set(all.map(item => item.key)).size, all.length);
});
test('即梦和海螺自己有页，成绩只算用这个名字上榜的那几项', () => {
  for (const id of [...Object.keys(ORG_OF), ...Object.keys(PART_OF)]) assert.ok(CATALOG.products.some(item => item.id === id), id);
  assert.equal(keyOf('bytedance', '即梦'), 'jimeng'); assert.equal(keyOf('bytedance', '豆包'), 'doubao'); assert.equal(keyOf('minimax', '海螺'), 'hailuo'); assert.equal(keyOf('kling'), 'kling');
  const all = sidesFrom(CATALOG.products), [jimeng, hailuo] = ['jimeng', 'hailuo'].map(key => all.find(item => item.key === key)!);
  for (const side of [jimeng, hailuo]) { const list = rounds([side, all.find(item => item.key === 'kling')!]).filter(item => item.cells[0].row); assert.equal(list.length, side.tests); assert.ok(list.length > 0, side.key); for (const item of list) { assert.notEqual(item.sheet.test.medium, 'text'); assert.equal(item.cells[0].row!.product, side.name); } }
  const doubao = all.find(item => item.key === 'doubao')!;
  assert.ok(rounds([doubao, jimeng]).every(item => item.cells.filter(cell => cell.row).length === 1), '豆包和即梦不能拿同一条成绩当并列');
  for (const key of ['gamma', 'midjourney', 'notion']) assert.equal(all.find(item => item.key === key)!.home, false, key);
});
test('摆一起比：每项至少一家最好，并列的不算单独赢', () => {
  const sides = chosenSides(sidesFrom(CATALOG.products), { t: 'kimi,qianwen,chatgpt' }), keys = sides.map(side => side.key), names = Object.fromEntries(sides.map(side => [side.key, side.name])), list = rounds(sides), strips = voteStrips(sides), sum = tally(keys, strips);
  for (const round of list) { const here = round.cells.filter(cell => cell.row).length, best = round.cells.filter(cell => cell.best).length; assert.equal(best > 0, here > 1, round.sheet.test.id); assert.equal(round.tie, best > 1); }
  assert.equal(sum.sides.reduce((total, item) => total + item.alone, 0) + list.filter(item => item.tie).length, sum.shared);
  const order = [...sum.sides].sort((a, b) => b.alone - a.alone || b.tied - a.tied); assert.match(headline(keys, names, strips, false), new RegExp(names[order[0].key]));
  // “只看分得出高下的”：一家最好、至少两家有成绩；并列的和独一家的都不算。
  for (const strip of strips) assert.equal(apart(strip), strip.marks.length > 1 && !list.find(item => item.sheet.test.id === strip.id)!.tie, strip.id);
  // 挑一件事，大字就只说那一件。
  for (const strip of strips.filter(item => item.marks.length > 1)) assert.equal(headline(keys, names, [strip], true), strip.say);
});
test('摆一起比：盲测、考试、价钱都挂得上同一种尺子，越靠右越好', () => {
  for (const t of ['kimi,qianwen,doubao', 'chatgpt,claude,gemini', 'jimeng,kling,hailuo', 'kimi,qianwen,doubao,deepseek']) {
    const sides = chosenSides(sidesFrom(CATALOG.products), { t }), price = priceStrip(sides), strips = [...voteStrips(sides), ...examStrips(sides), ...(price ? [price] : [])];
    assert.equal(new Set(strips.map(item => item.id)).size, strips.length);
    for (const strip of strips) {
      assert.equal(strip.marks.length + strip.missing.length, sides.length, strip.id); assert.ok(strip.say);
      for (const mark of strip.marks) { assert.ok(mark.from <= mark.at && mark.at <= mark.to && mark.from >= 0 && mark.to <= 100, `${strip.id} ${mark.name}`); assert.ok(mark.model && mark.value); }
      for (const at of strip.others) assert.ok(at >= 0 && at <= 100);
      if (strip.marks.length > 1) { const top = Math.max(...strip.marks.map(mark => mark.at)); assert.ok(strip.marks.find(mark => mark.at === top)!.best, strip.id); assert.ok(strip.marks.some(mark => mark.best)); }
      for (const full of [336, 640]) { const { lanes, halves, deep } = hang(strip.marks, full); assert.ok(deep <= strip.marks.length); strip.marks.forEach((a, i) => strip.marks.forEach((b, j) => { if (i < j && lanes[i] === lanes[j]) { const spot = (index: number) => Math.min(full - halves[index], Math.max(halves[index], strip.marks[index].at / 100 * full)); assert.ok(Math.abs(spot(i) - spot(j)) >= halves[i] + halves[j], `${strip.id} ${a.name} 压住 ${b.name}`); } })); }
    }
  }
});
test('做法卡：每个场景都有，角色对应的盲测都存在，国内都有人选', () => {
  for (const pick of PICKS) { const kit = KITS[pick.slug]; assert.ok(kit, pick.slug); for (const role of kit.roles) { assert.notEqual(Boolean(role.ability), Boolean(role.who), role.job); if (role.ability) assert.ok(sheetOf(role.ability)!.entries.some(row => row.home), role.job); } }
});
test('赚钱的路：能教的都有第一步，条款不许的只讲风险', () => {
  assert.equal(WAYS.length, 13); assert.equal(new Set(WAYS.map(item => item.id)).size, 13);
  for (const way of WAYS) {
    assert.ok(way.shown.length + way.also.length > 0, way.name); for (const item of way.shown) assert.ok(monthly(item) >= 1000 && monthly(item) <= 1_000_000, item.raw);
    if (way.kind === 'spread') { assert.ok(way.stop); assert.equal(way.first, null); assert.equal(way.people.length, 0); } else { assert.ok(way.first); assert.ok(way.people.length >= 2); assert.ok(way.ai.length); }
    for (const link of [...way.ai.map(item => item.href), way.first?.href].filter(item => item !== undefined)) { const id = link.match(/^\/\?test=(\w+)$/)?.[1], slug = link.match(/^\/picks\/(\w+)/)?.[1], method = link.match(/^\/methods\/([\w-]+)/)?.[1]; assert.ok(id ? sheetOf(id) : slug ? PICKS.some(pick => pick.slug === slug) : CATALOG.methods.some(item => item.slug === method), link); }
    for (const person of way.people) assert.match(person.handle, /^\w{3,20}$/);
  }
});
