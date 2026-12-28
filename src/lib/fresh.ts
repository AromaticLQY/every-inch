import { ALL, before, META } from "./models.ts";
import { placeOf, type Model } from "./metrics.ts";

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
export type Turn = "up" | "same" | "down" | "none";
/** 一款新出的，和同一条线上的上一代比：强没强，贵没贵。 */
export interface Fresh { model: Model; past: Model | null; exam: Turn; cost: Turn; say: string; }
/** 考试分带误差，两边的范围碰得到就不算赢；价钱差不到百分之五也算一样。 */
function compare(model: Model, past: Model | null): Pick<Fresh, "exam" | "cost" | "say"> {
  const gap = model.eci && past?.eci ? Math.round((model.eci[0] - past.eci[0]) * 10) / 10 : null;
  const exam: Turn = gap === null ? "none" : model.eci![1] > past!.eci![2] ? "up" : model.eci![2] < past!.eci![1] ? "down" : "same";
  const cost: Turn = model.cost === null || !past || past.cost === null ? "none" : model.cost > past.cost * 1.05 ? "up" : model.cost < past.cost * .95 ? "down" : "same";
  const test = gap === null ? "考分还没出" : exam === "up" ? `考分高了 ${gap}` : exam === "down" ? `考分低了 ${-gap}` : gap === 0 ? "考分一样" : `考分${gap > 0 ? "高" : "低"} ${Math.abs(gap)}，还在误差里`;
  if (!past) return { exam, cost, say: model.eci ? `没有同名的上一代，综合考试排第 ${placeOf(model, "eci", ALL)!.place}` : "没有同名的上一代，考分也还没出" };
  return { exam, cost, say: [test, cost === "up" ? "价钱涨了" : cost === "down" ? "便宜了" : cost === "same" ? "价钱没变" : ""].filter(Boolean).join("，") };
}
/** 最近一个月出的，压缩过的同款不另算。新的在前；同一天的，有考分的在前。 */
export const freshModels = (within = 31): Fresh[] => ALL.filter(item => { const age = days(item.released, META.fetchedAt); return age >= 0 && age <= within && !/ INT\d$/.test(item.name); }).sort((a, b) => b.released.localeCompare(a.released) || (b.eci?.[0] ?? 0) - (a.eci?.[0] ?? 0)).map(model => { const past = before(model) ?? null; return { model, past, ...compare(model, past) }; });
