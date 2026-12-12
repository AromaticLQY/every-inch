import { test } from "node:test";
import assert from "node:assert/strict";
import { compareSelectionCountIssue, resolveCompareSelection } from "../src/lib/compare-selection.ts";
import type { EvaluationSuite } from "../src/lib/domain.ts";

const suite = {
  version: 2,
  candidates: ["a", "b", "c", "d", "e"].map((id) => ({
    id: `candidate-${id}`,
    productId: `product-${id}`,
    label: id,
    entry: "browser",
    plan: "未指定套餐",
    version: "unknown",
    region: "未测试",
    settings: "待记录",
  })),
} as EvaluationSuite;

test("first visit starts with two candidates within this protocol", () => {
  const selection = resolveCompareSelection(suite, {});
  assert.equal(selection.error, null);
  assert.deepEqual(selection.ids, ["candidate-a", "candidate-b"]);
});
test("explicitly submitting no candidates never silently repopulates defaults", () => {
  const selection = resolveCompareSelection(suite, { submitted: true });
  assert.equal(selection.selected.length, 0);
  assert.match(selection.error ?? "", /2–4/);
});
test("foreign candidates and old protocol versions are refused", () => {
  assert.match(
    resolveCompareSelection(suite, {
      products: ["candidate-a", "foreign-candidate"],
    }).error ?? "",
    /不属于/,
  );
  assert.match(
    resolveCompareSelection(suite, { protocol: "1" }).error ?? "",
    /版本已变化/,
  );
});
test("product aliases map only to candidates in this protocol and deduplicate", () => {
  const selection = resolveCompareSelection(suite, {
    products: "product-a,candidate-a,product-b",
  });
  assert.equal(selection.error, null);
  assert.deepEqual(selection.ids, ["candidate-a", "candidate-b"]);
});
test("more than four objects is not a usable comparison", () => {
  const selection = resolveCompareSelection(suite, {
    products: suite.candidates.map((item) => item.id),
  });
  assert.match(selection.error ?? "", /2–4/);
});
test("picker and server use the same admissible selection count", () => {
  for (let count=0;count<=5;count++) {
    const selection=resolveCompareSelection(suite,{submitted:true,products:suite.candidates.slice(0,count).map(candidate=>candidate.id)});
    assert.equal(compareSelectionCountIssue(count),selection.error);
  }
});
