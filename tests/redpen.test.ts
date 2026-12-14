import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG } from "../content/catalog.ts";
import { PRACTICES, PRACTICE_BY_METHOD } from "../content/practice.ts";
import { countPlaceholders, fillPrompt, numberLines, parseCsv, redpen, segments } from "../src/lib/redpen.ts";

const sampleInputs = (id: string) => Object.fromEntries(PRACTICE_BY_METHOD.get(id)!.fields.map(field => [field.id, field.sample]));
const titles = (id: string, output: string) => redpen(PRACTICE_BY_METHOD.get(id)!.rules, sampleInputs(id), output).findings.map(item => `${item.level}:${item.title}`);

test("每篇方法都有跟做材料，输入框和提示词占位一一对应", () => {
  assert.deepEqual(PRACTICES.map(item => item.methodId).sort(), CATALOG.methods.map(item => item.id).sort());
  for (const method of CATALOG.methods) { const practice = PRACTICE_BY_METHOD.get(method.id)!; assert.equal(countPlaceholders(method.prompt), practice.fields.length, method.id); assert.ok(!fillPrompt(method.prompt, practice.fields.map(field => field.sample)).includes("{{"), method.id); }
});
for (const method of CATALOG.methods) {
  test(`合格样例不该被误判：${method.id}`, () => {
    const report = redpen(PRACTICE_BY_METHOD.get(method.id)!.rules, sampleInputs(method.id), method.sample.output);
    assert.equal(report.counts.wrong, 0, JSON.stringify(report.findings, null, 1));
    assert.ok(report.passed.length > 0);
  });
  test(`写错的样例必须被圈出来：${method.id}`, () => {
    const practice = PRACTICE_BY_METHOD.get(method.id)!, report = redpen(practice.rules, sampleInputs(method.id), practice.flawed);
    assert.ok(report.counts.wrong + report.counts.check >= 2, JSON.stringify(report.findings, null, 1));
    assert.equal(segments(practice.flawed, report.marks).map(part => part.text).join(""), practice.flawed, "标注不能改动原文");
  });
}
test("方法内容不再共用套话", () => {
  const steps = CATALOG.methods.flatMap(method => method.steps);
  assert.equal(new Set(steps.map(step => step.recovery)).size, steps.length);
  for (const pick of [(m: typeof CATALOG.methods[number]) => m.why, (m: typeof CATALOG.methods[number]) => m.notFit, (m: typeof CATALOG.methods[number]) => m.checks.join(), (m: typeof CATALOG.methods[number]) => m.stuck.map(s => s.problem).join()]) assert.equal(new Set(CATALOG.methods.map(pick)).size, CATALOG.methods.length);
});
test("编造的负责人、出处和换算出来的日期都会被指出", () => {
  const found = titles("meeting-actions", PRACTICE_BY_METHOD.get("meeting-actions")!.flawed);
  assert.ok(found.some(item => item.includes("王强"))); assert.ok(found.some(item => item.includes("L09"))); assert.ok(found.some(item => item.includes("11 月 4 日")));
});
test("同一处错误只报一次，编号从上到下", () => {
  const practice = PRACTICE_BY_METHOD.get("meeting-actions")!, report = redpen(practice.rules, sampleInputs("meeting-actions"), practice.flawed);
  assert.equal(report.findings.filter(item => /原文里没有 (4|30) 这个数/.test(item.title)).length, 0);
  const starts = report.findings.filter(item => item.level === "wrong").map(item => report.marks.find(mark => mark.finding === item.id)!.start);
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.equal(report.counts.wrong, starts.length);
});
test("没有原文、表格没读出来、整篇没出处，都不能算合格", () => {
  const csv = PRACTICE_BY_METHOD.get("csv-clean")!, meeting = PRACTICE_BY_METHOD.get("meeting-actions")!;
  for (const inputs of [{ rules: "编号,金额\n1,2", csv: "编号按文本" }, { rules: "按文本", csv: "" }]) { const report = redpen(csv.rules, inputs, "编号,金额\n1,2"); assert.deepEqual(report.passed, []); assert.match(report.findings[0].title, /原始表格没读出来/); }
  assert.match(redpen(meeting.rules, { notes: " " }, "小林周三交").findings[0].title, /还没放材料/);
  assert.ok(redpen([{ type: "refs", prefix: "S" }], { notes: "S01 销量涨了" }, "销量涨了。").findings.some(item => item.title === "整篇没写出处"));
});
test("禁用词出现在“不要写”里不算违规", () => {
  const rules = PRACTICE_BY_METHOD.get("channel-copy")!.rules.filter(rule => rule.type === "banned");
  assert.equal(redpen(rules, sampleInputs("channel-copy"), "资料里没有提到防火，所以不写。").counts.wrong, 0);
  assert.equal(redpen(rules, sampleInputs("channel-copy"), "防火硅胶。").counts.wrong, 1);
});
test("算出来的数给出算式，凭空的数判为对不上", () => {
  const rules = [{ type: "numbers" as const, derive: ["math" as const] }], source = { data: "上期 100，本期 120" };
  const derived = redpen(rules, source, "增长 20%"); assert.equal(derived.counts.wrong, 0); assert.match(derived.findings[0].detail, /=/);
  assert.equal(redpen(rules, source, "增长 35%").counts.wrong, 1);
});
test("表格对账能抓住丢零、改值、丢行和残留重复", () => {
  const rules = [{ type: "csv" as const, field: "csv" }], csv = "编号,金额,币种\n001,10.50,CNY\n001,10.50,CNY\n002,20.00,CNY\n003,,CNY";
  const run = (out: string) => redpen(rules, { csv }, "编号,金额,币种\n" + out).findings.map(item => item.title).join("|");
  assert.equal(run("001,10.50,CNY\n002,20.00,CNY\n003,,CNY"), "");
  assert.match(run("1,10.50,CNY\n002,20.00,CNY\n003,,CNY"), /001 变成了 1/);
  assert.match(run("001,10.50,CNY\n002,25.00,CNY\n003,,CNY"), /002 这一行被改过/);
  assert.match(run("001,10.50,CNY\n002,20.00,CNY"), /003 不见了/);
  assert.match(run("001,10.50,CNY\n001,10.50,CNY\n002,20.00,CNY\n003,,CNY"), /还是重复的/);
});
test("带引号的 CSV 单元格按标准解析", () => assert.deepEqual(parseCsv('"A,1",5\n"说""好""",7'), [["A,1", "5"], ['说"好"', "7"]]));
test("自动编号保留已有编号，跳过空行", () => assert.equal(numberLines("甲\n\nL01 乙\n丙", "L"), "L02 甲\n\nL01 乙\nL03 丙"));
test("空输出不产生结论", () => assert.deepEqual(redpen(PRACTICES[0].rules, sampleInputs("channel-copy"), "  ").findings, []));
test("长文本也能很快查完", () => { const started = performance.now(); redpen(PRACTICE_BY_METHOD.get("data-brief")!.rules, { question: "", data: Array.from({ length: 300 }, (_, i) => `D${i % 99} 数 ${i * 7}`).join("\n") }, Array.from({ length: 800 }, (_, i) => `- 第 ${i} 行 ${i * 13}（D0${i % 9}）`).join("\n")); assert.ok(performance.now() - started < 1500); });
