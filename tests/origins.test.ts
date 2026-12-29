import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENA } from '../content/arena.data.ts';
import { MODELS_META } from '../content/models.data.ts';
import { OSS_FETCHED } from '../content/oss.data.ts';
import { anySheet, boardFile, EVERY } from '../src/lib/all-boards.ts';
import { front, nameIn } from '../src/lib/arena.ts';
import { ALL_TESTS, TESTS } from '../src/lib/arena-tests.ts';
import { choose } from '../src/lib/choose.ts';
import { dateText, monthOf, YEAR } from '../src/lib/dates.ts';
import { fileOf } from '../src/lib/exports.ts';
import { profile, profileLine } from '../src/lib/history.ts';
import { fromOrg, MAKERS } from '../src/lib/makers.ts';
import { steadyOf } from '../src/lib/steady.ts';
import { split } from '../src/lib/things.ts';
import { sidesFrom } from '../src/lib/versus.ts';
import { fromOf } from '../src/lib/tools.ts';

const unsure = Object.keys(MAKERS).filter(org => MAKERS[org].unsure);
test('每家的方块颜色和“国内直接能用”那一栏说的是一回事，没核到的不上色', () => {
  assert.ok(unsure.length > 0);
  for (const maker of Object.values(MAKERS)) for (const name of [maker.name, maker.image, maker.video]) if (name) assert.equal(fromOf(name) ?? 'unsure', fromOrg(maker), name);
  for (const org of unsure) assert.equal(MAKERS[org].home, false, org);
});
test('没核到能不能直接用的，照样有名次，但不当成国内推荐，也不算国外', () => {
  const seen = new Set<string>();
  for (const { id } of ALL_TESTS) {
    const sheet = anySheet(id)!, names = sheet.entries.filter(row => row.unsure).map(row => row.product); names.forEach(name => seen.add(name));
    const sides = split(sheet), steady = steadyOf(sheet), orgs = [...steady?.home.rows ?? [], ...steady?.away.rows ?? []].map(row => row.org);
    if (sides) for (const name of [sides.home.product, sides.away.product, ...sides.home.ties, ...sides.away.ties]) assert.ok(!names.includes(name), `${id} ${name}`);
    for (const org of unsure) assert.ok(!orgs.includes(org), `${id} ${org}`);
  }
  assert.ok(seen.size > 0);
  for (const { id } of TESTS) for (const home of [true, false]) assert.ok(front(id, home).every(row => !row.unsure), id);
  const needs = { tasks: ['video'], star: null, way: 'app' as const, home: true, free: false, sell: false, cap: 0 } as unknown as Parameters<typeof choose>[0], answer = choose(needs, { video: boardFile('video')! }, {}, []);
  assert.ok(answer.ranked.every(item => MAKERS[item.org].home)); assert.ok(answer.ranked.length > 0);
  const rows = fileOf('blind-tests.csv')!.make().split('\r\n').filter(line => line.includes('SkyReels')); assert.ok(rows.length > 0); for (const row of rows) assert.ok(row.includes(',昆仑万维,,'), row);
});
test('数据那一年的日期不写年份，别的年份写全；跨年取数以后要记得改', () => {
  for (const day of [ARENA.fetchedAt, MODELS_META.fetchedAt, OSS_FETCHED]) assert.equal(day.slice(0, 4), YEAR);
  assert.equal(dateText('2026-12-28'), '12 月 28 日'); assert.equal(dateText('2025-12-30'), '2025 年 12 月 30 日');
  assert.equal(monthOf('2025-09-12'), '2025 年 9 月'); assert.equal(monthOf('2026-09-12'), '9 月'); assert.equal(monthOf(null), '没写日期');
});

test('榜上有名字的公司，都有自己的一页，也都能摆一起比', () => {
  const orgs = [...new Set(EVERY.flatMap(sheet => sheet.entries.map(item => item.org)))], sides = sidesFrom([]); assert.equal(EVERY.length, 35);
  for (const org of orgs) {
    const results = profile(org); assert.ok(results.length, `${org} 在榜上，点进去是“找不到”`); assert.ok(profileLine(results).includes(`${results.length} 项`));
    assert.ok(sides.some(side => side.org === org && side.tests > 0), `${org} 在“摆一起比”里挑不到`);
  }
  for (const org of Object.keys(MAKERS)) assert.ok(orgs.includes(org), `${org} 登记了，可哪个榜上都没有`);
});

test('勾上一家再换榜，换到哪个都叫得出它的名字', () => {
  for (const org of Object.keys(MAKERS)) for (const sheet of EVERY) assert.ok(nameIn(sheet, org), `${org} 换到 ${sheet.test.id}`);
});
