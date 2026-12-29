import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG } from "../content/catalog.ts";
import { HANDS, SOFT } from "../content/crew.ts";
import { PICKS } from "../content/picks.ts";
import { accountsOf, castOf, memberAt, seatsOf, type CrewSide } from "../src/lib/crew.ts";
import { crews } from "../src/lib/crew-data.ts";
import { benchesOf, criticFor } from "../src/lib/critic.ts";
import { examQuestion } from "../src/lib/exam.ts";
import { detailOf } from "../src/lib/things.ts";

const all = crews(CATALOG.products), benches = benchesOf(CATALOG.products), sides: CrewSide[] = ["home", "away"];
test("每件事的每一步，都写了做完该交出什么", () => {
  for (const pick of PICKS) assert.equal(HANDS[pick.slug]?.length, pick.steps.length, pick.slug);
  assert.deepEqual(Object.keys(HANDS).sort(), PICKS.map(item => item.slug).sort());
  for (const key of Object.keys(SOFT)) { const [slug, at] = key.split(":"); assert.ok(PICKS.find(item => item.slug === slug)?.steps[Number(at) - 1], key); }
});
test("挑错的和动手的不是同一家；只用国内的时候，一个国外的都不出现", () => {
  for (const crew of all) for (const side of sides) for (const lead of crew.picks[side]) {
    const cast = castOf(seatsOf(crew, benches, side), { pick: lead.name }), where = `${crew.slug} ${side} ${lead.name}`;
    assert.equal(cast.pick?.name, lead.name, where); assert.ok(cast.swap && cast.swap.org !== lead.org, where); assert.ok(cast.chat, where);
    for (const leg of crew.legs) { const one = memberAt(leg, cast); if (leg.duty !== "self" && leg.duty !== "soft") assert.ok(one?.url?.startsWith("https://"), `${where} ${leg.title}`); }
  }
  const foreign = /ChatGPT|Claude|Gemini|Midjourney|Canva|Gamma/;
  for (const crew of all) { const seats = seatsOf(crew, benches, "home"); assert.ok(![...seats.pick, ...seats.chat, ...seats.swap].some(item => foreign.test(item.name)), crew.slug); }
});
test("能少注册一个就少一个；地址里写了不认识的、同一家的，都不照办", () => {
  const deck = all.find(item => item.slug === "deck")!, seats = seatsOf(deck, benches, "home"), usual = castOf(seats);
  assert.equal(usual.chat?.org, usual.pick?.org); assert.equal(accountsOf(deck, usual).length, 2);
  assert.equal(castOf(seats, { pick: "不存在" }).pick?.name, usual.pick?.name); assert.notEqual(castOf(seats, { swap: usual.pick!.name }).swap?.org, usual.pick?.org);
});
test("首页、场景页、怎么搭配三处，说的是同一个挑错的", () => {
  for (const crew of all) for (const item of detailOf(crew.slug, CATALOG.products)!.cases) {
    const critic = criticFor(crew.slug, item.pick, CATALOG.products)?.name ?? null; assert.equal(item.swap, critic);
    const side = sides.find(name => crew.picks[name][0]?.name === item.pick); if (side) assert.equal(castOf(seatsOf(crew, benches, side)).swap?.name, critic, `${crew.slug} ${item.id}`);
  }
});
test("考题：表格题都画得成表，删几行和标准答案一致；带编号的材料一条一行", () => {
  const csv = CATALOG.suites.find(item => item.slug === "csv-clean")!;
  for (const item of csv.cases) { const { table } = examQuestion(item), gold = JSON.parse(item.expected) as { removedDuplicates: number; inputRows: number }; assert.ok(table, item.title); assert.equal(table.rows.length, gold.inputRows); assert.equal(table.rows.filter(row => row.drop).length, gold.removedDuplicates); }
  assert.equal(examQuestion(csv.cases[3]).table!.rows[0].cells[0], "A,1");
  for (const suite of CATALOG.suites.filter(item => item !== csv)) for (const item of suite.cases) { const { lines, table } = examQuestion(item); assert.equal(table, null); assert.ok(lines.length && lines.every(line => line.text), item.title); }
  assert.deepEqual(examQuestion(CATALOG.suites.find(item => item.slug === "interview-proposal")!.cases[0]).lines.map(line => line.code), ["L01", "L02", "L03"]);
});
