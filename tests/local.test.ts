import { askOf } from "../src/lib/ask.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { LOCAL_FILES } from "../content/local.data.ts";
import { LOCAL_MODELS } from "../content/local.ts";
import { INDEX } from "../content/models.data.ts";
import { alongTape, answerFor, COMMON, fitOf, readPc, roomOf, STOPS, stopNear, type LocalRow, type Pc } from "../src/lib/local-fit.ts";
import { LEVELS, localRows, SQUEEZE } from "../src/lib/local.ts";

const row = (id: string, need: number, score: LocalRow["score"], active: number | null = null) => ({ id, name: id, need, score, active }) as LocalRow;
test("自己电脑：每一款都取到了大小，考过的都对得上成绩，命令指向对的地方", () => {
  assert.deepEqual(Object.keys(LOCAL_FILES).sort(), LOCAL_MODELS.map(item => item.id).sort(), "改了 content/local.ts 要重跑 npm run data:local");
  for (const item of LOCAL_MODELS) {
    const [bytes, parts] = LOCAL_FILES[item.id], shown = localRows.find(entry => entry.id === item.id)!;
    assert.ok(bytes > 1e9, item.id); assert.equal(parts > 1, item.split === true, item.id); assert.equal(shown.score !== null, Boolean(item.slug ?? item.exam), item.id);
    assert.match(shown.run.away, item.split ? /^llama serve -hf [\w./-]+:[\w-]+$/ : /^ollama run hf\.co\/[\w./-]+(:[\w-]+)?$/); if (shown.run.home) assert.match(shown.run.home, /^ollama run modelscope\.cn\//);
    if (item.foreignOnly) assert.equal(shown.run.home, null);
    // 没写成绩的，考试名单里也确实没有同名的，免得把考过的说成没考过。
    if (!shown.score) assert.ok(!INDEX.some(([name]) => name.replace(/[^a-z0-9.]/gi, "").toLowerCase() === item.name.replace(/[^a-z0-9.]/gi, "").toLowerCase()), `${item.name} 其实考过`);
  }
  assert.ok(SQUEEZE && SQUEEZE.full > SQUEEZE.small); assert.ok(LEVELS.length >= 3 && LEVELS.every((item, index) => !index || item.score > LEVELS[index - 1].score));
});
test("自己电脑：内存要给系统留一份，显存不用；差一点的说关掉别的软件", () => {
  assert.equal(roomOf("card", 16), 16); assert.equal(roomOf("mac", 16), 12); assert.equal(roomOf("plain", 2), 0);
  const item = row("a", 13, null); assert.equal(fitOf(item, "card", 16), "yes"); assert.equal(fitOf(item, "mac", 16), "tight"); assert.equal(fitOf(item, "mac", 12), "no");
});
test("自己电脑：先挑装得下里考得最高的；误差碰到的算并列；没一款考过就照实说", () => {
  const rows = [row("small", 3, null), row("mid", 7, [139, 137, 142]), row("best", 18, [155, 152, 157]), row("near", 20, [151, 149, 153], 30), row("huge", 600, [159, 158, 161])];
  const at = (gb: number, pc: Pc = "card") => answerFor(rows, pc, gb);
  assert.equal(at(24).pick!.id, "best"); assert.deepEqual(at(24).tied.map(item => item.id), ["near"]); assert.equal(at(24).quick, null); assert.equal(at(24, "mac").quick!.id, "near");
  assert.equal(at(6).pick!.id, "small"); assert.equal(at(6).tested, false); assert.deepEqual([at(6).next!.gb, at(6).next!.row.id], [8, "mid"]);
  assert.equal(at(512).next, null); assert.equal(answerFor([row("big", 90, null)], "mac", 8).pick, null);
});
test("自己电脑：每种电脑、每一档内存都有话说，推荐的一定装得下", () => {
  for (const pc of ["mac", "card", "plain"] as const) { for (const gb of STOPS) { const answer = answerFor(localRows, pc, gb); assert.ok(answer.pick, `${pc} ${gb}`); assert.equal(fitOf(answer.pick!, pc, gb), "yes"); if (answer.next) assert.ok(answer.next.gb > gb); } for (const gb of COMMON[pc]) assert.ok((STOPS as readonly number[]).includes(gb)); }
});
test("自己电脑：尺子上的位置来回换算不走样，地址乱写就用默认的", () => {
  for (const stop of STOPS) assert.equal(stopNear(alongTape(stop)), stop); assert.equal(stopNear(-20), STOPS[0]); assert.equal(stopNear(200), STOPS.at(-1));
  assert.deepEqual(readPc(askOf({ pc: "card", gb: "24" })), { pc: "card", gb: 24 }); assert.deepEqual(readPc(askOf({ pc: "toString", gb: "17" })), { pc: null, gb: 16 });
});
