import test from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY } from '../content/arena.history.ts';
import { PICKS } from '../content/picks.ts';
import { EVERY } from '../src/lib/all-boards.ts';
import { keyOf, place, SHEETS, standing, type Entry, type Sheet } from '../src/lib/arena.ts';
import { verdicts } from '../src/lib/cross-check.ts';
import { changes, compareIssues, gapLine, gaps, issuesOf, monthAgo, profile, profileLine, rivalsOf, share, worth } from '../src/lib/history.ts';
import { MAKERS, makersIn } from '../src/lib/makers.ts';

const entry = (org: string, score: number, error = 5, home = false): Entry => ({ model: `${org}-${score}`, org, product: org, company: org, home, score, low: score - error, high: score + error, votes: 1 });
const CLEAN = /undefined|NaN|null|[A-Za-z][一-鿿]|[一-鿿][A-Za-z]/;

test('往期数据没坏：每月一期、按日期排、都早于当期、分数在误差里', () => {
  for (const sheet of SHEETS) {
    const list = HISTORY[sheet.test.id];
    assert.ok(list, sheet.test.id); assert.equal(new Set(list.map(item => item.date.slice(0, 7))).size, list.length, sheet.test.id);
    list.forEach((item, index) => { assert.match(item.date, /^20\d\d-\d\d-\d\d$/); assert.ok(item.date < sheet.date); if (index) assert.ok(list[index - 1].date < item.date); assert.equal(new Set(item.rows.map(row => row[1])).size, item.rows.length); for (const [model, org, score, low, high] of item.rows) { assert.ok(MAKERS[org], org); assert.ok(low <= score && score <= high, `${item.date} ${model}`); } });
    assert.equal(issuesOf(sheet).at(-1)!.date, sheet.date); assert.equal(issuesOf(sheet).length, list.length + 1);
    const before = monthAgo(sheet); if (before) assert.ok((Date.parse(sheet.date) - Date.parse(before.date)) / 86_400_000 >= 20);
  }
});
test('盲选次数只和同一期里最强的别家比，领先就过 50', () => {
  const rows = place([entry('a', 1560), entry('b', 1500), entry('c', 1400)]);
  assert.equal(share('a', rows), 59); assert.equal(share('b', rows), 41); assert.equal(share('z', rows), null); assert.equal(share('a', place([entry('a', 1500)])), null);
});
test('变化只报真的：误差碰到一起的起落不算，一家只说一次', () => {
  const before = place([entry('a', 1600), entry('b', 1550), entry('c', 1500), entry('d', 1450)]);
  assert.deepEqual(compareIssues(before, place([entry('a', 1900), entry('b', 1850), entry('c', 1800), entry('d', 1750)])), []);
  assert.deepEqual(compareIssues(place([entry('a', 1504), entry('b', 1500)]), place([entry('b', 1504), entry('a', 1500)])), []);
  const took = compareIssues(before, place([entry('c', 1700), entry('a', 1600), entry('b', 1550), entry('d', 1450)]));
  assert.deepEqual(took.map(item => [item.kind, item.org]), [['first', 'c'], ['down', 'a'], ['down', 'b']]); assert.equal(took[0].text, '成了第一，原来是 a'); assert.equal(took[1].text, '从第 1 落到第 2');
  const tied = compareIssues(before, place([entry('a', 1600), entry('b', 1595), entry('c', 1500), entry('d', 1450), entry('e', 1300)]));
  assert.deepEqual(tied.map(item => [item.kind, item.org]), [['first', 'b'], ['new', 'e']]); assert.match(tied[0].text, /^追进第一梯队，和 a 分不出高下$/); assert.equal(tied[1].text, '第一次上榜，排第 5');
  assert.deepEqual(compareIssues([], before), []);
});
test('新来一家不算别人往下掉；真掉的照样报', () => {
  const before = place([entry('a', 1600), entry('b', 1550), entry('c', 1500)]);
  assert.deepEqual(compareIssues(before, place([entry('a', 1600), entry('n', 1580), entry('b', 1550), entry('c', 1500)])).map(item => [item.kind, item.org]), [['new', 'n']]);
  assert.deepEqual(compareIssues(before, place([entry('a', 1600), entry('n', 1580), entry('c', 1550), entry('b', 1500)])).map(item => [item.kind, item.org, item.text]), [['new', 'n', '第一次上榜，排第 2'], ['down', 'b', '从第 2 落到第 4']]);
});
test('国内换榜首单独说', () => {
  const moves = compareIssues(place([entry('a', 1700), entry('x', 1600, 5, true), entry('y', 1500, 5, true)]), place([entry('a', 1700), entry('y', 1650, 5, true), entry('x', 1600, 5, true)]));
  assert.deepEqual([moves[0].kind, moves[0].org, moves[0].text], ['home', 'y', '成了国内第一，原来是 x']);
});
test('搜名字、型号、公司都找得到那家；不相干的词不误认', () => {
  for (const [query, org] of [['可灵', 'kling'], ['kling', 'kling'], ['即梦', 'bytedance'], ['海螺', 'minimax'], ['GLM-5.4', 'zai'], ['智谱', 'zai'], ['快手', 'kling'], ['Grok', 'xai'], ['用可灵做视频', 'kling'], ['通义万相', 'alibaba']]) assert.ok(makersIn(query).includes(org), query);
  for (const query of ['', '可', '小米手机文案', 'want to write', 'step by step', '会议纪要', 'flux-capacitors (']) assert.ok(!makersIn(query).some(org => ['xiaomi', 'alibaba', 'kling', 'stepfun'].includes(org)), query);
});
test('真实数据算出来的话读得通', () => {
  const wall = gaps(); assert.equal(wall.length, SHEETS.filter(item => item.test.how === 'vote').length);
  for (const item of wall) { assert.ok(item.points.every(point => point.value > 0 && point.value < 100)); assert.equal(item.points.at(-1)!.value, item.last); }
  assert.doesNotMatch(gapLine(wall), CLEAN); assert.match(gapLine(wall), /^\d+ 项里，/);
  for (const change of changes()) for (const move of change.moves) { assert.doesNotMatch(move.text, CLEAN, move.text); assert.ok(move.model); }
  for (const org of Object.keys(MAKERS)) {
    const results = profile(org); if (!results.length) continue;
    assert.doesNotMatch(profileLine(results), CLEAN, org); for (const result of results) assert.ok(profileLine(results).split(result.sheet.test.label).length <= 2, `${org} 同一项说了两遍`); for (const result of results) if (!result.row.home) assert.equal(result.home, null);
    const price = worth(results); if (price) { assert.ok(price.rank >= 1 && price.rank <= price.of); for (const item of price.cheaper) { assert.ok(item.cost < price.cost); assert.ok(item.row.high >= price.row.low, `${org} ${item.row.org}`); } }
  }
});
test('推荐站不站得住：现在和一个月前都算，三种加起来一条不少', () => {
  const list = verdicts(PICKS), picked = PICKS.flatMap(pick => pick.conditions).filter(item => item.pick && item.pick !== '手上的聊天 AI');
  assert.equal(list.length, picked.length);
  for (const item of list) { if (item.now === 'behind') assert.match(item.check.say!, /底子更好的是/); if (item.now === 'holds') assert.equal(item.check.say, null); }
});
test('建议摆一起比的，至少有一项盲测两家都上了', () => {
  assert.equal(rivalsOf('kling').length, 2); assert.ok(!rivalsOf('kling').some(item => item.name === '豆包'), '做视频比的是即梦，不是豆包');
  const tests = (sheets: Sheet[], org: string, only?: string) => profile(org, only, sheets).map(item => item.sheet.test.id);
  const all = [...Object.keys(MAKERS).map(org => ({ org, only: undefined as string | undefined })), { org: 'bytedance', only: '即梦' }, { org: 'minimax', only: '海螺' }];
  for (const { org, only } of all) for (const rival of rivalsOf(org, only)) {
    const other = standing(keyOf(rival.org, rival.name)) ?? { org: rival.org }, sheets = tests(SHEETS, org, only).length ? SHEETS : EVERY, mine = tests(sheets, org, only); // 常用的都没上，才去全部三十五项里找
    assert.ok(tests(sheets, other.org, other.only).some(id => mine.includes(id)), `${only ?? org} 和 ${rival.name}`);
  }
});
