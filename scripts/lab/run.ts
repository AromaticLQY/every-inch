/**
 * 内部用：同题实测的发题和对账。只在命令行里跑，网站不引用这个文件夹。
 *   node --experimental-strip-types scripts/lab/run.ts check                  看钥匙能不能用，不花 token
 *   node --experimental-strip-types scripts/lab/run.ts ask                    只说要问谁、问几次，不发出去
 *   node --experimental-strip-types scripts/lab/run.ts ask --go --times 3     真的去问，每家每题凑够 3 次，断了重跑只补缺的
 *   node --experimental-strip-types scripts/lab/run.ts report                 把存下来的回答全部重新对一遍
 *   node --experimental-strip-types scripts/lab/run.ts question meeting       印出整道题
 *   node --experimental-strip-types scripts/lab/run.ts score meeting 回答.md   对一份回答，错在哪都列出来
 * 密钥只从 .data/lab/bailian.key 读，不打印。回答原文也在 .data/lab/，都不进仓库。
 * 核对过的才写进 tasks.ts 的 LAB_RUNS。网页版和 App 的协议不许程序代为操作，所以只走官方接口。
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ask, check, costOf, missing, MODELS, readRunsIn, save } from "./ask.ts";
import { board, groupsOf, labVerdict, questionOf, scoreLab } from "./score.ts";
import { LAB_TASKS, type LabTask } from "./tasks.ts";

const [command, ...rest] = process.argv.slice(2), folder = resolve(".data/lab"), keyFile = resolve(folder, "bailian.key");
const show = (task: LabTask, answer: string, indent = "") => {
  const score = scoreLab(task, answer);
  console.log(`${indent}${score.readable ? `${score.got} / ${score.of}` : "没认出表格"}　${groupsOf(score).map(item => `${item.group} ${item.got}/${item.of}`).join("，")}`);
  for (const point of score.points) if (!point.ok) console.log(`${indent}  错：[${point.group}] ${point.label}：${point.why}${point.lines ? `（L${point.lines.join("、L")}）` : ""}`);
  if (score.extra.length) console.log(`${indent}  多出来的：${score.extra.join("、")}`);
};
const value = (name: string) => rest[rest.indexOf(name) + 1], task = LAB_TASKS.find(item => item.id === rest[0]);

const readKey = () => { const key = existsSync(keyFile) ? readFileSync(keyFile, "utf8").trim() : ""; if (!key) { console.error("还没有密钥：.data/lab/bailian.key 是空的。"); process.exit(1); } return key; };
/** 单家花到这么多元就停，按一点免费额度都没有来算。 */
const MOST = 5;

if (command === "check") {
  try { const list = await check(readKey()); console.log("钥匙能用。"); for (const { model, listed } of list) console.log(`  ${listed ? "有" : "没列出来，真问的时候留意"}　${model}`); }
  catch (error) { console.error(error instanceof Error ? error.message : "原因不明"); process.exitCode = 1; }
} else if (command === "question" && task) process.stdout.write(questionOf(task));
else if (command === "score" && task && rest[1]) show(task, readFileSync(rest[1], "utf8"));
else if (command === "report") {
  const runs = readRunsIn(folder);
  for (const item of LAB_TASKS) { const rows = board(item, runs); console.log(`\n${item.title}：${labVerdict(rows)}`);
    for (const row of rows) { console.log(`  ${row.tool}（${row.runs[0].run.model}），${row.runs.length} 次，平均 ${Math.round(row.mean * 10) / 10} / ${row.of}，最低 ${row.low}，最高 ${row.high}`); for (const { run } of row.runs) show(item, run.answer, "    "); } }
} else if (command === "ask") {
  const times = rest.includes("--times") ? Number(value("--times")) : 1, only = rest.includes("--only") ? value("--only").split(",") : null, list = MODELS.filter(item => !only || only.includes(item.model));
  if (!Number.isInteger(times) || times < 1 || times > 5 || !list.length) { console.error("--times 写 1 到 5；--only 写型号，用逗号隔开"); process.exit(1); }
  const jobs = missing(readRunsIn(folder), LAB_TASKS, list, times);
  console.log(`问 ${list.length} 家：${list.map(item => `${item.tool} ${item.model}`).join("、")}。${LAB_TASKS.length} 道题，各 ${times} 次，还差 ${jobs.length} 次。`);
  if (!rest.includes("--go")) console.log("这次只是看看，什么都没发出去。真要问，加上 --go。");
  else {
    const key = readKey(), spent = new Map<string, number>(), money = new Map<string, number>();
    for (const { task: item, tool, model, round } of jobs) {
      if ((spent.get(model) ?? 0) > 600_000) { console.log(`${tool} 已经用了六成免费额度，跳过。`); continue; }
      if ((money.get(model) ?? 0) >= MOST) { console.log(`${tool} 按标价算已经到 ${MOST} 元，停了，免得没有免费额度时多扣。`); continue; }
      try { const reply = await ask(item, model, key); save(folder, item, tool, model, reply); spent.set(model, (spent.get(model) ?? 0) + reply.tokens); money.set(model, (money.get(model) ?? 0) + costOf(model, reply)); const score = scoreLab(item, reply.answer); console.log(`第 ${round} 次　${item.title}　${tool}：${score.got} / ${score.of}，${reply.tokens} token，按标价 ${costOf(model, reply).toFixed(2)} 元`); }
      catch (error) { console.log(`第 ${round} 次　${item.title}　${tool}：没问成，${error instanceof Error ? error.message : "原因不明"}`); }
    }
    console.log(`\n一共 ${[...spent.values()].reduce((sum, item) => sum + item, 0)} token。没有免费额度的话是 ${[...money.values()].reduce((sum, item) => sum + item, 0).toFixed(2)} 元，有额度就不扣。`);
  }
} else { console.error("用法见文件开头。"); process.exit(1); }
