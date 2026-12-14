import test from 'node:test';
import assert from 'node:assert/strict';
import { PICKS } from '../content/picks.ts';
import { CATALOG } from '../content/catalog.ts';
import { checkPick, choicesFor, findPicks } from '../src/lib/picks.ts';
import { BOARDS } from '../content/boards.ts';
import { checkBoards, duels, isBar, leaders, ranked, type BarBoard } from '../src/lib/boards.ts';
import { TOOLS } from '../src/lib/tools.ts';
import { monthOf } from '../src/lib/evidence-label.ts';
import { imagePrompt, inkOn, SAMPLE_FEELING, seriesPrompt, vagueWords } from '../src/lib/feeling.ts';

test('每个场景结论的依据都对得上，接着做的方法也存在', () => {
  for (const pick of PICKS) {
    assert.deepEqual(checkPick(pick), []);
    for (const id of pick.next) assert.ok(CATALOG.methods.some(item => item.id === id), id);
  }
  assert.equal(new Set(PICKS.map(item => item.slug)).size, PICKS.length);
});
test('把一份测评写成两份，或引用不存在的依据，会被查出来', () => {
  const broken = structuredClone(PICKS[0]);
  broken.conditions[0].evidence = ['keynote']; broken.conditions[2].evidence = ['nobody']; broken.drills[0].options[0].right = true;
  const issues = checkPick(broken).join('\n');
  assert.match(issues, /写了两份测评，实际 1 份/); assert.match(issues, /不存在的依据 nobody/); assert.match(issues, /有且只有一个对的/);
});
const board = (slug: string, id: string) => BOARDS[slug].find(item => item.id === id) as BarBoard;
test('每张图都指得回依据，也对得上推荐；同一家的总分和原测评一致', () => {
  for (const pick of PICKS) assert.deepEqual(checkBoards(pick, BOARDS[pick.slug] ?? []), []);
  const four = ['layout', 'logic', 'data', 'edit'].map(id => board('deck', id));
  assert.deepEqual(four.map(leaders), [['Kimi'], ['Kimi', '百度文库'], ['百度文库'], ['WPS AI']]);
  const total = (name: string) => four.reduce((sum, item) => sum + item.rows.find(row => row.name === name)!.value, 0);
  assert.deepEqual(['Kimi', '豆包', '千问', 'WPS AI', '百度文库'].map(total), [16.5, 15, 14.5, 15, 15]);
});
test('图里出现的名字都登记过颜色；推荐的工具也是', () => {
  const loose = new Set(['第八名']);
  for (const item of Object.values(BOARDS).flat()) for (const name of isBar(item) ? item.jobs ? [] : item.rows.map(row => row.name) : item.cols) assert.ok(TOOLS[name] || loose.has(name), name);
  for (const pick of PICKS) for (const item of pick.conditions) if (item.pick && item.pick !== '手上的聊天 AI') assert.ok(TOOLS[item.pick], item.pick);
});
test('越小越好的图，最矮的排第一；两两对比认得出谁更好', () => {
  assert.equal(ranked(board('research', 'missed'))[0].name, 'ChatGPT'); assert.deepEqual(leaders(board('research', 'errors')), ['千问']);
  const list = duels(PICKS, BOARDS, 'chatgpt', 'qianwen'), one = list.find(item => item.board.id === 'missed')!, two = list.find(item => item.board.id === 'admit')!;
  assert.equal(one.better, 'a'); assert.equal(two.better, 'b'); assert.equal(duels(PICKS, BOARDS, 'doubao', 'kimi').find(item => item.board.id === 'data')!.better, null);
  assert.equal(duels(PICKS, BOARDS, 'kimi', 'qianwen').find(item => item.board.id === 'model')!.better, null); assert.deepEqual(leaders(board('table', 'model')), ['ChatGPT', 'Claude', 'Gemini']);
  const links = duels(PICKS, BOARDS, 'claude', 'chatgpt').find(item => item.board.id === 'links')!; assert.deepEqual([links.a.name, links.b.name], ['Claude 联网', 'ChatGPT 联网']);
  assert.deepEqual(duels(PICKS, BOARDS, 'yuanbao', 'kimi'), []);
});
test('图坏了会被查出来：依据不存在、分数越界、图里没有推荐的那个', () => {
  const broken = structuredClone(BOARDS.deck); broken[0].evidence = 'nobody'; (broken[1] as BarBoard).rows[0].value = 9; (broken[4] as BarBoard).rows = (broken[4] as BarBoard).rows.filter(row => row.name !== 'WPS AI');
  const issues = checkBoards(PICKS[0], broken).join('\n');
  assert.match(issues, /不存在的依据 nobody/); assert.match(issues, /分数越界/); assert.match(issues, /没有推荐的 WPS AI/);
});
test('搜得到场景结论，不相干的词搜不到', () => {
  assert.deepEqual(findPicks(PICKS, 'PPT').map(item => item.slug), ['deck']);
  assert.deepEqual(findPicks(PICKS, '做个汇报').map(item => item.slug), ['deck']);
  assert.deepEqual(findPicks(PICKS, '小红书 风格').map(item => item.slug), ['copy', 'feeling']);
  for (const [query, slug] of [['Excel 公式', 'table'], ['写文案', 'copy'], ['查资料', 'research']]) assert.deepEqual(findPicks(PICKS, query).map(item => item.slug), [slug], query);
  assert.deepEqual(findPicks(PICKS, '会议 负责人'), []); assert.deepEqual(findPicks(PICKS, '  '), []);
});
test('感觉卡：提示词带上全部设定，形容词会被指出来，字始终读得清', () => {
  const image = imagePrompt(SAMPLE_FEELING), series = seriesPrompt(SAMPLE_FEELING);
  for (const part of [SAMPLE_FEELING.moment, '半杯凉掉的豆浆', '隔着窗往里看', ...SAMPLE_FEELING.colors, SAMPLE_FEELING.avoid]) assert.ok(image.includes(part), part);
  for (const part of ['末班公交的最后一排', '楼顶晾床单的绳子', '要 3 张', ...SAMPLE_FEELING.colors]) assert.ok(series.includes(part), part);
  assert.deepEqual(vagueWords(SAMPLE_FEELING), []); assert.deepEqual(vagueWords({ ...SAMPLE_FEELING, moment: '治愈的夜晚，很有氛围' }), ['治愈', '氛围']);
  assert.equal(inkOn('#1c2b4a'), '#fffdf9'); assert.equal(inkOn('#f3e3d3'), '#14171c');
});
test('写文案的星级图：换个地方发，第一名就换人', () => {
  assert.deepEqual(['social', 'zhihu', 'weekly', 'minutes'].map(id => leaders(board('copy', id))), [['豆包'], ['DeepSeek'], ['千问'], ['千问', 'Kimi']]);
});
test('场景里推荐的国产工具，工具页都查得到什么时候选它', () => {
  for (const id of ['doubao', 'deepseek', 'qianwen', 'workbuddy', 'kimi', 'chatgpt', 'claude']) {
    assert.ok(CATALOG.products.some(item => item.id === id), id); assert.ok(choicesFor(PICKS, id).length > 0, id);
  }
  assert.deepEqual(choicesFor(PICKS, 'yuanbao'), []);
});
test('往年的测评要带上年份，今年的只写月份', () => {
  assert.equal(monthOf('2025-09-12', 2026), '2025 年 9 月'); assert.equal(monthOf('2026-09-12', 2026), '9 月'); assert.equal(monthOf(null, 2026), '没写日期');
});
