import type { Ask } from "./ask.ts";
/** 工具库列表里的一行。只放一眼要看见的，细节在工具自己那页。 */
export interface ToolLine { id: string; slug: string; name: string; /** 别的叫法，只拿来搜。 */ aka: string; group: string; summary: string; home: boolean; /** 没核到就是 null。 */ free: boolean | null; /** 没有免费版的，写最便宜那档多少钱。 */ price: string; sell: "yes" | "paid" | "no" | "unknown"; /** 哪几件事选了它。more：同一件事已经列过一次。 */ uses: { slug: string; id: string; label: string; short: string; more: boolean }[]; /** 没被选中，但在哪件事里和同类比过条款。 */ beside: string | null; best: { label: string; place: string; test: string } | null; }
export type Need = "home" | "free" | "sell";
export const NEEDS: [Need, string][] = [["home", "国内直接能用"], ["free", "有免费版"], ["sell", "能商用"]];
/** 没核到的不算符合，不替它说好话。 */
export const meets = (item: ToolLine, need: Need) => need === "home" ? item.home : need === "free" ? item.free === true : item.sell === "yes" || item.sell === "paid";
export interface Wish { needs: Need[]; thing: string | null; q: string; }
export const WISH_KEYS = ["need", "for", "find"] as const;
/** 没有脚本的时候表单会写成 need=home&need=free，和 need=home,free 是一回事。 */
export function readWish(ask: Ask, things: { slug: string }[]): Wish {
  const wanted = ask("need").join(",").split(",");
  return { needs: NEEDS.map(([id]) => id).filter(id => wanted.includes(id)), thing: things.find(item => item.slug === ask("for")[0])?.slug ?? null, q: (ask("find")[0] ?? "").trim().slice(0, 60) };
}
/** 把条件说成一句话，当标题用：“能做 PPT、国内直接能用的，有 7 款”。 */
export function sayWish({ needs, thing, q }: Wish, count: number, things: { slug: string; short: string }[]): string {
  const short = things.find(item => item.slug === thing)?.short, wants = [...(q.trim() ? [`和“${q.trim()}”有关`] : []), ...(short ? [`能${short}`] : []), ...needs.map(need => NEEDS.find(([id]) => id === need)![1])];
  return !wants.length ? `${count} 款工具，先挑能用的` : count ? `${wants.join("、")}的，有 ${count} 款` : `${wants.join("、")}的，一款都没有`;
}
const plain = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const heard = (item: ToolLine, q: string) => { const word = plain(q); return !word || plain(`${item.name} ${item.aka} ${item.summary} ${item.uses.map(use => `${use.short} ${use.label}`).join(" ")}`).includes(word); };
export const pickTools = (items: ToolLine[], { needs, thing, q }: Wish): ToolLine[] => items.filter(item => needs.every(need => meets(item, need)) && (!thing || item.beside === thing || item.uses.some(use => use.slug === thing)) && heard(item, q));
