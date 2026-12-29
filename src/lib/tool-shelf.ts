import { PICKS } from "../../content/picks.ts";
import { placeText, standing } from "./arena.ts";
import { isFree } from "./choose.ts";
import type { Catalog, Product } from "./domain.ts";
import { profile } from "./history.ts";
import { choicesFor } from "./picks.ts";
import { priceLead } from "./price-lead.ts";
import { USABLE } from "./rights.ts";
import { PRODUCT_ALIASES } from "./search.ts";
import { besideOf } from "./shelf.ts";
import type { ToolLine } from "./tool-line.ts";
import { isAway } from "./tools.ts";

export const GROUPS = [
  { id: "chat", title: "聊天、写东西、读材料", has: ["AI 助手"] },
  { id: "office", title: "做汇报和文档", has: ["办公助手", "协作文档"] },
  { id: "picture", title: "画图、视频和排版", has: ["画图和视频", "视觉设计", "视觉解释"] },
  { id: "local", title: "收资料，自己电脑上跑", has: ["材料研究", "资料收藏", "本地表格", "本地脚本"] },
];
/** 第一句带数字的话，去掉括号里的细账。一个数字都没有的，取第一句，说清楚为什么没有。 */
const cheapest = (pricing: string) => priceLead(pricing.split("。").find((part, _, all) => /\d/.test(part) || !all.some(one => /\d/.test(one))) ?? "").replace(/（.*?）/g, "");
/** 把工具库里的一款，压成列表里一行要用的。 */
export function toLine(product: Product): ToolLine {
  const board = standing(product.id), results = board ? profile(board.org, board.only) : [], best = results[0], seen = new Set<string>(), first = (item: typeof best) => item.home && !item.row.top ? `国内第 ${item.home}` : `第 ${placeText(item.row)}`;
  const uses = choicesFor(PICKS, product.id).map(({ slug, id, label }) => ({ slug, id, label, short: PICKS.find(pick => pick.slug === slug)!.short }));
  return {
    id: product.id, slug: product.slug, name: product.name, aka: [...(PRODUCT_ALIASES[product.id] ?? []), product.category].join(" "), group: GROUPS.find(group => group.has.includes(product.category))?.id ?? GROUPS.at(-1)!.id, summary: product.summary, home: !isAway(product.name), free: isFree(product.pricing), price: isFree(product.pricing) ? "" : cheapest(product.pricing),
    sell: !product.commercial || !["paid", "no"].includes(product.commercial) ? USABLE.includes(product.commercial ?? "unread") ? "yes" : "unknown" : product.commercial as "paid" | "no",
    uses: uses.map(item => ({ ...item, more: seen.has(item.slug) || (seen.add(item.slug), false) })), beside: besideOf(PICKS, product.id)?.slug ?? null, best: best ? { label: best.sheet.test.label, place: first(best), test: best.sheet.test.id } : null,
  };
}
/** 国内的在前；同样是国内的，被选中的事多的在前。 */
export const shelfOf = (catalog: Catalog): ToolLine[] => catalog.products.map(toLine).sort((a, b) => Number(b.home) - Number(a.home) || b.uses.length - a.uses.length || a.name.localeCompare(b.name, "zh-CN"));
