import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG } from "../content/catalog.ts";
import { METHOD_LOG } from "../content/method-log.ts";
import { PICKS } from "../content/picks.ts";
import { PLANS } from "../content/plans.ts";
import { place, type Entry } from "../src/lib/arena.ts";
import { issuesOf } from "../src/lib/history.ts";
import { notes, savingOf, shifts, startOf, yearly } from "../src/lib/notes.ts";
import { adviceOf, campOf, holdLine, real, steadyFor, turnLine } from "../src/lib/steady.ts";
import { detailOf, LEAD } from "../src/lib/things.ts";

const entry = (product: string, score: number, near = 5): Entry => ({ model: product, org: product, product, company: product, home: true, score, low: score - near, high: score + near, votes: 0 });
test("换人只数分最高的那家；挨得近的换手，记成没拉开差距", () => {
  const side = campOf([place([entry("甲", 100), entry("乙", 95)]), place([entry("乙", 101), entry("甲", 99)]), place([entry("丙", 150), entry("乙", 101), entry("甲", 99)]), place([entry("丙", 150), entry("甲", 101)])]);
  assert.equal(side.turns, 2); assert.equal(side.close, 1); assert.equal(real(side), 1); assert.equal(side.issues, 4);
  const [first] = side.rows; assert.deepEqual([first.product, first.held], ["丙", 2]);
  assert.deepEqual(side.rows.find(item => item.org === "乙")!.cells, ["tied", "first", "behind", "none"]);
});
test("守得最久的那家要是刚掉下来，不能还说它最稳", () => {
  const old = place([entry("甲", 150), entry("乙", 100)]), side = campOf([old, old, old, place([entry("乙", 150), entry("甲", 100)])]);
  assert.match(holdLine(side), /甲守了 3 期，最近落到后面了，现在靠前的是乙/); assert.match(adviceOf(side), /按月/); assert.doesNotMatch(holdLine(campOf([old, old])), /落到后面/);
});
test("十三件事都看得到一年里谁最稳，格数和期数对得上", () => {
  for (const pick of PICKS) {
    const list = steadyFor(pick.slug, LEAD[pick.slug].test); assert.equal(list[0]?.sheet.test.id, LEAD[pick.slug].test, `${pick.slug} 和首页看的不是同一项`);
    for (const item of list) for (const side of [item.home, item.away]) {
      assert.equal(item.dates.length, issuesOf(item.sheet).length); assert.ok(side.close <= side.turns);
      for (const row of side.rows) { assert.equal(row.cells.length, item.dates.length); assert.equal(row.held, row.cells.filter(cell => cell === "first" || cell === "tied").length); assert.ok(row.firsts <= row.held && row.held <= side.issues); }
      assert.equal(side.rows.reduce((sum, row) => sum + row.firsts, 0), side.issues, `${pick.slug} 每期只有一家分最高`);
      if (side.rows.length) for (const text of [turnLine(item, side === item.home), holdLine(side), adviceOf(side)]) assert.ok(text && !/undefined|NaN|，，|  /.test(text), text);
    }
    assert.match(detailOf(pick.slug, CATALOG.products)!.steady!, /榜首/);
  }
});
test("年费那篇：月价年价和价格说明里写的一致，起算的月份没算错", () => {
  for (const plan of PLANS) {
    const text = CATALOG.products.find(item => item.name === plan.product)!.pricing, has = (value: number) => new RegExp(`(?<!\\d)${value}(?!\\d)`).test(text);
    assert.ok(has(plan.month), `${plan.product} 月付 ${plan.month}`); assert.ok(has(plan.year) || has(plan.year / 12) || (/便宜两成/.test(text) && plan.year === plan.month * 12 * .8), `${plan.product} 年付 ${plan.year}`);
    const start = startOf(plan); assert.ok(start * plan.month > plan.year && (start - 1) * plan.month <= plan.year, plan.product); assert.ok(savingOf(plan) > 0);
  }
  const { usual, low, high } = yearly(); assert.ok(usual >= 9 && usual <= 12 && low < high);
  const shift = shifts(); assert.ok(shift.list.length >= 9 && shift.real < shift.turns);
  assert.ok(shift.real * 2 <= shift.turns, "真拉开差距的要是过了半，“不必跟着换”就站不住了，得改文章");
  assert.match(notes().find(item => item.id === "yearly")!.answer, new RegExp(`换了 ${shift.turns} 次`));
});
test("规矩的改动记录：新的在上面，每条都写了为什么", () => {
  assert.deepEqual(METHOD_LOG.map(item => item.date), METHOD_LOG.map(item => item.date).toSorted().reverse()); assert.ok(METHOD_LOG.every(item => item.what && item.why && /^2026-\d\d-\d\d$/.test(item.date)));
});
