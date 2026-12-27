import type { Commercial, Product } from "./domain.ts";
import { productOf } from "./tools.ts";

/** 列表和场景里用的短说法，细节看工具页。 */
export const RIGHTS: Record<Commercial, string> = { yes: "可以商用", yours: "内容归你，没找到商用限制", paid: "付费后可以商用", no: "协议写着非商用", unclear: "能不能商用没写清楚", unread: "协议没读到" };
/** 工具库里筛“能拿去商用”时，算哪几种。 */
export const USABLE: Commercial[] = ["yes", "yours", "paid"];

/** 细说的时候，先给一句结论；正文自己已经说了结论的，就不重复。 */
export const leadOf = (commercial?: Commercial): string | null => commercial && commercial !== "yours" && commercial !== "unread" ? RIGHTS[commercial] : null;

export interface Usage { label: string | null; text: string; href: string; commercial: Commercial; }
/** 场景里推荐的那一款，拿去商用会怎样。没收录、没核过的不说。 */
export function usageOf(name: string | null, products: Product[]): Usage | null {
  const product = name ? products.find(item => item.id === productOf(name)) : undefined;
  return product?.commercial && product.rights ? { label: leadOf(product.commercial), text: product.rights, href: `/tools/${product.slug}#facts-title`, commercial: product.commercial } : null;
}
/** 接活之前要看的：一个场景推荐过的工具，按能不能商用分开。 */
export function sortByRights(names: (string | null)[], products: Product[]): { label: string; ok: boolean; items: { name: string; href: string }[] }[] {
  const seen = new Set<string>(), groups: [string, boolean, Commercial[]][] = [["可以商用，或者内容归你", true, ["yes", "yours"]], ["付费后可以商用", true, ["paid"]], ["协议写着非商用", false, ["no"]], ["没写清楚，或者我们没读到", false, ["unclear", "unread"]]];
  const known = names.flatMap(name => { const product = name ? products.find(item => item.id === productOf(name)) : undefined; if (!product?.commercial || seen.has(product.id)) return []; seen.add(product.id); return [product]; });
  return groups.map(([label, ok, kinds]) => ({ label, ok, items: known.filter(item => kinds.includes(item.commercial!)).map(item => ({ name: item.name, href: `/tools/${item.slug}#facts-title` })) })).filter(group => group.items.length > 0);
}
