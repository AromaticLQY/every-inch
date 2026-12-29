import { CRITIC } from "../../content/crew.ts";
import { anySheet } from "./all-boards.ts";
import { bestOfEach, keyOf, place, placeText, standing } from "./arena.ts";
import { isFree } from "./choose.ts";
import { CHAT, type Benches, type CrewSide, type Member } from "./crew.ts";
import type { Product } from "./domain.ts";
import { isAway, productOf } from "./tools.ts";

export const productNamed = (name: string, products: Product[]) => products.find(item => item.id === productOf(name));
export const member = (name: string, product: Product | undefined, when: string, because?: string): Member => ({ name, org: (product && standing(product.id)?.org) ?? product?.id ?? name, when, ...(because && { because }), ...(product && { url: product.url }), free: product ? isFree(product.pricing) : null });

/** 一项盲测里能请来的：先是和第一名分不出高下的，不够三家再往下补。没核过价钱和协议的不请。 */
function bench(test: string, side: CrewSide, products: Product[]): Member[] {
  const sheet = anySheet(test); if (!sheet) return [];
  const rows = place(bestOfEach(side === "home" ? sheet.entries.filter(row => row.home) : sheet.entries)).filter(row => row.home === (side === "home") && !row.unsure);
  const known = rows.flatMap(row => { const product = products.find(item => item.id === keyOf(row.org, row.product)); return product && product.commercial !== "unread" ? [{ row, one: member(product.name, product, `“${sheet.test.label}”盲测${side === "home" ? "国内" : ""}第 ${placeText(row)}`) }] : []; });
  return known.filter(({ row }, index) => row.top || index < 3).slice(0, 5).map(item => item.one);
}
/** 国外也能用的时候，国内的照样排在后面让人挑。 */
export function benchesOf(products: Product[]): Benches {
  return Object.fromEntries([...new Set([CHAT, ...Object.values(CRITIC)])].map(test => { const home = bench(test, "home", products); return [test, { home, away: [...bench(test, "away", products), ...home] }]; }));
}
/** 用了这一款，该换哪一家来挑错。同一家的不算换；用国内的就换国内的，不逼人去注册国外的。 */
export function criticFor(slug: string, name: string | null, products: Product[]): Member | null {
  const org = name ? member(name, productNamed(name, products), "").org : null;
  return bench(CRITIC[slug] ?? CHAT, name && isAway(name) ? "away" : "home", products).find(item => item.org !== org) ?? null;
}
