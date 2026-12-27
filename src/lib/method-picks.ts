import { METHOD_KITS, type MethodKit } from "../../content/kits.ts";
import { PICKS } from "../../content/picks.ts";
import { front, keyOf, type Placed } from "./arena.ts";
import type { Catalog, Method, Product } from "./domain.ts";
import { strengthText } from "./picks.ts";
import { sortByRights } from "./rights.ts";

export interface MethodPick {
  kit: MethodKit; /** 主活先试谁：国内的、国外的。 */ home: Placed[]; away: Placed[];
  /** 拿到提示词以后，直接打开哪几个。 */ open: { name: string; url: string }[];
  /** 场景里点过名的情况，结论有多硬一起带上。 */ cases: { href: string; label: string; answer: string; strength: string }[];
  /** 拿去商用要留意的。 */ wary: { label: string; items: { name: string; href: string }[] }[];
}
const productFor = (row: Placed, products: Product[]) => products.find(item => item.id === keyOf(row.org, row.product));

/** 一个方法该用哪个 AI。名字不写死，按主活对应的那项盲测算；没配过的方法返回 null。 */
export function methodPick(id: string, products: Product[]): MethodPick | null {
  const kit = METHOD_KITS[id], main = kit?.roles[0].ability;
  if (!kit || !main) return null;
  // 既然分不出高下，就把协议读到了的排前面，没读到的、没收进工具库的往后放。
  const read = (row: Placed) => { const product = productFor(row, products); return Boolean(product && product.commercial !== "unread"); };
  const usable = (rows: Placed[]) => [...rows.filter(read), ...rows.filter(row => !read(row))];
  const home = usable(front(main, true)), away = usable(front(main, false)), tests = kit.roles.flatMap(role => role.ability ?? []);
  const first = (rows: Placed[]) => rows.filter(read).map(row => productFor(row, products)!)[0];
  const named = tests.flatMap(test => [...front(test, true), ...front(test, false)]), missing = [...new Map(named.filter(row => !productFor(row, products)).map(row => [row.org, { name: row.product, href: `/tools/${row.org}` }])).values()];
  return {
    kit, home, away,
    open: [first(home), first(away)].flatMap(item => item ? [{ name: item.name, url: item.url }] : []),
    cases: (kit.cases ?? []).flatMap(([slug, condition]) => { const pick = PICKS.find(item => item.slug === slug), item = pick?.conditions.find(entry => entry.id === condition); return pick && item ? [{ href: `/picks/${slug}?for=${condition}`, label: item.label, answer: item.pick ?? item.instead!, strength: strengthText(item, pick.evidence) }] : []; }),
    wary: [...sortByRights(named.map(row => row.product), products).filter(group => !group.ok).map(({ label, items }) => ({ label, items })), ...(missing.length ? [{ label: "价钱和协议都还没核", items: missing }] : [])],
  };
}
/** 工具页要用：方法里写到它的，加上按盲测该先试它的。 */
export const methodsFor = (catalog: Catalog, product: string): Method[] => catalog.methods.filter(item => { if (item.productIds.includes(product)) return true; const pick = methodPick(item.id, catalog.products); return Boolean(pick && [...pick.home, ...pick.away].some(row => keyOf(row.org, row.product) === product)); });
