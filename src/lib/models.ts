import { INDEX, MODELS, MODELS_META } from "../../content/models.data.ts";
import { MAKERS, productName } from "./makers.ts";
import { rank, type Model } from "./metrics.ts";
import type { ModelRow } from "./model-types.ts";
import { jobCost } from "./price.ts";

export const META = MODELS_META;
const shape = (row: ModelRow): Model => ({ slug: row.slug, name: row.name, org: row.org, product: productName(row.org, "text"), home: MAKERS[row.org].home, open: Boolean(row.open), thinks: Boolean(row.thinks), reads: row.reads ?? [], released: row.released, context: row.context ?? null, cost: row.price ? jobCost({ input: row.price[0], output: row.price[1] }) : null, price: row.price ?? null, via: row.via ?? null, eci: row.eci ?? null, facts: row.exams?.facts?.[0] ?? null, science: row.exams?.science?.[0] ?? null, maths: row.exams?.maths?.[0] ?? null, code: row.exams?.code?.[0] ?? null, look: row.exams?.look?.[0] ?? null, madeUp: row.made_up?.[0] ?? null, vote: row.tests?.chat ?? null });
export const ALL: Model[] = MODELS.map(shape);
export const rowOf = (slug: string): ModelRow | undefined => MODELS.find(item => item.slug === slug);
export const modelOf = (slug: string): Model | undefined => ALL.find(item => item.slug === slug);
/** 榜上写的是“GPT-6.3 Astra (Max)”，去掉档位才对得上型号库。 */
const plain = (name: string) => name.replace(/\s*\((?!\d{4}\))[^)]*\)/g, "").toLowerCase().replace(/^dola |^amazon |^tencent /, "").replace(/[^a-z0-9]/g, "").replace(/preview$/, "");
const BY_NAME = new Map(ALL.map(item => [plain(item.name.replace("豆包 ", "")), item.slug]));
export const slugOfEntry = (name: string): string | undefined => BY_NAME.get(plain(name));

/** 同一条产品线：Claude Opus 5 和 Claude Opus 5.5 是一条，和 Claude Sonnet 5 不是。 */
export const lineOf = (model: Model) => `${model.org}:${model.name.replace(/\(.*?\)/g, "").replace(/(^|[\s\-]|[A-Za-z](?=\d))[vVmMkK]?\d+(\.\d+)?(?![\d.]*B)/g, "$1 ").replace(/\b(preview|beta)\b/gi, "").replace(/[\s\-]+/g, " ").trim().toLowerCase()}`;
export function versions(model: Model): Model[] { const line = lineOf(model); return ALL.filter(item => lineOf(item) === line).sort((a, b) => b.released.localeCompare(a.released)); }
export const before = (model: Model): Model | undefined => versions(model).find(item => item.released < model.released);
export const after = (model: Model): Model | undefined => [...versions(model)].reverse().find(item => item.released > model.released);
/** 同样的钱或者更少，综合考试还明显更高的。 */
export const betterDeals = (model: Model): Model[] => model.cost === null || !model.eci ? [] : rank(ALL.filter(item => item !== model && item.cost !== null && item.cost <= model.cost! && item.eci && item.eci[1] > model.eci![2]), "eci").slice(0, 4);
/** 误差里差不多强，价钱不到一半的。 */
export const cheaperPeers = (model: Model): Model[] => model.cost === null || !model.eci ? [] : rank(ALL.filter(item => item !== model && item.cost !== null && item.cost <= model.cost! / 2 && item.eci && item.eci[2] >= model.eci![0]), "cost").slice(0, 4);

/** 综合指数的纪录一步步往上走，国内国外各画一条。 */
export interface Step { name: string; org: string; date: string; score: number; }
export function records(home: boolean | null, open?: boolean): Step[] {
  let best = -Infinity; const steps: Step[] = [];
  for (const [name, org, date, score, free] of INDEX) { if (home !== null && MAKERS[org].home !== home || open !== undefined && Boolean(free) !== open || score <= best) continue; best = score; if (steps.at(-1)?.date === date) steps.pop(); steps.push({ name, org, date, score }); }
  return steps;
}
const day = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86400000;
const months = (from: string, to: string) => Math.round((day(to) - day(from)) / 30.44 * 10) / 10;
/** 慢的那边每创一次纪录，往回找快的那边哪天就到过这个分。 */
export function lags(slow: Step[], fast: Step[]): { step: Step; first: Step; months: number }[] { return slow.flatMap(step => { const first = fast.find(item => item.score >= step.score); return first && first.date < step.date ? [{ step, first, months: months(first.date, step.date) }] : []; }); }

