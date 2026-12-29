import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, INDEX } from '../content/models.data.ts';
import { GLOSSARY, WORD_GROUPS } from '../content/glossary.ts';
import { CATALOG } from '../content/catalog.ts';
import { anySheet, boardFile, LINKS, partOf } from '../src/lib/all-boards.ts';
import { ALL_TESTS, TEST_GROUPS, testOf } from '../src/lib/arena-tests.ts';
import { because, choose, isFree, PRESETS, type Fact, type Needs, type Slim } from '../src/lib/choose.ts';
import { find, pairOf } from '../src/lib/find.ts';
import { findIndex } from '../src/lib/find-index.ts';
import { promptShelf } from '../src/lib/prompts.ts';
import { WAYS } from '../content/ways.ts';
import { MAKERS } from '../src/lib/makers.ts';
import { axisOf, edge, METRICS, placeOf, rank, show, valueOf, type Model } from '../src/lib/metrics.ts';
import { ALL, after, before, betterDeals, cheaperPeers, lags, META, records, rowOf, slugOfEntry, versions } from '../src/lib/models.ts';
import { bands, bargain, codeSets, codeSpread, families, gains, homeChase, knowing, notes, openChase, rungs, stepDown, twists } from '../src/lib/notes.ts';
import type { BoardFile } from '../src/lib/model-types.ts';
import { TOOLS } from '../src/lib/tools.ts';

const model = (slug: string, eci: number | null, cost: number | null, more: Partial<Model> = {}): Model => ({ slug, name: slug, org: 'openai', product: 'ChatGPT', home: false, open: false, thinks: true, reads: [], released: '2026-10-01', context: 1e6, cost, price: cost === null ? null : [cost, 0, 0], via: null, eci: eci === null ? null : [eci, eci - 2, eci + 2], facts: null, science: null, maths: null, code: null, look: null, madeUp: null, vote: null, ...more });

test('型号库数据没坏：不重名、分数在范围里、日期不超过取数那天', () => {
  assert.ok(MODELS.length > 100); assert.equal(new Set(MODELS.map(item => item.slug)).size, MODELS.length); assert.equal(new Set(MODELS.map(item => item.name)).size, MODELS.length);
  for (const item of MODELS) {
    assert.match(item.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, item.slug); assert.ok(MAKERS[item.org], `${item.name} 的公司没登记`); assert.ok(item.released >= META.since && item.released <= META.fetchedAt, `${item.name} ${item.released}`);
    if (item.eci) assert.ok(item.eci[1] <= item.eci[0] && item.eci[0] <= item.eci[2], item.name);
    for (const [score] of Object.values(item.exams ?? {})) assert.ok(score >= 0 && score <= 100, item.name);
    if (item.made_up) assert.ok(item.made_up[0] > 0 && item.made_up[0] < 100, item.name);
    if (item.price) assert.ok(item.price[0] >= 0 && item.price[1] > 0, item.name);
    for (const [id, vote] of Object.entries(item.tests ?? {})) { assert.ok(testOf(id), id); assert.ok(vote[1] <= vote[0] && vote[0] <= vote[2] && vote[5] >= 1 && vote[5] <= partOf(id)!.total, `${item.name} ${id}`); }
    // 只有一处能查到的不收。
    assert.ok([item.eci, item.exams, item.tests, item.made_up, item.price ?? item.context].filter(Boolean).length >= 2, item.name);
  }
  for (const item of ALL) assert.ok(TOOLS[item.product], `${item.product} 没登记颜色`);
  INDEX.forEach((row, index) => { assert.ok(MAKERS[row[1]], row[1]); if (index) assert.ok(INDEX[index - 1][2] <= row[2], '纪录要按日期排'); });
});
test('三十五项盲测：每项只在一个分组里，都取得到数', () => {
  const grouped = TEST_GROUPS.flatMap(group => group.ids); assert.deepEqual([...grouped].sort(), ALL_TESTS.map(item => item.id).sort());
  for (const { id } of ALL_TESTS) { const sheet = anySheet(id)!, file = boardFile(id)!; assert.ok(sheet.entries.length > 4, id); assert.equal(file.part.id, id); for (const slug of Object.keys(file.models)) assert.ok(rowOf(slug), slug); }
  assert.equal(boardFile('没有的榜'), null); assert.ok(Object.keys(LINKS).length > 60); for (const slug of Object.values(LINKS)) assert.ok(rowOf(slug), slug);
  assert.equal(slugOfEntry('GPT-6.3 Astra (Max)'), 'gpt-6-3-astra'); assert.equal(slugOfEntry('没有这一款'), undefined);
});
test('排队：好的在前，没成绩的垫底；越低越好的那几项反过来', () => {
  const list = [model('a', 150, 3), model('b', 160, 1), model('c', null, 2)];
  assert.deepEqual(rank(list, 'eci').map(item => item.slug), ['b', 'a', 'c']); assert.deepEqual(rank(list, 'eci', false).map(item => item.slug), ['a', 'b', 'c']); assert.deepEqual(rank(list, 'cost').map(item => item.slug), ['b', 'c', 'a']);
  assert.deepEqual(placeOf(list[0], 'eci', list), { place: 2, of: 2, from: 2, to: 2 }); assert.equal(placeOf(list[2], 'eci', list), null);
  assert.equal(show('cost', null), '—'); assert.equal(show('context', 1048576), '105 万'); assert.equal(show('madeUp', 7), '7%');
});
test('划算线上的，找不到又便宜又更好的', () => {
  for (const { id: x } of METRICS) for (const { id: y } of METRICS) { if (x === y) continue; const line = edge(ALL, x, y); assert.ok(line.length > 0, `${x} ${y}`); }
  for (const item of edge(ALL, 'cost', 'eci')) assert.ok(!ALL.some(other => other !== item && other.cost !== null && other.eci && other.cost <= item.cost! && other.eci[0] > item.eci![0]), item.name);
  for (const { id } of METRICS) { const axis = axisOf(ALL, id); assert.ok(axis.ticks.length > 1, id); for (const item of ALL) { const value = valueOf(item, id); if (value !== null) assert.ok(axis.at(value) >= 0 && axis.at(value) <= 1, `${id} ${item.name}`); } }
});
test('换一款的建议：更便宜的真的不贵，前后几代不会串线', () => {
  for (const item of ALL) {
    for (const other of betterDeals(item)) { assert.ok(other.cost! <= item.cost!); assert.ok(other.eci![1] > item.eci![2], `${other.name} 没有明显强过 ${item.name}`); }
    for (const other of cheaperPeers(item)) assert.ok(other.cost! * 2 <= item.cost!);
    const line = versions(item); assert.ok(line.includes(item)); assert.ok(line.every(other => other.org === item.org));
    const past = before(item), next = after(item); if (past) assert.ok(past.released < item.released); if (next) assert.ok(next.released > item.released);
  }
});
test('慢几个月：往回找快的那边哪天到过这个分', () => {
  const step = (name: string, date: string, score: number) => ({ name, org: 'x', date, score });
  const list = lags([step('慢一', '2026-07-01', 10), step('慢二', '2026-12-01', 99)], [step('快一', '2026-01-01', 10), step('快二', '2026-03-01', 20)]);
  assert.equal(list.length, 1); assert.equal(list[0].first.name, '快一'); assert.ok(Math.abs(list[0].months - 5.9) < .2);
  for (const steps of [records(true), records(false), records(null, true), records(null, false)]) steps.forEach((item, index) => { if (index) assert.ok(item.score > steps[index - 1].score && item.date > steps[index - 1].date); });
});

test('看懂 AI 的话都是现算的：没有空数，结论和数据对得上', () => {
  const list = notes(); assert.equal(new Set(list.map(item => item.id)).size, 11);
  for (const item of list) { assert.doesNotMatch(`${item.answer}${item.figure}`, /undefined|NaN|null|Infinity/, item.id); assert.ok(item.answer.length > 20 && item.answer.length < 160, item.id); }
  const deal = bargain(); assert.ok(deal.cheap.eci![0] >= deal.dear.eci![0] && deal.cheap.cost! < deal.dear.cost!);
  // 文章里说“想一点就涨得最多”“难数学反过来”，数据变了就要改说法。
  const science = gains('science'), maths = gains('maths'); assert.ok(science.first > science.rest, '理科题：想一点涨得更多'); assert.ok(maths.rest > maths.first, '难数学：开到顶涨得更多');
  for (const item of rungs('science')) assert.ok(['none', 'minimal'].includes(item.points[0].id));
  const know = knowing(); assert.notEqual(know.knows, know.honest); assert.ok(know.honest.madeUp! < know.knows.madeUp!);
  // “问一句各家差不多，写整个程序差很远”：数据变了就要改说法。
  const [ask, web, agent] = codeSets(), spread = codeSpread(); assert.ok(ask.rho < web.rho && ask.rho < agent.rho, '贴代码问一句应当最对不上'); assert.ok(ask.shared <= agent.shared); assert.ok(spread.win < 60 && spread.top - spread.mid > 30, JSON.stringify(spread));
  for (const set of [ask, web, agent]) assert.ok(set.all.length >= 20, set.id);
  const twist = twists(); assert.ok(twist.shared < 8); assert.ok(twist.liked.every(item => item.vote < item.exam) && twist.passed.every(item => item.vote > item.exam));
  for (const chase of [homeChase(), openChase()]) { assert.ok(chase.usual > 0 && chase.usual < 24); assert.ok(chase.list.length >= 6); }
  assert.equal(bands().reduce((sum, band) => sum + band.count, 0), ALL.filter(item => item.cost !== null && item.eci).length);
  for (const family of families()) { const down = stepDown(family); if (down) { assert.ok(down.part >= 2 && down.loses >= 0, family.product); } }
});
test('名词解释：不重名，分组对得上，“细看”都有去处', () => {
  assert.equal(new Set(GLOSSARY.map(item => item.id)).size, GLOSSARY.length); const ids = notes().map(item => String(item.id));
  for (const item of GLOSSARY) { assert.ok(WORD_GROUPS.includes(item.group), item.name); assert.match(item.id, /^[a-z-]+$/); if (item.note) assert.ok(ids.includes(item.note), item.name); assert.ok(item.is.length < 70 && item.so.length < 60, `${item.name} 太长`); }
  for (const group of WORD_GROUPS) assert.ok(GLOSSARY.some(item => item.group === group), group);
});

const needs = (more: Partial<Needs> = {}): Needs => ({ tasks: ['writing'], star: null, way: 'app', home: false, free: false, sell: false, cap: 0, open: false, long: false, ...more });
const board = (id: string, rows: [string, string, number, number][], models: BoardFile['models'] = {}): BoardFile => ({ part: { id, date: '2026-12-01', total: rows.length, rows: rows.map(([name, org, score, error]) => [name, org, score, score - error, score + error, 1000]) } as unknown as BoardFile['part'], models });
const yes = (key: string): Fact => ({ key, free: true, commercial: 'yours', pricing: '有免费版' });
test('帮我挑：第一名 100 分，正中间 50 分，少一件成绩就不排', () => {
  const files = { writing: board('writing', [['A1', 'openai', 1500, 5], ['B1', 'moonshot', 1450, 5], ['C1', 'alibaba', 1400, 5]]), search: board('search', [['A1', 'openai', 1500, 5], ['C1', 'alibaba', 1400, 5]]) };
  const facts = { ChatGPT: yes('chatgpt'), Kimi: yes('kimi'), 千问: yes('qianwen') }, one = choose(needs(), files, facts, []);
  assert.deepEqual(one.ranked.map(item => [item.org, Math.round(item.total!)]), [['openai', 100], ['moonshot', 50], ['alibaba', 0]]); assert.equal(one.ranked[0].marks[0]!.top, true); assert.equal(one.ranked[1].tied, false);
  const two = choose(needs({ tasks: ['writing', 'search'] }), files, facts, []); assert.deepEqual(two.ranked.map(item => item.org), ['openai', 'alibaba']); assert.deepEqual(two.partial.map(item => [item.org, item.missing]), [['moonshot', ['search']]]);
  assert.match(because(one.ranked[0], ['writing']), /第一梯队/); assert.match(because(one.ranked[1], ['writing']), /排第 2/);
});
test('帮我挑：误差碰在一起算并列，加星的算双份', () => {
  const files = { writing: board('writing', [['A1', 'openai', 1500, 20], ['B1', 'moonshot', 1490, 20], ['C1', 'alibaba', 1300, 5]]), search: board('search', [['A1', 'openai', 1400, 5], ['B1', 'moonshot', 1500, 5], ['C1', 'alibaba', 1450, 5]]) };
  assert.equal(choose(needs(), files, {}, []).ranked[1].tied, true);
  const plain = choose(needs({ tasks: ['writing', 'search'] }), files, {}, []).ranked.find(item => item.org === 'openai')!, star = choose(needs({ tasks: ['writing', 'search'], star: 'writing' }), files, {}, []).ranked.find(item => item.org === 'openai')!;
  assert.ok(star.total! > plain.total!);
});
test('帮我挑：没核到的条件不当成符合，挡住的写明为什么', () => {
  const files = { writing: board('writing', [['A1', 'openai', 1500, 5], ['B1', 'moonshot', 1450, 5], ['C1', 'alibaba', 1400, 5]]) }, facts = { ChatGPT: yes('chatgpt'), Kimi: { ...yes('kimi'), free: null }, 千问: { ...yes('qianwen'), commercial: 'no' as const } };
  const home = choose(needs({ home: true }), files, facts, []); assert.ok(home.ranked.every(item => item.home)); assert.match(home.blocked[0].stops.join(), /国内/);
  const free = choose(needs({ free: true }), files, facts, []); assert.deepEqual(free.blocked.map(item => item.org), ['moonshot']); assert.match(free.blocked[0].stops[0], /没核到/);
  const sell = choose(needs({ sell: true }), files, facts, []); assert.deepEqual(sell.blocked.map(item => item.org), ['alibaba']);
});
test('帮我挑：接程序时比的是型号，预算、自己装、读得长都能卡', () => {
  const slims: Slim[] = [{ slug: 'a', name: 'A', org: 'openai', open: false, context: 1e6, cost: 10 }, { slug: 'b', name: 'B', org: 'moonshot', open: true, context: 2e5, cost: 1 }, { slug: 'c', name: 'C', org: 'alibaba', open: true, context: 1e6, cost: null }];
  const files = { writing: board('writing', [], { a: [1500, 1495, 1505, 9, '', 1], b: [1450, 1445, 1455, 9, '', 2], c: [1400, 1395, 1405, 9, '', 3] }) }, run = (more: Partial<Needs>) => choose(needs({ way: 'api', ...more }), files, {}, slims).ranked.map(item => item.id);
  assert.deepEqual(run({}), ['a', 'b', 'c']); assert.deepEqual(run({ cap: 2 }), ['b']); assert.deepEqual(run({ open: true }), ['b', 'c']); assert.deepEqual(run({ long: true }), ['a', 'c']); assert.deepEqual(run({ home: true }), ['b', 'c']);
});
test('帮我挑的预设都选得出结果，价格说明里的“免费”读得准', () => {
  const files = Object.fromEntries(ALL_TESTS.map(item => [item.id, boardFile(item.id)!]));
  for (const preset of PRESETS) { assert.ok(preset.tasks.length > 1 && preset.tasks.length <= 3 && preset.tasks.every(id => testOf(id)), preset.label); const answer = choose(needs({ tasks: preset.tasks }), files, {}, []); assert.ok(answer.ranked.length >= 3, `${preset.label} 只有 ${answer.ranked.length} 家`); assert.ok(choose(needs({ tasks: preset.tasks, home: true }), files, {}, []).ranked.length >= 1, `${preset.label} 国内没有`); }
  assert.equal(isFree('有免费版'), true); assert.equal(isFree('没有免费版。每月 10 美元'), false); assert.equal(isFree('不开会员只有一次性的试用额度。'), false); assert.equal(isFree('单月 39 元'), null); assert.equal(isFree(null), null);
});

test('即时搜索：搜得准，别名认得，两家名字连着就给对比', () => {
  const items = findIndex(CATALOG), first = (query: string) => find(items, query)[0];
  assert.equal(new Set(items.map(item => `${item.k}${item.u}`)).size, items.length); for (const item of items) assert.ok(item.u.startsWith('/') && item.t, item.t);
  assert.equal(first('kimi').u, '/tools/kimi'); assert.equal(first('通义').u, '/tools/qianwen'); assert.equal(first('WPS').u, '/tools/wps-ai'); assert.equal(first('幻觉').k === 'word' || first('幻觉').k === 'note', true); assert.equal(first('帮我做个PPT汇报').u, '/picks/deck');
  assert.equal(first('claude fable 5.2').u, '/models/claude-fable-5-2'); assert.equal(first('法律').u, '/?test=law'); assert.equal(first('token').k, 'word');
  assert.equal(pairOf(items, 'Kimi 和豆包')!.u, '/versus?t=kimi,doubao'); assert.equal(pairOf(items, 'Kimi vs 豆包 哪个好')!.u, '/versus?t=kimi,doubao'); assert.equal(pairOf(items, 'Kimi K3 vs GPT-6 Sol')!.u, '/models?pin=kimi-k3,gpt-6-sol#side-by-side');
  assert.equal(pairOf(items, '图和文字'), null); assert.equal(pairOf(items, 'kimi'), null); assert.deepEqual(find(items, '   '), []); assert.deepEqual(find(items, 'zzqqxx'), []);
});
test('照人说话的样子搜，第一条就该是要的那一条', () => {
  const items = findIndex(CATALOG), first = (query: string) => find(items, query)[0]?.u;
  for (const [query, want] of [['ppt', '/picks/deck'], ['做ppt用哪个ai', '/picks/deck'], ['租房合同', '/picks/contract'], ['录音转文字', '/picks/meeting'], ['写论文', '/picks/research'], ['怎么去ai味', '/picks/copy'], ['生日贺卡', '/picks/poster'], ['孩子作业', '/picks/homework'], ['数据分析', '/picks/table'], ['做网站', '/picks/code'], ['国内怎么用chatgpt', '/tools/chatgpt'], ['豆包收费吗', '/tools/doubao'], ['千问会员多少钱', '/tools/qianwen'], ['即梦', '/tools/jimeng'], ['哪个ai画图好', '/?test=image'], ['哪个ai最好', '/'], ['怎么赚钱', '/routes'], ['mac 能跑什么', '/local'], ['最新模型', '/discover'], ['版权', '/tools']]) assert.equal(first(query), want, query);
  // 站里没有的，就空着，不拿沾边的凑。
  for (const query of ['写歌', '大疆', '数字人', 'sora']) assert.equal(first(query), undefined, query);
  const ids = new Set(items.filter(item => item.k === 'prompt').map(item => item.u)); assert.equal(ids.size, promptShelf().length); assert.equal(items.filter(item => item.k === 'way').length, WAYS.length);
});
test('页面里点得开的词，名词表里都有；数字写成汉字不出错', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs'), { join } = await import('node:path'), { hanzi } = await import('../src/lib/words.ts');
  const files = (dir: string): string[] => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? files(path) : path.endsWith('.tsx') ? [path] : []; });
  const used = files('src').flatMap(path => [...readFileSync(path, 'utf8').matchAll(/<Term id="([^"]+)"/g)].map(hit => hit[1])); assert.ok(used.length > 0);
  for (const id of used) assert.ok(GLOSSARY.some(item => item.id === id), `名词表里没有 ${id}`);
  assert.deepEqual([1, 9, 10, 11, 20, 35, 99].map(hanzi), ['一', '九', '十', '十一', '二十', '三十五', '九十九']);
});
test('接口名被新一版接走的，老款的发布日期不跟着变新', () => {
  // 腾讯的 hy4-flash 从 12 月 24 日起给的是 Hy4.1 Flash，11 月就出的 Hy4 Flash 不能算成这个月新出的。
  const old = ALL.find(item => item.name === 'Hy4 Flash'); if (old) assert.match(old.released, /^2026-11-/);
});
