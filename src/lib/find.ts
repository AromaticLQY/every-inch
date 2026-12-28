/** 即时搜索的匹配。不带数据，浏览器和服务器用同一套，搜出来的先后一样。 */
export const FIND_KINDS = ["pair", "page", "scene", "model", "tool", "test", "note", "method", "prompt", "way", "word"] as const;
export type FindKind = typeof FIND_KINDS[number];
export const FIND_NAME: Record<FindKind, string> = { pair: "摆一起比", page: "去哪", scene: "该用哪个", model: "型号", tool: "工具", test: "盲测", note: "看懂 AI", method: "照着做", prompt: "提示词", way: "赚钱的路", word: "名词" };
/** 一条能跳过去的东西。键名短，是因为整份要送到浏览器。 */
export interface Find { k: FindKind; /** 标题。 */ t: string; /** 一句说明。 */ s: string; /** 地址。 */ u: string; /** 别的叫法，只拿来搜。 */ w?: string; /** 画哪家的字块。 */ m?: string; /** 摆一起比时用的名字。 */ id?: string; }
const tidy = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[“”"'《》？?！!。，,、]/g, " ").replace(/\s+/g, " ").trim();
const squash = (text: string) => tidy(text).replace(/[\s\-_.]/g, "");
/** 按标点断开再对，不然“数字、人名”会对上“数字人”。英文词组在一段里照旧连着。 */
const parted = (text: string) => text.split(/[，。、；：！？,;:!?（）()|]/).map(squash).filter(Boolean);
const words = (text: string) => text.split(/[，、,|]/).flatMap(part => tidy(part).replace(/(?<=[a-z0-9])[\s\-_.]+(?=[a-z0-9])/g, "").split(/[\s\-_.]+/)).filter(Boolean);
/** 每条只拆一次，打字的时候不用反复拆。 */
const cut = new WeakMap<Find, { title: string; other: string[]; loose: string[]; says: string; all: string }>();
function cutOf(item: Find) {
  let done = cut.get(item);
  if (!done) { const title = squash(item.t), other = words(item.w ?? ""), says = parted(item.s).join("|"); done = { title, other, loose: tidy(item.w ?? "").split(" "), says, all: `${title} ${other.join(" ")} ${says}` }; cut.set(item, done); }
  return done;
}
/** 问句里不说明要找什么的那些字。去掉以后，“千问会员多少钱”就是在找千问。 */
const FILLER = /请问|有没有|能不能|可不可以|会不会|怎么样|怎么办|怎么做|怎么用|怎么去|怎么|如何|怎样|用什么|用哪个|用哪款|选哪个|哪个更好|哪个最好|哪个好|哪家|哪个|哪款|什么|好用的?|推荐|国内|能用|收费|要钱|多少钱|会员|免费版?|帮我|我想|想要|一个|一份|一篇|一下|[吗呢吧啊]$/g;
const core = (query: string) => { const rest = tidy(query).replace(FILLER, " ").replace(/\s+/g, " ").trim(), bare = (/哪/.test(query) ? rest.replace(/(?<=\S)[好强]$/, "") : rest).replace(/^ai\s*(?=\S)|(?<=\S)\s*ai$/g, "").trim(); return bare || rest; };
/** 再去掉开头的动作：“写论文”找不到，就找“论文”。 */
const noun = (text: string) => text.length > 2 ? text.replace(/^[做写看读查改画拍出去学用跑装]/, "") : text;
const WEIGHT: Record<FindKind, number> = { pair: 9, page: 4, scene: 6, model: 3, tool: 5, test: 3, note: 4, method: 2, prompt: 2, way: 2, word: 1 };
/** 两个字两个字地切，用来对付整句话：“帮我做个 PPT 汇报”。 */
const pairsOf = (text: string) => (text.match(/[㐀-鿿]+/g) ?? []).flatMap(run => Array.from({ length: Math.max(0, run.length - 1) }, (_, index) => run.slice(index, index + 2)));
/** 太宽的词，光带着它说明不了要找什么。 */
const VAGUE = new Set(["模型", "手机", "数据", "接口", "本地", "离线", "学习", "文档", "公式", "应用", "生成", "内存", "deepseek"]);
const LOOSE = new Set(["怎么", "什么", "哪个", "一个", "可以", "一下", "这个", "那个", "帮我", "我想", "想要", "用什", "么做", "怎样", "如何", "一份", "一篇", "用哪"]);
/** 一条得几分，0 就是对不上。 */
function match(item: Find, query: string): number {
  const { title, other, loose, says, all } = cutOf(item), whole = squash(query), said = tidy(query).split(" ").filter(Boolean), plus = WEIGHT[item.k];
  if (!whole) return 0;
  if (title === whole) return 100 + plus;
  // 搜的是一件事，先给“该用哪个”；搜的是工具名，先给工具。装在自己电脑上的排在后面。
  if (other.includes(whole) || loose.includes(tidy(query))) return (item.k === "scene" ? 84 : item.k === "method" || item.k === "prompt" ? 52 : item.k === "tool" && !item.id ? 60 : 90) + plus;
  if (title.startsWith(whole)) return 80 + plus;
  if (title.includes(whole)) return 65 + plus;
  if (other.some(word => word.includes(whole))) return 50 + plus;
  // 话里带着一个认得的词：“生日贺卡”里有“贺卡”。
  if (other.some(word => word.length > (/^[a-z0-9]+$/.test(word) ? 3 : 1) && !VAGUE.has(word) && whole.includes(word))) return 42 + plus;
  if (said.length > 1 && said.every(word => all.includes(squash(word)))) return 40 + plus;
  if (whole.length > 1 && says.includes(whole)) return 38 + plus;
  const parts = [...new Set([...pairsOf(tidy(query)).filter(part => !LOOSE.has(part)), ...(tidy(query).match(/[a-z][a-z0-9.]{1,}/g) ?? [])])], hit = parts.filter(part => title.includes(part) || other.some(word => word.includes(part))).length;
  return parts.length && hit && hit >= Math.min(2, parts.length) ? 12 + hit / parts.length * 20 + plus : 0;
}
/** 先照原话找，再照去掉虚字的找，最后连动词也去掉；越往后分越低。 */
function score(item: Find, query: string): number {
  const heart = core(query), thing = noun(heart);
  return Math.max(match(item, query), heart && heart !== tidy(query) ? match(item, heart) - 3 : 0, thing !== heart ? match(item, thing) - 8 : 0);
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
