import { anySheet } from "./all-boards.ts";
import { bestOfEach, chance, dateText, glue, joinNames, owns, place, standing, type Placed } from "./arena.ts";
import type { BarBoard } from "./boards.ts";
import type { BlindProof, PickEvidence, ScenePick } from "./picks.ts";
import { productOf } from "./tools.ts";

const DATASET = "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset";
const SHOWN = 6;
/** 这条推荐靠哪张榜、在谁里面比。数据一更新，名次跟着变。 */
export function blindRows(proof: BlindProof): Placed[] { const sheet = anySheet(proof.test); return sheet ? place(bestOfEach(proof.pool === "home" ? sheet.entries.filter(item => item.home) : sheet.entries)) : []; }
const mine = (name: string, rows: Placed[]) => { const who = standing(productOf(name) ?? ""); return who ? rows.find(row => owns(row, who.org, who.only)) : undefined; };

/** 说“盲测第一梯队”的，现在还在不在。榜单每周在动，靠测试守着。 */
export function checkBlind(pick: ScenePick): string[] {
  return pick.conditions.flatMap(item => {
    if (item.strength !== "blind") return item.blind ? [`${pick.slug}：${item.label} 写了盲测出处，却没标成盲测`] : [];
    if (!item.blind || !item.pick) return [`${pick.slug}：${item.label} 说是盲测，没写哪一项或选谁`];
    const row = mine(item.pick, blindRows(item.blind));
    return !row ? [`${pick.slug}：${item.label} 选的 ${item.pick} 没上“${item.blind.test}”这张榜`] : row.top ? [] : [`${pick.slug}：${item.label} 选的 ${item.pick} 掉出第一梯队了，现在排 ${row.from}–${row.to}`];
  });
}

/** 图底下地方小：日期尾巴和“用多大力气”不写，表里有全名。 */
const brief = (model: string) => model.replace(/\s*\([^)]*\)$/, "").replace(/-20\d{6}$/, "").replace(/-preview$/i, "");
const idOf = (proof: BlindProof) => `blind-${proof.test}-${proof.pool}`;
/** 把用到的盲测补成依据和图。数从榜上现取，内容文件里不抄名次。 */
export function withBlind(pick: ScenePick): ScenePick {
  const proofs = proofsOf(pick), seen = new Set<string>(), extra: PickEvidence[] = proofs.flatMap(({ test }) => {
    const sheet = anySheet(test); if (!sheet || seen.has(test)) return []; seen.add(test);
    return [{ id: `blind-${test}`, name: `Arena ${sheet.test.label}`, grade: "blind" as const, url: DATASET, testedAt: sheet.date, kind: "external" as const, how: `${sheet.test.asks}，${sheet.test.how === "vote" ? "两份匿名答案，真人挑更好的那份" : "看真人用它干活时做成了没有"}，这一期榜上 ${sheet.total} 款`, limit: sheet.test.blind }];
  });
  return { ...pick, conditions: pick.conditions.map(item => item.blind ? { ...item, evidence: [...item.evidence, `blind-${item.blind.test}`] } : item), evidence: [...pick.evidence, ...extra] };
}
function proofsOf(pick: ScenePick): BlindProof[] { return [...new Map(pick.conditions.flatMap(item => item.blind ? [[idOf(item.blind), item.blind] as const] : [])).values()]; }
export function blindBoards(pick: ScenePick): BarBoard[] {
  return proofsOf(pick).flatMap(proof => {
    const sheet = anySheet(proof.test), rows = blindRows(proof); if (!sheet || sheet.test.how !== "vote" || rows.length < 2) return [];
    const on = pick.conditions.filter(item => item.blind && idOf(item.blind) === idOf(proof)), names = on.flatMap(item => item.pick ?? []), tops = rows.filter(row => row.top);
    // 并列的多，只画前六名；选中的那款一定要在图里。
    const shown = rows.slice(0, SHOWN); for (const name of names) { const row = mine(name, rows); if (row && !shown.includes(row)) shown.splice(-1, 1, row); }
    return [{ kind: "bar", id: idOf(proof), label: `${sheet.test.label}${proof.pool === "all" ? "（含国外）" : ""}`, say: `${sheet.test.label}：和第一名对上，真人挑它的机会`, evidence: `blind-${proof.test}`, on: on.map(item => item.id), max: 60, unit: "%", top: tops.map(row => row.product),
      note: `${proof.pool === "home" ? "只比国内直接能用的。" : ""}第一名自己记 50。${tops.length > 1 ? `${glue("误差算进去，", tops.length > 4 ? `${tops.slice(0, 3).map(row => row.product).join("、")}` : joinNames(tops.map(row => row.product)), tops.length > 4 ? `等 ${tops.length} 家分不出高下` : "分不出高下")}。` : glue("误差算进去，", tops[0].product, "还是单独第一。")}数据到 ${dateText(sheet.date)}。`,
      rows: shown.map(row => ({ name: row.product, value: chance(row.score, rows[0].score), sub: brief(row.model) })) } satisfies BarBoard];
  });
}
