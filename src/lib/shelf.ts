import { BOARDS } from "../../content/boards.ts";
import { isBar } from "./boards.ts";
import type { Product } from "./domain.ts";
import type { ScenePick } from "./picks.ts";
import { RIGHTS, USABLE } from "./rights.ts";
import type { ShelfLine } from "./shelf-match.ts";
import { productOf } from "./tools.ts";

/** 这款工具没有哪条推荐选它，但在哪件事里和同类比过条款。 */
export const besideOf = (picks: ScenePick[], productId: string): ScenePick | undefined => picks.some(pick => pick.conditions.some(item => item.pick !== null && productOf(item.pick) === productId)) ? undefined : picks.find(pick => pick.shelf?.rows.some(row => productOf(row.name) === productId));
/** 一件事里大家常问的几款，放一起比条款。能不能商用从工具库里取，免得两处说法不一样。 */
export function termsOf(pick: ScenePick, products: Product[]): { lines: ShelfLine[]; from: string; to: string } | null {
  if (!pick.shelf) return null;
  const known = pick.shelf.rows.map(row => { const product = products.find(item => item.id === productOf(row.name)); if (!product?.commercial) throw new Error(`工具库里没有 ${row.name}`); return { row, product, commercial: product.commercial }; });
  const boards = BOARDS[pick.slug] ?? [], days = known.map(item => item.product.pricingCheckedAt!).sort();
  return {
    from: days[0], to: days.at(-1)!,
    lines: known.map(({ row, product, commercial }) => ({
      name: row.name, href: `/tools/${product.slug}#facts-title`, free: row.free, data: row.data,
      tested: boards.some(board => isBar(board) ? board.rows.some(item => item.name === row.name) : board.cols.includes(row.name)),
      sell: { mark: USABLE.includes(commercial) ? "yes" : commercial === "no" ? "no" : "unsaid", say: RIGHTS[commercial] },
    })),
  };
}
