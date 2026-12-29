import { PLANS, type Plan } from "../../content/plans.ts";
import { SHEETS } from "./arena.ts";
import { MAKERS } from "./makers.ts";
import { edge, rank, stepName, STEPS, valueOf, type Model } from "./metrics.ts";
import type { ExamId } from "./model-types.ts";
import { ALL, lags, lineOf, records, rowOf, type Step } from "./models.ts";
import { money } from "./price.ts";
import { real, steadyOf, type Steady } from "./steady.ts";
import { hanzi } from "./words.ts";

/** “看懂 AI”每一篇的数都在这里现算。数据更新了，文章里的话跟着变，不会留下过期的数字。 */
export type NoteId = "think" | "code" | "price" | "vote" | "madeup" | "gap" | "open" | "lines" | "context" | "cost" | "yearly";
export interface Note { id: NoteId; title: string; /** 一两句话先把答案说完。 */ answer: string; /** 目录上最显眼的那个数。 */ figure: string; unit: string; group: string; }
const mean = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = (list: number[]) => { const sorted = [...list].sort((a, b) => a - b), half = sorted.length >> 1; return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2; };
const whole = (value: number) => String(Math.round(value));

/** 同一款开不同档位，考同一套题。 */
export interface Rungs { model: Model; points: { id: string; name: string; score: number }[]; }
const FLAT = ["none", "minimal"];
export function rungs(exam: ExamId): Rungs[] {
  return ALL.flatMap(model => {
    const steps = rowOf(model.slug)!.ladder?.[exam]; if (!steps) return [];
    const points = STEPS.flatMap(([id]) => steps[id] === undefined ? [] : [{ id, name: stepName(id), score: steps[id] }]);
    return points.length > 2 && FLAT.includes(points[0].id) ? [{ model, points }] : [];
  }).sort((a, b) => Math.max(...b.points.map(item => item.score)) - Math.max(...a.points.map(item => item.score)));
}
/** 从不想到想一点，涨多少；再开到顶，又涨多少。只算有“低”这一档的。 */
export function gains(exam: ExamId): { count: number; first: number; rest: number } {
  const list = rungs(exam).filter(item => item.points.some(point => point.id === "low"));
  const low = (item: Rungs) => item.points.find(point => point.id === "low")!.score;
  return { count: list.length, first: mean(list.map(item => low(item) - item.points[0].score)), rest: mean(list.map(item => Math.max(...item.points.map(point => point.score)) - low(item))) };
}

export interface Band { from: number; to: number; label: string; count: number; best: Model; worst: Model; mid: number; }
const CUTS: [number, number, string][] = [[0, .3, "不到 0.3 美元"], [.3, 1, "0.3 到 1 美元"], [1, 3, "1 到 3 美元"], [3, 10, "3 到 10 美元"], [10, Infinity, "10 美元以上"]];
export const PRICED = ALL.filter(item => item.cost !== null && item.eci !== null);
export function bands(): Band[] {
  return CUTS.flatMap(([from, to, label]) => { const list = rank(PRICED.filter(item => item.cost! >= from && item.cost! < to), "eci"); return list.length ? [{ from, to, label, count: list.length, best: list[0], worst: list.at(-1)!, mid: middle(list.map(item => item.eci![0])) }] : []; });
}
/** 最贵的那款，和比它便宜最多、考得却不比它差的那款。 */
export function bargain(): { dear: Model; cheap: Model; times: number } {
  const dear = rank(PRICED, "cost", false)[0], cheap = rank(PRICED.filter(item => item.eci![0] >= dear.eci![0]), "cost")[0];
  return { dear, cheap, times: Math.round(dear.cost! / cheap.cost!) };
}

/** 考试名次和盲测名次，同一批型号里各排第几。 */
export interface Twist { model: Model; exam: number; vote: number; }
export function twists(): { all: Twist[]; /** 考试前十里，盲测也在前十的有几款。 */ shared: number; liked: Twist[]; passed: Twist[] } {
  const both = ALL.filter(item => item.eci && item.vote), exam = rank(both, "eci"), vote = rank(both, "vote"), all = exam.map((model, index) => ({ model, exam: index + 1, vote: vote.indexOf(model) + 1 }));
  const far = [...all].sort((a, b) => Math.abs(b.exam - b.vote) - Math.abs(a.exam - a.vote));
  return { all, shared: all.filter(item => item.exam <= 10 && item.vote <= 10).length, liked: far.filter(item => item.vote < item.exam).slice(0, 5), passed: far.filter(item => item.vote > item.exam).slice(0, 5) };
}

/** 盲测里和写程序沾边的三项。 */
export const CODE_VOTES: [string, string][] = [["coding", "贴代码问一句"], ["webdev", "做网页"], ["agentcode", "自己改代码"]];
export interface CodeSet { id: string; label: string; all: Twist[]; /** 两边前十重合几款。 */ shared: number; /** 名次相关：1 是完全一致，0 是毫不相干。 */ rho: number; }
/** 写程序考试排第几，盲测里写代码那三项各排第几。只比两边都有成绩的。 */
export function codeSets(): CodeSet[] {
  return CODE_VOTES.map(([id, label]) => {
    const score = (item: Model) => rowOf(item.slug)?.tests?.[id]?.[0] ?? null, both = ALL.filter(item => item.code !== null && score(item) !== null);
    const exam = rank(both, "code"), vote = [...both].sort((a, b) => score(b)! - score(a)!), all = exam.map((model, index) => ({ model, exam: index + 1, vote: vote.indexOf(model) + 1 })), n = all.length;
    return { id, label, all, shared: all.filter(item => item.exam <= 10 && item.vote <= 10).length, rho: 1 - 6 * all.reduce((sum, item) => sum + (item.exam - item.vote) ** 2, 0) / (n * (n * n - 1)) };
  });
}
/** 第一名和排在正中间的差多少。盲测换成一百次里赢几次，考试直接是做成几成。 */
export function codeSpread(): { win: number; top: number; mid: number } {
  const both = codeSets()[0].all.map(item => item.model), votes = both.map(item => rowOf(item.slug)!.tests!.coding[0]).sort((a, b) => b - a), exams = both.map(item => item.code!).sort((a, b) => b - a), middle = (list: number[]) => list[Math.floor(list.length / 2)];
  return { win: Math.round(100 / (1 + 10 ** ((middle(votes) - votes[0]) / 400))), top: exams[0], mid: middle(exams) };
}

/** 冷知识和编造率都测过的。 */
export function knowing(): { list: Model[]; knows: Model; honest: Model } {
  const list = ALL.filter(item => item.facts !== null && item.madeUp !== null);
  return { list, knows: rank(list, "facts")[0], honest: rank(list, "madeUp")[0] };
}

export interface Chase { slow: Step[]; fast: Step[]; list: { step: Step; first: Step; months: number }[]; /** 最近六次，中间那个数。 */ usual: number; last: { step: Step; first: Step; months: number }; }
function chase(slow: Step[], fast: Step[]): Chase { const list = lags(slow, fast); return { slow, fast, list, usual: Math.round(middle(list.slice(-6).map(item => item.months))), last: list.at(-1)! }; }
export const homeChase = () => chase(records(true), records(false));
export const openChase = () => chase(records(null, true), records(null, false));
/** 能自己装、名字里又写明了大小的。B 是十亿个参数。 */
export function sized(): { model: Model; size: number }[] { return rank(ALL.filter(item => item.open && item.eci), "eci").flatMap(model => { const size = /(\d+)B\b/.exec(model.name); return size ? [{ model, size: Number(size[1]) }] : []; }); }

/** 一家公司在卖的几条线，每条只留最新那款，从强到弱。 */
export interface Family { org: string; product: string; home: boolean; lines: Model[]; }
export function families(): Family[] {
  const newest = ALL.reduce((latest, item) => item.released > latest ? item.released : latest, ""), since = new Date(Date.parse(newest) - 270 * 86400000).toISOString().slice(0, 10);
  return Object.keys(MAKERS).flatMap(org => {
    const mine = PRICED.filter(item => item.org === org && item.released >= since), lines = new Map<string, Model>();
    for (const item of [...mine].sort((a, b) => b.released.localeCompare(a.released))) if (!lines.has(lineOf(item))) lines.set(lineOf(item), item);
    const list = rank([...lines.values()], "eci");
    return list.length > 1 ? [{ org, product: list[0].product, home: MAKERS[org].home, lines: list.slice(0, 7) }] : [];
  }).sort((a, b) => b.lines.length - a.lines.length || b.lines[0].eci![0] - a.lines[0].eci![0]);
}
/** 同一家里：比旗舰便宜得多，分数掉得最少的那款。 */
export function stepDown(family: Family): { top: Model; next: Model; loses: number; part: number } | null {
  const [top, ...rest] = family.lines, line = edge(family.lines, "cost", "eci"), next = rest.filter(item => line.includes(item) && item.cost! <= top.cost! / 2)[0];
  return next ? { top, next, loses: top.eci![0] - next.eci![0], part: Math.round(top.cost! / next.cost!) } : null;
}

/** 按月付，付到第几个月就比年付贵了。 */
export const startOf = (plan: Plan): number => Math.floor(plan.year / plan.month) + 1;
export const savingOf = (plan: Plan): number => Math.round((1 - plan.year / (plan.month * 12)) * 100);
/** 十一项常看的盲测里，往期够多的那几项，国内榜首各换了几次。真拉开差距的排前面。 */
export function shifts(): { list: Steady[]; turns: number; real: number; least: number; most: number } {
  const list = SHEETS.flatMap(sheet => steadyOf(sheet) ?? []).filter(item => item.home.issues >= 6).sort((a, b) => real(b.home) - real(a.home) || b.home.turns - a.home.turns), turns = list.map(item => item.home.turns);
  return { list, turns: turns.reduce((sum, value) => sum + value, 0), real: list.reduce((sum, item) => sum + real(item.home), 0), least: Math.min(...turns), most: Math.max(...turns) };
}
/** 聊天、画图、做 PPT 这些 AI 会员，一般从第几个月起年付才划算。文库卖的是文档，另算。 */
export function yearly(): { usual: number; low: number; high: number } {
  const list = PLANS.filter(item => item.product !== "百度文库"), saving = list.map(savingOf);
  return { usual: middle(list.map(startOf)), low: Math.min(...saving), high: Math.max(...saving) };
}

/** 一个中文字大约折 0.6 个 token，是 DeepSeek 文档里的算法。别家会有出入，拿来估够用。 */
export const PER_CHAR = .6;
export const windows = () => ALL.filter(item => item.context !== null).map(item => ({ slug: item.slug, name: item.name, product: item.product, home: item.home, context: item.context!, eci: item.eci?.[0] ?? 0, price: item.price }));

export function notes(): Note[] {
  const think = gains("science"), hard = gains("maths"), cheap = bargain(), twist = twists(), know = knowing(), home = homeChase(), open = openChase(), big = families().flatMap(item => stepDown(item) ?? []).sort((a, b) => Number(b.loses < 5) - Number(a.loses < 5) || Number(b.top.home) - Number(a.top.home) || b.part - a.part)[0], cut = big.part === 2 ? "一半" : `${hanzi(big.part)}分之一`;
  // 举例先挑分数掉得少的，再挑国内能直接用的
  const [ask, , agent] = codeSets(), fits = windows(), long = fits.filter(item => item.context >= 1e6).length;
  const year = yearly(), shift = shifts();
  return [
    { id: "lines", group: "挑型号", title: "同一家有好几款，用哪个", figure: cut, unit: "的价钱", answer: `旗舰往下退一档，往往只少考几分，价钱能省一半以上。${big.next.name} 比 ${big.top.name} 少考 ${big.loses.toFixed(1)} 分，一份活的价钱约是它的${cut}。` },
    { id: "price", group: "挑型号", title: "贵的就更好吗", figure: money(cheap.cheap.cost!), unit: "一份活", answer: `最好的确实贵，但贵的不一定好。最贵的 ${cheap.dear.name} 一份活 ${money(cheap.dear.cost!)}，${cheap.cheap.name} 考得不比它差，只要 ${money(cheap.cheap.cost!)}。` },
    { id: "think", group: "挑型号", title: "让它多想一会儿，值不值", figure: `+${whole(think.first)}`, unit: "分，想一点就有", answer: `值，而且想一点就涨得最多：理科题平均多答对 ${whole(think.first)} 个百分点，再开到最高只多 ${whole(think.rest)} 个。很难的数学题反过来：想一点只多 ${whole(hard.first)} 个，开到顶又多 ${whole(hard.rest)} 个。` },
    { id: "code", group: "挑型号", title: "写代码，看哪个分", figure: `${ask.shared}/10`, unit: "前十对得上", answer: `问一句代码，各家差得不多；让它独立写完一整个程序，差得很远。写程序考试的前十，和“贴代码问一句”那项盲测的前十只对上 ${ask.shared} 款，和“自己改代码”对上 ${agent.shared} 款。` },
    { id: "vote", group: "看分数", title: "考试第一，为什么用着不一定顺手", figure: `${twist.shared}/10`, unit: "两边都在前十", answer: `考试看对错，盲测看人喜不喜欢，这是两种本事。综合考试前十的型号里，只有 ${twist.shared} 款也在真人盲测的前十。` },
    { id: "madeup", group: "看分数", title: "它为什么会编，怎么让它少编", figure: `${know.honest.madeUp}%`, unit: "编得最少的", answer: `知道得多，和照着原文老实说，是两回事。两样都测过的 ${know.list.length} 款里，冷知识答对最多的 ${know.knows.name}，写摘要时 ${know.knows.madeUp}% 的份数里有原文没说过的话；编得最少的 ${know.honest.name}，冷知识只答对 ${know.honest.facts}%。` },
    { id: "gap", group: "看大势", title: "国内的比国外慢多久", figure: String(home.usual), unit: "个月上下", answer: `综合考试上，国内最好的那款大约慢 ${home.usual} 个月。最近一次是 ${home.last.step.name}，它考到的分，${home.last.first.name} 早 ${home.last.months} 个月就到过。` },
    { id: "open", group: "看大势", title: "能自己装的，差多少", figure: String(open.usual), unit: "个月上下", answer: `权重公开的型号，综合考试大约比不公开的慢 ${open.usual} 个月。自己装，图的是材料不出门；省不省钱、够不够强，要另外算。` },
    { id: "yearly", group: "算明白", title: "会员要不要买年费", figure: String(year.usual), unit: "个月起才省", answer: `先按月付。年付便宜 ${year.low}% 到 ${year.high}%，可多半要用到第 ${year.usual} 个月才开始省。${shift.list.length} 项盲测的国内榜首，一年里一共换了 ${shift.turns} 次，真拉开差距的 ${shift.real} 次，用顺手的不必跟着换。` },
    { id: "context", group: "算明白", title: "能读一百万，到底是多少字", figure: "166 万", unit: "个汉字", answer: `库里有 ${long} 款一次能读 100 万 token，折下来大约 166 万个汉字。放得下不等于都记得，夹在中间的最容易漏。` },
    { id: "cost", group: "算明白", title: "接进自己的程序，一个月要花多少", figure: "3", unit: "个数就能估", answer: "读多少字、写多少字、一个月跑几次，填进去，每一款要花多少就都出来了。写的单价通常是读的好几倍，想得越久写得越多。" },
  ];
}
export const examSpan = () => { const values = PRICED.map(item => valueOf(item, "eci")!); return [Math.min(...values), Math.max(...values)] as const; };
