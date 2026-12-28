/** 工具库列表里的一行。只放一眼要看见的，细节在工具自己那页。 */
export interface ToolLine { id: string; slug: string; name: string; /** 别的叫法，只拿来搜。 */ aka: string; group: string; summary: string; home: boolean; /** 没核到就是 null。 */ free: boolean | null; /** 没有免费版的，写最便宜那档多少钱。 */ price: string; sell: "yes" | "paid" | "no" | "unknown"; /** 哪几件事选了它。more：同一件事已经列过一次。 */ uses: { slug: string; id: string; label: string; short: string; more: boolean }[]; best: { label: string; place: string; test: string } | null; }
export type Need = "home" | "free" | "sell";
export const NEEDS: [Need, string][] = [["home", "国内直接能用"], ["free", "有免费版"], ["sell", "能商用"]];
/** 没核到的不算符合，不替它说好话。 */
export const meets = (item: ToolLine, need: Need) => need === "home" ? item.home : need === "free" ? item.free === true : item.sell === "yes" || item.sell === "paid";
export interface Wish { needs: Need[]; thing: string | null; q: string; }
const plain = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const heard = (item: ToolLine, q: string) => { const word = plain(q); return !word || plain(`${item.name} ${item.aka} ${item.summary} ${item.uses.map(use => `${use.short} ${use.label}`).join(" ")}`).includes(word); };
export const pickTools = (items: ToolLine[], { needs, thing, q }: Wish): ToolLine[] => items.filter(item => needs.every(need => meets(item, need)) && (!thing || item.uses.some(use => use.slug === thing)) && heard(item, q));
