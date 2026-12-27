/** 即时搜索的匹配。不带数据，浏览器和服务器用同一套，搜出来的先后一样。 */
export const FIND_KINDS = ["pair", "page", "scene", "model", "tool", "test", "note", "method", "word"] as const;
export type FindKind = typeof FIND_KINDS[number];
export const FIND_NAME: Record<FindKind, string> = { pair: "摆一起比", page: "去哪", scene: "该用哪个", model: "型号", tool: "工具", test: "盲测", note: "看懂 AI", method: "照着做", word: "名词" };
/** 一条能跳过去的东西。键名短，是因为整份要送到浏览器。 */
export interface Find { k: FindKind; /** 标题。 */ t: string; /** 一句说明。 */ s: string; /** 地址。 */ u: string; /** 别的叫法，只拿来搜。 */ w?: string; /** 画哪家的字块。 */ m?: string; /** 摆一起比时用的名字。 */ id?: string; }
const tidy = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[“”"'《》？?！!。，,、]/g, " ").replace(/\s+/g, " ").trim();
const squash = (text: string) => tidy(text).replace(/[\s\-_.]/g, "");
const WEIGHT: Record<FindKind, number> = { pair: 9, page: 4, scene: 6, model: 3, tool: 5, test: 3, note: 4, method: 2, word: 1 };
/** 两个字两个字地切，用来对付整句话：“帮我做个 PPT 汇报”。 */
const pairsOf = (text: string) => (text.match(/[㐀-鿿]+/g) ?? []).flatMap(run => Array.from({ length: Math.max(0, run.length - 1) }, (_, index) => run.slice(index, index + 2)));
const LOOSE = new Set(["怎么", "什么", "哪个", "一个", "可以", "一下", "这个", "那个", "帮我", "我想", "想要", "用什", "么做", "怎样", "如何", "一份", "一篇", "用哪"]);
/** 一条得几分，0 就是对不上。 */
function score(item: Find, query: string): number {
  const title = squash(item.t), whole = squash(query), words = tidy(query).split(" ").filter(Boolean), other = squash(item.w ?? ""), says = squash(item.s), all = `${title} ${other} ${says}`;
  if (title === whole) return 100 + WEIGHT[item.k];
  // 场景里会提到很多工具名，搜工具时别让它抢在前面。
  if (tidy(item.w ?? "").split(" ").includes(tidy(query))) return (item.k === "scene" || item.k === "method" ? 52 : 90) + WEIGHT[item.k];
  if (title.startsWith(whole)) return 80 + WEIGHT[item.k];
  if (title.includes(whole)) return 65 + WEIGHT[item.k];
  if (other.includes(whole)) return 50 + WEIGHT[item.k];
  if (whole.length > 1 && says.includes(whole)) return 38 + WEIGHT[item.k];
  if (words.length > 1 && words.every(word => all.includes(squash(word)))) return 40 + WEIGHT[item.k];
  const parts = [...new Set([...pairsOf(tidy(query)).filter(part => !LOOSE.has(part)), ...(tidy(query).match(/[a-z][a-z0-9.]{1,}/g) ?? [])])], hit = parts.filter(part => title.includes(part) || other.includes(part)).length;
  return parts.length && hit && hit >= Math.min(2, parts.length) ? 12 + hit / parts.length * 20 + WEIGHT[item.k] : 0;
}
const SPLIT = /\s*(?:\bvs\.?(?=\s|$)|\bpk\b|对比|相比|[和跟与比、，,/])\s*/i;
/** “Kimi 和豆包”“K3 vs GPT-6 Sol”：两边都认得，就直接给摆在一起的那一页。 */
export function pairOf(items: Find[], query: string): Find | null {
  const parts = query.split(SPLIT).map(part => part.trim().replace(/(哪个好|哪个更好|哪个强|怎么选|选哪个|的区别|区别)$/, "")).filter(Boolean); if (parts.length < 2 || parts.length > 4) return null;
  const named = (kind: FindKind, part: string) => items.filter(item => item.k === kind && item.id).map(item => ({ item, title: squash(item.t), other: tidy(item.w ?? "").split(" ").map(squash) })).filter(({ title, other }) => title === squash(part) || other.includes(squash(part)) || squash(part).length > 1 && title.startsWith(squash(part))).sort((a, b) => a.title.length - b.title.length)[0]?.item;
  for (const kind of ["tool", "model"] as const) {
    const found = parts.map(part => named(kind, part)); if (found.some(item => !item) || new Set(found.map(item => item!.id)).size < parts.length) continue;
    const ids = found.map(item => item!.id).join(",");
    return { k: "pair", t: `${found.map(item => item!.t).join("、")}，摆一起比`, s: kind === "tool" ? "价钱、条款、每项盲测谁更好" : "综合考试、盲测、编造率、价钱对着看", u: kind === "tool" ? `/versus?t=${ids}` : `/models?pin=${ids}#side-by-side`, m: found[0]!.m };
  }
  return null;
}
export function find(items: Find[], query: string, most = 24): Find[] {
  if (!tidy(query)) return [];
  const pair = pairOf(items, query), list = items.map((item, index) => ({ item, index, got: score(item, query) })).filter(entry => entry.got > 0).sort((a, b) => b.got - a.got || a.index - b.index);
  // 有对得很准的，就不拿沾点边的凑数。
  const sharp = list[0]?.got >= 50 ? list.filter(entry => entry.got >= 36) : list;
  return [...(pair ? [pair] : []), ...sharp.map(entry => entry.item)].slice(0, most);
}
