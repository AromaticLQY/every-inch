import assert from "node:assert/strict";
import test from "node:test";
import { priceLead } from "../src/lib/price-lead.ts";
import { CATALOG } from "../content/catalog.ts";

test("价钱那一句短到一眼看完，括号里的逗号不断句，而且是原话", () => {
  assert.equal(priceLead("有免费版：日常文字聊天不限次，传文件、画图有次数限制。付费分三档。"), "有免费版：日常文字聊天不限次");
  assert.equal(priceLead("连续包月：黄金 58 元（每月 660，灵感值），铂金 234 元，钻石 586 元。"), "连续包月：黄金 58 元（每月 660，灵感值）");
  for (const product of CATALOG.products) { const lead = priceLead(product.pricing); assert.ok(product.pricing.startsWith(lead) && [...lead].length <= 30, `${product.name}：${lead}`); }
});
