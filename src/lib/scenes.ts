import type { ExplorerScene } from "../components/explorer.tsx";
import { BOARDS } from "../../content/boards.ts";
import { blindBoards, withBlind } from "./blind.ts";
import { crossCheck } from "./cross-check.ts";
import type { Product } from "./domain.ts";
import { strengthText, type ScenePick } from "./picks.ts";
import { usageOf } from "./rights.ts";

/** 先选中最常见、图又最好懂的那一种；没写的用第一种。 */
const FIRST: Record<string, string> = { deck: "rush", feeling: "image" };
export const firstOf = (pick: ScenePick) => pick.conditions.find(item => item.id === FIRST[pick.slug]) ?? pick.conditions[0];
/** 把一个场景压成对比那一块要用的部分，长提示词不跟着下发。 */
export function toScene(raw: ScenePick, products: Product[]): ExplorerScene {
  const pick = withBlind(raw);
  return {
    slug: pick.slug, title: pick.title, short: pick.short, chooseTitle: pick.chooseTitle, first: firstOf(pick).id, conditions: pick.conditions, boards: [...blindBoards(raw), ...(BOARDS[pick.slug] ?? [])],
    evidence: pick.evidence.map(({ id, name, testedAt, grade }) => ({ id, name, testedAt, grade })),
    checks: Object.fromEntries(pick.conditions.map(item => [item.id, { strength: strengthText(item, pick.evidence), blind: crossCheck(pick.slug, item.pick), usage: usageOf(item.pick, products) }])),
  };
}
