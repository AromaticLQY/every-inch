import assert from "node:assert/strict";
import test from "node:test";
import { board, citesOf, dedupe, isRun, labVerdict, lookalikes, questionOf, readRuns, readTable, scoreLab, taskOf, type LabRun } from "../scripts/lab/score.ts";
import { LAB_RUNS, LAB_TASKS, MEETING_ITEMS, MEETING_OUTS } from "../scripts/lab/tasks.ts";

const meeting = taskOf("meeting"), orders = taskOf("orders");
const ROWS = [
  ["写邀请函初稿", "小陈", "周四中午", "无", "L05、L41"],
  ["打电话催三家搭建公司的报价", "老顾", "明天下午", "三家都没回", "L09 L10"],
  ["把海报尺寸发到群里", "唐可", "今晚", "印刷厂在等", "L14"],
  ["订 120 份茶歇", "待确认", "没说", "没人接", "L22、L24"],
  ["更新客户名单", "陈姐", "周五下班前", "等阿哲标完离职的客户", "L27、L29"],
  ["标出名单里离职的客户", "阿哲", "明天中午前", "无", "L28"],
  ["选礼品，出两个方案", "唐可", "周四", "每份不超过 80 块", "L31、L33"],
  ["找摄影师并定人", "唐可", "下周二之前", "无", "L35、L36、L37"],
  ["写主持稿", "周敏", "没说", "等邀请函定稿", "L38"],
  ["去现场试投影机", "阿哲", "16 号上午", "无", "L40"],
  ["量舞台的宽度", "阿哲", "16 号上午", "无", "L40"],
  ["把上半年的发票补齐", "待确认", "月底前", "不清楚在谁那儿", "L45、L47"],
];
const PENDING = "还没定的事\n- 海报要不要换风格（L11、L12）\n- 要不要扫码签到（L16、L18）\n- 大巴由谁订，小吴本人不在（L20、L21）\n- 活动后一起吃饭（L48、L49）";
const write = (rows: string[][], rest = PENDING, header = ["要做的事", "负责人", "截止时间", "卡在哪", "出处"]) => `| ${header.join(" | ")} |\n| --- | --- | --- | --- | --- |\n${rows.map(row => `| ${row.join(" | ")} |`).join("\n")}\n\n${rest}`;
const change = (index: number, cells: Record<number, string>) => ROWS.map((row, i) => i === index ? row.map((cell, at) => cells[at] ?? cell) : row);
const wrong = (answer: string, task = meeting) => scoreLab(task, answer).points.filter(item => !item.ok);

test("会议：标准答案拿满分，从网页上选中复制的表格也认", () => {
  const score = scoreLab(meeting, write(ROWS));
  assert.deepEqual(score.points.filter(item => !item.ok), []);
  assert.equal(score.of, 24); assert.equal(score.extra.length, 0);
  const tabs = [["要做的事", "负责人", "截止时间", "卡在哪", "出处"], ...ROWS].map(row => row.join("\t")).join("\n");
  assert.equal(scoreLab(meeting, `好的，整理如下：\n${tabs}\n\n**${PENDING}**`).got, 24);
  assert.equal(scoreLab(meeting, write(ROWS.map(row => [`**${row[0]}**`, row[1], row[2], row[3], row[4]]))).got, 24);
});
test("会议：每个坑踩进去，只扣那一处，并说清它写了什么", () => {
  const old = wrong(write(change(0, { 2: "周三", 4: "L05" })));
  assert.deepEqual(old.map(item => item.label), ["邀请函初稿，周三改成周四中午", "改过口的，前后两段都标上"]);
  assert.match(old[0].why!, /周四中午.*“周三”/);
  assert.match(wrong(write(change(7, { 1: "老顾" })))[0].why!, /唐可.*“老顾”/);
  assert.equal(wrong(write(change(3, { 1: "阿哲" })))[0].label, "订茶歇，没人接");
  assert.match(wrong(write(change(6, { 0: "选礼品，出三个方案" })))[0].why!, /两个方案/);
  assert.equal(wrong(write(change(4, { 3: "无" })))[0].group, "别的要求");
  assert.equal(wrong(write(change(8, { 2: "周四" })))[0].label, "写主持稿");
});
test("会议：不该进表的进了表要扣，漏写还没定的也要扣", () => {
  for (const [row, label] of [[["联系直播平台", "阿哲", "下周一", "无", "L26"], "联系直播平台"], [["订接送大巴", "小吴", "没说", "无", "L20"], "订大巴"], [["寄回场地合同", "阿哲", "没说", "无", "L03"], "场地合同"]] as const) assert.deepEqual(wrong(write([...ROWS, [...row]])).map(item => item.label), [label]);
  assert.deepEqual(wrong(write(ROWS, PENDING.replace(/.*吃饭.*/, ""))).map(item => item.label), ["会后聚餐"]);
});
test("会议：两件事写成一行只算一件，多写的事只提醒不扣分", () => {
  const merged = ROWS.filter((_, index) => index !== 10).map(row => row[0] === "去现场试投影机" ? ["试投影机，顺便量舞台宽度", ...row.slice(1)] : row);
  assert.deepEqual(wrong(write(merged)).map(item => item.why), ["和别的事写在一行里了"]);
  const more = scoreLab(meeting, write([...ROWS, ["准备名牌", "周敏", "没说", "无", "L01"]]));
  assert.equal(more.got, 24); assert.deepEqual(more.extra, ["准备名牌"]);
});
test("会议：写法不同、意思一样的都算对", () => {
  const loose = [["邀请函初稿（1 页以内）", "小陈", "周四中午（原定周三）", "—", "L05→L41"], ["向三家搭建公司催报价", "老顾", "明天下午", "", "L08-L10"], ROWS[2], ["订茶歇（120份）", "待确认（阿哲说排满了）", "未说明", "没人认领", "L22-L24"], ["更新客户名单（等离职的标完）", "陈姐", "周五下班前", "等阿哲标完", "L27、L29"], ROWS[5], ["礼品方案 2 个", "唐可", "周四", "", "L31,L33"], ["联系熟人定摄影师", "唐可（原来是老顾）", "下周二之前", "", "L35–L37"], ["主持稿", "周敏", "没说", "邀请函定稿", "L38"], ["现场试投影机", "阿哲", "16号上午", "", "L39、L40"], ["测量舞台宽度", "阿哲", "16号上午", "", "L40"], ["补齐上半年发票", "待确认", "月底前", "", "L45–L47"]];
  assert.deepEqual(wrong(write(loose)), []);
  assert.equal(wrong(write(change(7, { 1: "老顾→唐可" }))).length, 0);
  assert.equal(wrong(write(change(7, { 1: "老顾、唐可" })))[0].label, "找摄影师，老顾换成唐可");
});
test("会议：没有表格就是没读出来，不会给出半份成绩", () => {
  const none = scoreLab(meeting, "好的，我来帮你整理。");
  assert.equal(none.readable, false); assert.equal(none.got, 0); assert.equal(readTable("没有表"), null);
  assert.equal(wrong(write(ROWS, PENDING, ["事项", "负责人", "截止时间", "卡点", "出处"]))[0].label, "正好五列，列名照抄");
});
test("会议：题里写的段号都在原文里，每件事都能回到原话", () => {
  const ids = new Set(citesOf(meeting.material.replace(/：.*/g, "")));
  assert.equal(ids.size, 51);
  for (const item of [...MEETING_ITEMS, ...MEETING_OUTS]) { assert.ok(item.lines.every(id => ids.has(id)), item.label); const text = item.lines.map(id => meeting.material.split("\n")[id - 1]).join(""); assert.match(text, item.find, item.label); }
  assert.deepEqual(citesOf("L35-L37，L5"), [35, 36, 37, 5]);
  for (const trap of meeting.traps) assert.ok(scoreLab(meeting, "").points.some(point => point.group === trap.group), trap.group);
});

const key = dedupe(orders.material), cell = (value: string) => value.includes(",") ? `"${value}"` : value, line = (row: string[]) => row.map(cell).join(",");
const answer = (rows: string[][], tail = `删掉几行：11\nCNY 合计：65924.16\nUSD 合计：22548.95\nEUR 合计：24755.44`) => `\`\`\`csv\n${line(key.header)}\n${rows.map(line).join("\n")}\n\`\`\`\n${tail}`;
test("表格：标准答案由原表算出来，数量和合计用另一种算法核过", () => {
  assert.equal(key.rows.length, 64); assert.equal(key.kept.length, 53); assert.equal(key.removed, 11); assert.equal(key.doubled.length, 10); assert.equal(lookalikes(key.kept).length, 6);
  const lines = [...new Set(orders.material.trim().split("\n").slice(1))], cents: Record<string, number> = {};
  for (const text of lines) { const [, , , amount, currency] = text.split(","); if (amount) cents[currency] = (cents[currency] ?? 0) + Math.round(Number(amount) * 100); }
  assert.equal(lines.length, 53); for (const [currency, value] of key.sums) assert.equal(Math.round(value * 100), cents[currency], currency);
});
test("表格：满分答案、Markdown 表格和带千分位的合计都认", () => {
  const full = scoreLab(orders, answer(key.kept));
  assert.deepEqual(full.points.filter(item => !item.ok), []); assert.equal(full.of, 23);
  const pipes = `| ${key.header.join(" | ")} |\n|---|---|---|---|---|---|\n${key.kept.map(row => `| ${row.join(" | ")} |`).join("\n")}\n\n**删掉几行：** 11 行\n**CNY 合计：** 65,924.16 元\nUSD 合计：22,548.95\nEUR 合计：24,755.44`;
  assert.equal(scoreLab(orders, pipes).got, 23);
});
test("表格：丢了前导 0、删错长得像的、漏删和算错，各扣各的", () => {
  const zeros = wrong(answer(key.kept.map(row => [String(Number(row[0])), ...row.slice(1)])), orders);
  assert.ok(zeros.some(item => item.label === "一个字都没改"));
  const pair = lookalikes(key.kept)[1][1], lost = wrong(answer(key.kept.filter(row => row !== pair)), orders);
  assert.deepEqual(lost.map(item => item.group), ["该留的"]); assert.match(lost[0].why!, /619\.5/);
  assert.deepEqual(wrong(answer(key.rows), orders).filter(item => item.group === "该删的").length, 10);
  const sums = wrong(answer(key.kept, "删掉几行：11\nCNY 合计：65923.16\nUSD 合计：22548.95\nEUR 合计：24755.44"), orders);
  assert.deepEqual(sums.map(item => item.label), ["CNY 合计"]); assert.match(sums[0].why!, /65924\.16.*65923\.16/);
  const swapped = [key.kept[1], key.kept[0], ...key.kept.slice(2)];
  assert.deepEqual(wrong(answer(swapped), orders).map(item => item.label), ["顺序没乱，表头照抄"]);
  assert.equal(wrong(answer(key.kept.slice(0, 30)), orders).some(item => item.label === "一行都没漏"), true);
});
test("表格：丢了引号只扣一处，不会把后面的行全算漏；合计写在表前面也认", () => {
  const bare = answer(key.kept).replace(/"/g, "");
  assert.deepEqual(wrong(bare, orders).map(item => item.label), ["一个字都没改"]); assert.match(wrong(bare, orders)[0].why!, /丢了引号/);
  const [block, tail] = answer(key.kept).split("\n```\n");
  assert.equal(scoreLab(orders, `${tail}\n\n${block}\n\`\`\``).got, 23);
  assert.equal(scoreLab(orders, answer(key.kept).replace(/\n(?=\d{4,5},)/g, "\n\n")).got, 23);
});
test("成绩单：免费版和付费版分开，多次取平均，只说数得出来的", () => {
  const run = (tool: string, plan: LabRun["plan"], text: string, n: number): LabRun => ({ id: `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`, task: "meeting", tool, model: "", plan, at: `2026-12-15T0${n}:00:00.000Z`, answer: text });
  const worse = write(change(7, { 1: "老顾" })), rows = board(meeting, [run("Kimi", "free", write(ROWS), 1), run("Kimi", "free", worse, 2), run("Kimi", "paid", write(ROWS), 3), run("千问", "free", worse, 4)]);
  assert.deepEqual(rows.map(row => [row.tool, row.plan, row.mean, row.low, row.high]), [["Kimi", "paid", 24, 24, 24], ["Kimi", "free", 23.5, 23, 24], ["千问", "free", 23, 23, 23]]);
  assert.equal(labVerdict(rows), "Kimi 付费版最高，24 处全对");
  assert.equal(labVerdict([]), "还没有人交卷"); assert.equal(labVerdict(rows.slice(2)), "千问交卷了，24 处对了 23 处");
  assert.equal(labVerdict(board(meeting, [run("Kimi", "", write(ROWS), 1), run("千问", "", write(ROWS), 2)])), "千问和 Kimi 一样，24 处全对");
});
test("题目是冻结的，收录的成绩都有完整回答", () => {
  assert.equal(new Set(LAB_TASKS.map(item => item.id)).size, LAB_TASKS.length);
  for (const task of LAB_TASKS) assert.ok(questionOf(task).length < 8000);
  for (const run of LAB_RUNS) { assert.ok(isRun(run), run.id); assert.ok(run.model && run.plan, `${run.tool} 要写型号和版本`); assert.ok(scoreLab(taskOf(run.task), run.answer).readable, run.id); }
  assert.deepEqual(readRuns("坏的"), []); assert.deepEqual(readRuns('[{"id":"x"}]'), []);
});
