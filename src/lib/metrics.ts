import type { ExamId, Vote } from "./model-types.ts";
import { money } from "./price.ts";

/** 型号库的尺子：有哪几项、怎么比、怎么画。不带数据，浏览器也能用；数据在 models.ts。 */
/** 型号库的一行，换成页面用得上的样子。只放数，不放话。 */
export interface Model { slug: string; name: string; org: string; product: string; home: boolean; open: boolean; thinks: boolean; reads: string[]; released: string; context: number | null; /** 一份固定的活多少美元，算法见 jobCost。 */ cost: number | null; price: [number, number, number] | null; via: string | null; eci: [number, number, number] | null; facts: number | null; science: number | null; maths: number | null; code: number | null; look: number | null; madeUp: number | null; vote: Vote | null; }
/** 能拿来排队、能拿来当坐标轴的几项。 */
export type MetricId = "eci" | "vote" | "facts" | "science" | "maths" | "code" | "look" | "madeUp" | "cost" | "context" | "released";
export interface Metric { id: MetricId; label: string; /** 表头上的短说法。 */ short: string; /** 大的好还是小的好。 */ better: "high" | "low"; /** 坐标轴翻倍着走。 */ log?: boolean; unit?: string; asks: string; blind: string; source: string; href: string; }
const EPOCH = "https://epoch.ai/benchmarks";
export const METRICS: Metric[] = [
  { id: "eci", label: "综合考试", short: "综合考试", better: "high", asks: "把几十套公开考试的成绩合成一个数，分高说明难题答对得多", blind: "只管对错，不管读着舒不舒服；中文好不好也看不出来", source: "Epoch AI 综合指数", href: "https://epoch.ai/eci" },
  { id: "vote", label: "真人盲测", short: "盲测", better: "high", asks: "两份匿名答案，真人挑更好的那份", blind: "挑的是更顺眼的，说得漂亮但答错了也可能赢", source: "Arena", href: "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset" },
  { id: "facts", label: "冷知识", short: "冷知识", better: "high", unit: "%", asks: "不许上网，答有唯一答案的冷门小问题，看答对几成", blind: "问的是英文世界的冷知识；能上网的时候，差距会小很多", source: "SimpleQA Verified，Epoch AI 测", href: EPOCH },
  { id: "science", label: "研究生理科题", short: "理科", better: "high", unit: "%", asks: "研究生水平的物理、化学、生物选择题，蒙也能蒙对四分之一", blind: "最强的几款都在九成五上下，前排拉不开", source: "GPQA Diamond，Epoch AI 测", href: EPOCH },
  { id: "maths", label: "难数学题", short: "难数学", better: "high", unit: "%", asks: "数学家新出的、网上搜不到答案的题", blind: "和记账、算折扣关系不大，那些便宜的型号也够用", source: "FrontierMath 1–3 级，Epoch AI 测", href: EPOCH },
  { id: "code", label: "写整个程序", short: "写程序", better: "high", unit: "%", asks: "不看源码、不许上网，照着一个现成的命令行程序从头写一个一样的，测试全过才算做成", blind: "只考命令行小工具，题少，误差有十来个百分点；开的是最高档，一题能连着跑好几天", source: "MirrorCode，Epoch AI 测", href: "https://epoch.ai/benchmarks/mirrorcode" },
  { id: "look", label: "看照片挑错", short: "看图挑错", better: "high", unit: "%", asks: "给它说明书和一张家具装到一半的照片，问有没有装错、错在哪一步", blind: "只有 60 张照片、三件家具，差十个百分点以内当作一样；大多开的是最高档", source: "家具组装测试，Epoch AI 测", href: "https://epoch.ai/benchmarks/furniture-assembly" },
  { id: "madeUp", label: "编造率", short: "编造率", better: "low", unit: "%", asks: "给一篇文章让它写摘要，看多少份里有原文没说过的话", blind: "由另一个模型来判，不是人逐句核；摘要写得短的占便宜", source: "Vectara", href: "https://github.com/vectara/hallucination-leaderboard" },
  { id: "cost", label: "一份活的价钱", short: "一份活", better: "low", log: true, asks: "读 100 万 token、写 10 万 token，按官网接口价要多少美元", blind: "开高档位会多想很久，想的过程也按输出收钱，实际会更贵", source: "models.dev", href: "https://models.dev" },
  { id: "context", label: "一次能读多少", short: "能读多长", better: "high", log: true, asks: "一次对话里最多放得下多少 token，100 万大约是一百六十多万个汉字", blind: "放得下不等于记得牢，越长越容易漏掉中间的", source: "models.dev", href: "https://models.dev" },
  { id: "released", label: "发布时间", short: "发布", better: "high", asks: "官方放出来的日子", blind: "新的通常更强，也可能刚出来不稳", source: "Epoch AI、models.dev", href: EPOCH },
];
export const metricOf = (id: string): Metric | undefined => METRICS.find(item => item.id === id);
const day = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / 86400000);
/** 这一款在这一项上的数。发布时间换成天数，才能当坐标。 */
export function valueOf(model: Model, id: MetricId): number | null {
  if (id === "eci") return model.eci?.[0] ?? null;
  if (id === "vote") return model.vote?.[0] ?? null;
  if (id === "released") return day(model.released);
  return model[id];
}
/** 误差范围。没有的返回 null，不拿分数冒充。 */
export function spanOf(model: Model, id: MetricId): [number, number] | null {
  if (id === "eci") return model.eci ? [model.eci[1], model.eci[2]] : null;
  if (id === "vote") return model.vote ? [model.vote[1], model.vote[2]] : null;
  return null;
}
export const tokens = (value: number) => `${Math.round(value / 10000)} 万`;
/** 服务器和浏览器算对数，末位会差一点。坐标取两位小数，两边才对得上。 */
export const round2 = (value: number) => Math.round(value * 100) / 100;
export const monthText = (date: string) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月`;
export function show(id: MetricId, value: number | null): string {
  if (value === null) return "—";
  if (id === "cost") return money(value);
  if (id === "context") return tokens(value);
  if (id === "released") return new Date(value * 86400000).toISOString().slice(2, 10).replaceAll("-", "/");
  if (id === "vote") return String(Math.round(value));
  if (id === "eci") return value.toFixed(1);
  return `${value.toFixed(value % 1 ? 1 : 0)}%`;
}
/** 好的在前。没有数的永远垫底，不当零分。 */
export function rank(models: Model[], id: MetricId, down = true): Model[] {
  const flip = (metricOf(id)!.better === "high") === down ? -1 : 1;
  return [...models].sort((a, b) => { const x = valueOf(a, id), y = valueOf(b, id); return x === null ? (y === null ? a.name.localeCompare(b.name) : 1) : y === null ? -1 : (x - y) * flip || (b.eci?.[0] ?? 0) - (a.eci?.[0] ?? 0); });
}
/** 排第几，一共几款有成绩。并列算同一名。 */
export function placeOf(model: Model, id: MetricId, pool: Model[]): { place: number; of: number; /** 误差算进去，最好和最差能排第几。 */ from: number; to: number } | null {
  const mine = valueOf(model, id); if (mine === null) return null;
  const high = metricOf(id)!.better === "high", list = pool.filter(item => valueOf(item, id) !== null), beats = (a: number, b: number) => high ? a > b : a < b, span = spanOf(model, id);
  const place = 1 + list.filter(item => beats(valueOf(item, id)!, mine)).length;
  return { place, of: list.length, from: span ? 1 + list.filter(item => spanOf(item, id)![0] > span[1]).length : place, to: span ? list.filter(item => item === model || spanOf(item, id)![1] >= span[0]).length : place };
}
/** 划算线：同样的钱里没有更好的，同样好的里没有更便宜的。横竖两项各按自己的“好”来算；和发布时间放一起时，早的算好，连出来就是刷新纪录的那几款。 */
export function edge(models: Model[], x: MetricId, y: MetricId): Model[] {
  const good = (id: MetricId, model: Model) => valueOf(model, id)! * (id !== "released" && metricOf(id)!.better === "high" ? 1 : -1), list = models.filter(item => valueOf(item, x) !== null && valueOf(item, y) !== null);
  return list.filter(item => !list.some(other => other !== item && good(x, other) >= good(x, item) && good(y, other) >= good(y, item) && (good(x, other) > good(x, item) || good(y, other) > good(y, item)))).sort((a, b) => valueOf(a, x)! - valueOf(b, x)!);
}

/** 坐标轴：两头取整，价钱翻倍着走。at 把数换成 0 到 1 的位置。 */
export interface Axis { ticks: { value: number; label: string; at: number }[]; at: (value: number) => number; }
export function axisOf(models: Model[], id: MetricId): Axis {
  const values = models.flatMap(item => valueOf(item, id) ?? []), metric = metricOf(id)!;
  if (!values.length) return { ticks: [], at: () => 0 };
  let low = Math.min(...values), high = Math.max(...values);
  if (metric.log) {
    const marks = Array.from({ length: 9 }, (_, power) => [1, 2, 5].map(step => step * 10 ** (power - 2))).flat(), inside = marks.filter(mark => mark > low && mark < high);
    const a = Math.log(low / 1.25), b = Math.log(high * 1.25), at = (value: number) => (Math.log(value) - a) / (b - a), every = inside.length > 7 ? inside.filter(mark => /^[15]/.test(String(mark).replace(/^0\.0*/, ""))) : inside;
    return { at, ticks: every.map(value => ({ value, label: show(id, value), at: at(value) })) };
  }
  if (id === "released") {
    const pad = (high - low) * .03; low -= pad; high += pad; const at = (value: number) => (value - low) / (high - low), ticks: Axis["ticks"] = [];
    for (let cursor = new Date(low * 86400000), month = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1)); month.getTime() / 86400000 < high; month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1))) if (month.getUTCMonth() % 2 === 0) ticks.push({ value: month.getTime() / 86400000, label: month.getUTCMonth() === 0 ? `${month.getUTCFullYear()} 年 1 月` : `${month.getUTCMonth() + 1} 月`, at: at(month.getTime() / 86400000) });
    return { at, ticks };
  }
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find(size => (high - low) / size <= 6) ?? 200; low = Math.floor(low / step) * step; high = Math.ceil(high / step) * step;
  const at = (value: number) => (value - low) / (high - low);
  return { at, ticks: Array.from({ length: Math.round((high - low) / step) + 1 }, (_, index) => low + index * step).map(value => ({ value, label: id === "eci" || id === "vote" ? String(value) : `${value}%`, at: at(value) })) };
}
export const EXAM_LABEL: Record<ExamId, string> = { science: "研究生理科题", maths: "难数学题", facts: "冷知识", code: "写整个程序", look: "看照片挑错" };
/** 思考档位的中文说法，从低到高。 */
export const STEPS: [string, string][] = [["none", "不想"], ["minimal", "几乎不想"], ["low", "低"], ["medium", "中"], ["high", "高"], ["xhigh", "很高"], ["max", "最高"]];
export const stepName = (step: string) => STEPS.find(([id]) => id === step.toLowerCase())?.[1] ?? step;
