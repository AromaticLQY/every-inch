import test from 'node:test';
import assert from 'node:assert/strict';
import { PICKS, PICK_GROUPS } from '../content/picks.ts';
import { checkBlind } from '../src/lib/blind.ts';
import { CATALOG } from '../content/catalog.ts';
import { checkPick, choicesFor, findPicks } from '../src/lib/picks.ts';
import { BOARDS } from '../content/boards.ts';
import { checkBoards, isBar, leaders, ranked, type BarBoard } from '../src/lib/boards.ts';
import { productOf, TOOLS } from '../src/lib/tools.ts';
import { monthOf } from '../src/lib/evidence-label.ts';
import { leadOf, sortByRights, usageOf } from '../src/lib/rights.ts';
import { toScene } from '../src/lib/scenes.ts';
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
test('靠盲测撑着的推荐，现在还在第一梯队；数据一更新、站不住了，这里就会红', () => {
  for (const pick of PICKS) assert.deepEqual(checkBlind(pick), []);
  assert.ok(PICKS.flatMap(pick => pick.conditions).filter(item => item.strength === 'blind').length >= 15);
  const broken = structuredClone(PICKS.find(item => item.slug === 'code')!); broken.conditions[0].pick = '元宝'; broken.conditions[1].blind = undefined;
  assert.match(checkBlind(broken).join('\n'), /掉出第一梯队[^]*没写哪一项/);
});
test('分成四堆，一件不漏、不重复；盲测的图里有推荐的那款', () => {
  assert.deepEqual(PICK_GROUPS.flatMap(group => group.slugs).sort(), PICKS.map(item => item.slug).sort());
  for (const pick of PICKS) { const scene = toScene(pick, CATALOG.products); assert.deepEqual(checkBoards({ ...pick, conditions: scene.conditions, evidence: scene.evidence as never }, scene.boards), []); }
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
test('越小越好的图，最矮的排第一；差距没超过误差就算并列', () => {
  assert.equal(ranked(board('research', 'missed'))[0].name, 'ChatGPT'); assert.deepEqual(leaders(board('research', 'errors')), ['千问']);
  assert.deepEqual(leaders(board('table', 'model')), ['ChatGPT', 'Claude', 'Gemini']);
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
  assert.deepEqual(findPicks(PICKS, '会议 负责人').map(item => item.slug), ['meeting']); for (const [query, slug] of [['做个网页', 'code'], ['商品图', 'poster'], ['口播视频', 'video'], ['租房合同', 'contract'], ['改简历', 'resume'], ['孩子作业', 'homework'], ['翻译', 'translate']]) assert.deepEqual(findPicks(PICKS, query).map(item => item.slug), [slug], query);
  assert.deepEqual(findPicks(PICKS, '量子纠缠'), []); assert.deepEqual(findPicks(PICKS, '  '), []);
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
test('场景里点名推荐的工具，工具库里都查得到价钱', () => {
  for (const pick of PICKS) for (const item of pick.conditions) if (item.pick && item.pick !== '手上的聊天 AI') {
    const product = CATALOG.products.find(entry => entry.id === productOf(item.pick!)); assert.ok(product, item.pick); assert.ok(product.pricingCheckedAt, `${item.pick} 的价钱没核`);
  }
  for (const [name, look] of Object.entries(TOOLS)) if (look.product) assert.ok(CATALOG.products.some(item => item.id === look.product), name);
});
test('每个工具的价钱都核过、有出处；写了能不能商用，就得附上协议', () => {
  for (const item of CATALOG.products) {
    assert.match(item.pricingCheckedAt ?? '', /^\d{4}-\d{2}-\d{2}$/, item.id); assert.ok(CATALOG.sources.some(source => source.id === item.pricingSourceId), item.id);
    // 每个工具都要说清能不能商用；说了结论就得有协议出处，没读到的只能写没读到。
    assert.ok(item.commercial && item.rights, item.id);
    if (item.commercial !== 'unread') assert.ok(item.policySourceIds?.length, item.id); else assert.match(item.rights!, /没读到/, item.id);
  }
});
test('往年的测评要带上年份，今年的只写月份', () => {
  assert.equal(monthOf('2025-09-12', '2026'), '2025 年 9 月'); assert.equal(monthOf('2026-09-12', '2026'), '9 月'); assert.equal(monthOf(null, '2026'), '没写日期');
});
test('场景里推荐谁，就说清拿去商用会怎样；接活前的清单一个不漏、不重复', () => {
  assert.equal(usageOf('豆包', CATALOG.products)?.commercial, 'no');
  assert.equal(usageOf('Gamma', CATALOG.products)?.commercial, 'unread');
  assert.equal(usageOf(null, CATALOG.products), null); assert.equal(usageOf('扣子', CATALOG.products), null);
  for (const pick of PICKS) {
    const scene = toScene(pick, CATALOG.products), listed = sortByRights(pick.conditions.map(item => item.pick), CATALOG.products).flatMap(group => group.items.map(item => item.href));
    const wanted = new Set(pick.conditions.flatMap(item => { const id = item.pick && productOf(item.pick), product = CATALOG.products.find(entry => entry.id === id); return product ? [`/tools/${product.slug}#facts-title`] : []; }));
    assert.deepEqual(new Set(listed), wanted); assert.equal(listed.length, wanted.size, pick.slug);
    for (const item of pick.conditions) { const usage = scene.checks[item.id].usage; if (usage) assert.equal(usage.label, leadOf(usage.commercial)); else assert.ok(!item.pick || !wanted.has(`/tools/${productOf(item.pick)}#facts-title`), item.label); }
  }
});
