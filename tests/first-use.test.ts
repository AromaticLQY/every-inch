import assert from "node:assert/strict";
import test from "node:test";
import { PICKS } from "../content/picks.ts";
import { filled, partsOf } from "../src/lib/blanks.ts";
import { CATALOG } from "../content/catalog.ts";
import { calendar, dayOf } from "../src/lib/later.ts";
import { searchPrompts } from "../src/lib/prompt-search.ts";
import { promptShelf } from "../src/lib/prompts.ts";
import { emWidth, outline, radiusOf, SHAPES } from "../src/lib/shapes.ts";
import { detailOf, LEAD, ORDER, sameAsLead, things } from "../src/lib/things.ts";

test("积木：十三件事各有一块，全是凸的，没有重合的点", () => {
  assert.deepEqual(Object.keys(SHAPES).sort(), PICKS.map(item => item.slug).sort());
  for (const [slug, shape] of Object.entries(SHAPES)) {
    const points = outline(shape, 200);
    assert.ok(points.length >= 4, slug);
    points.forEach((point, index) => {
      const next = points[(index + 1) % points.length], after = points[(index + 2) % points.length];
      assert.ok(Math.hypot(point.x - next.x, point.y - next.y) > .2, `${slug} 有重合的点，会掉到地板下面`);
      assert.ok((next.x - point.x) * (after.y - next.y) - (next.y - point.y) * (after.x - next.x) >= -.5, `${slug} 凹进去了`);
      assert.ok(point.x > -.01 && point.x < 200.01 && point.y > -.01 && point.y < 200 * shape.h / shape.w + .01, `${slug} 出界`);
    });
    assert.doesNotMatch(radiusOf(shape), /NaN|undefined/);
  }
  assert.ok(emWidth("做 PPT") > emWidth("做") && emWidth("") === 0);
});
test("首页：每件事都有国内国外各一个，次数加起来一百；借来的盲测要说是借的", () => {
  const all = things();
  assert.deepEqual(all.map(item => item.slug), ORDER); assert.equal(all.length, PICKS.length);
  for (const item of all) {
    assert.equal(item.home.times + item.away.times, 100, item.slug); assert.ok(item.home.times > 0 && item.away.times > 0);
    assert.notEqual(item.home.product, item.away.product); assert.ok(LEAD[item.slug].fit.length > 8);
  }
});
test("首页：上半屏说用谁，下半屏先亮着的情况就接谁，有得接就不许断", () => {
  for (const thing of things()) {
    const detail = detailOf(thing.slug, CATALOG.products)!, first = detail.cases.find(item => item.id === detail.first)!;
    if (detail.cases.some(item => sameAsLead(item.pick, { home: thing.home }))) assert.ok(sameAsLead(first.pick, thing), `${thing.slug}：上面说 ${thing.home.product}，下面默认却是 ${first.say}`);
  }
});
test("首页：点开哪件事都有情况可选、有步骤可走，选了哪款就能去哪款", () => {
  for (const slug of ORDER) {
    const detail = detailOf(slug, CATALOG.products)!;
    assert.ok(detail.cases.some(item => item.id === detail.first), slug); assert.ok(detail.cases.length >= 3 && detail.steps.length >= 3 && detail.rescues.length > 0, slug);
    assert.ok(new Set(detail.cases.map(item => item.say)).size > 1, `${slug}：换了情况，答案得跟着变`);
    assert.ok(detail.steps.some(item => item.prompt), slug); assert.ok(Object.values(detail.open).every(url => url.startsWith("https://")), slug);
    assert.ok(detail.chat.every(name => detail.cases.some(item => item.pick === name))); assert.equal(detail.next.length, 2); assert.ok(!detail.next.some(item => item.slug === slug));
  }
  assert.equal(detailOf("nothing", CATALOG.products), null);
  assert.ok(ORDER.some(slug => detailOf(slug, CATALOG.products)!.cases.some(item => item.local)));
});
test("填空：填了的换掉，没填的和要粘贴的照原样留着", () => {
  const text = "帮我写一份【什么】。\n- 听众：【给谁看】\n\n材料：\n【粘贴材料】";
  assert.deepEqual(partsOf(text).flatMap(part => "at" in part ? [[part.at, part.name]] : []), [[0, "帮我写一份"], [1, "听众"]]);
  assert.equal(filled(text, ["周报", " "]), "帮我写一份周报。\n- 听众：【给谁看】\n\n材料：\n【粘贴材料】"); assert.equal(filled(text, []), text);
  for (const item of promptShelf()) assert.equal(filled(item.text, []), item.text, `${item.id} 不填就复制，要和原文一样`);
});
test("提示词：每件事都在，编号不重，搜得到也筛得动", () => {
  const all = promptShelf();
  assert.equal(new Set(all.map(item => item.id)).size, all.length); assert.equal(new Set(all.map(item => item.scene)).size, PICKS.length);
  assert.equal(all.length, PICKS.flatMap(item => item.steps.filter(step => step.prompt)).length);
  assert.ok(searchPrompts(all, "合同", null).every(item => `${item.label}${item.title}${item.text}`.includes("合同")) && searchPrompts(all, "合同", null).length > 0);
  assert.ok(searchPrompts(all, "", "check").every(item => item.use === "check")); assert.equal(searchPrompts(all, "不会有的词啊", null).length, 0);
  assert.equal(searchPrompts(all, "  PPT  ", null).length, searchPrompts(all, "ppt", null).length);
});
test("下次再做：周日约周一是明天，周一约的是下一个周一，月底不会跑到再下个月", () => {
  const on = (when: "tomorrow" | "monday" | "month", now: string) => { const day = dayOf(when, new Date(now)); return `${day.getMonth() + 1}-${day.getDate()} ${day.getHours()}`; };
  assert.equal(on("tomorrow", "2026-12-31T22:00:00"), "1-1 10"); assert.equal(on("monday", "2026-12-27T09:00:00"), "12-28 10"); assert.equal(on("monday", "2026-12-28T09:00:00"), "1-4 10"); assert.equal(on("month", "2026-01-31T09:00:00"), "2-28 10");
});
test("下次再做：日历文件每行不超过 75 个字节，逗号分号都转义", () => {
  const text = calendar({ title: "接着做 PPT：定大纲，再出初稿;别急", note: "停在第 2 步，提示词都在那一页。".repeat(4), url: "https://example.com/?do=deck", when: "tomorrow", now: new Date("2026-12-27T09:00:00Z") });
  for (const line of text.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  assert.match(text, /^BEGIN:VCALENDAR\r\n/); assert.match(text, /END:VCALENDAR/); assert.match(text.replace(/\r\n /g, ""), /定大纲，再出初稿\\;别急/);
  assert.equal((text.match(/BEGIN:VEVENT/g) ?? []).length, 1);
});
test("首页答案上的按钮：聊天的带走提示词，画图的带走轮到它的那一步，官网没登记的不放", () => {
  for (const item of things()) {
    const detail = detailOf(item.slug, CATALOG.products)!;
    for (const from of ["home", "away"] as const) {
      const quick = detail.quick[from], product = CATALOG.products.find(one => one.url === quick?.url);
      if (!quick) { assert.ok(!detail.open[item[from].product], `${item.label}：${item[from].product} 有官网，该有按钮`); continue; }
      assert.match(quick.url, /^https:\/\//); assert.equal(quick.url, detail.open[item[from].product]);
      if (product?.category === "AI 助手") assert.ok(quick.step !== null, `${item.label}：${item[from].product} 能聊天，要带上提示词`);
      if (quick.step !== null) assert.ok(detail.steps[quick.step].prompt);
    }
    assert.ok(detail.quick.home, `${item.label} 的国内那边总得点得开`);
  }
});
