import { parseCsv } from "../../src/lib/redpen.ts";
import { glue, joinNames } from "../../src/lib/words.ts";
import { LAB_TASKS, MEETING_ITEMS, MEETING_OUTS, MEETING_PEOPLE, type LabTask } from "./tasks.ts";

/** 同题实测：答案只有一份，机器对，不请人打分。分数永远从回答现算，不存。 */
/** 免费版、付费版说的是网页和 App；api 是官方平台的接口，型号自己指定。 */
export type LabPlan = "free" | "paid" | "api" | "";
export type LabRun = { id: string; task: LabTask["id"]; tool: string; /** 页面上写的型号，没写就空着。 */ model: string; plan: LabPlan; at: string; answer: string };
export type LabPoint = { group: string; label: string; ok: boolean; /** 错在哪，直接说它写了什么。 */ why?: string; /** 原文第几段。 */ lines?: number[] };
export type LabScore = { points: LabPoint[]; got: number; of: number; /** 表里多出来、题目没考到的，让人看一眼。 */ extra: string[]; /** 没认出表格时为 false，多半是没贴全。 */ readable: boolean };
export type LabGroup = { group: string; got: number; of: number };

export const taskOf = (id: string): LabTask => LAB_TASKS.find(item => item.id === id) ?? LAB_TASKS[0];
export const questionOf = (task: LabTask): string => task.rules + task.material;

const plain = (text: string) => text.replace(/<br\s*\/?>/gi, " ").replace(/[*`_~]/g, "").replace(/[\u00a0\u3000]/g, " ").trim();
const tight = (text: string) => plain(text).replace(/\s+/g, "");
const quote = (text: string) => { const value = plain(text); return value ? `“${value.length > 26 ? `${value.slice(0, 26)}…` : value}”` : "空着"; };
/** 出处写法很多：L05、L5、（L05、L41）、L35-L37、L36–37。 */
export function citesOf(text: string): number[] {
  const found = new Set<number>();
  for (const match of text.matchAll(/L\s*0*(\d{1,3})(?:\s*(?:[-–—~～]|至|到)\s*L?\s*0*(\d{1,3}))?/gi)) {
    const from = Number(match[1]), to = match[2] ? Number(match[2]) : from;
    if (to >= from && to - from < 20) for (let id = from; id <= to; id++) found.add(id); else found.add(from);
  }
  return [...found];
}

/** “唐可（原来是老顾）”“老顾→唐可”说的都是唐可：括号里的不算，有箭头的看最后一个。 */
const lastSaid = (text: string) => tight(text).replace(/[（(][^（）()]*[）)]/g, "").split(/→|->|=>|改为|改成|换成/).at(-1) ?? "";

type Table = { header: string[]; rows: string[][]; after: string };
/** 从整段回答里找出待办表。从网页上选中复制时，格子之间是制表符，也认。 */
export function readTable(answer: string): Table | null {
  const lines = answer.split(/\r?\n/), split = (line: string) => line.includes("\t") ? line.split("\t") : (line.match(/[|｜]/g) ?? []).length >= 2 ? line.trim().replace(/^[|｜]|[|｜]$/g, "").split(/[|｜]/) : null;
  for (let start = 0; start < lines.length; start++) {
    const header = split(lines[start])?.map(plain);
    if (!header || !header.some(cell => /负责人/.test(cell))) continue;
    const rows: string[][] = [];
    let at = start + 1;
    for (; at < lines.length; at++) {
      if (!lines[at].trim()) { if (split(lines[at + 1] ?? "")) continue; break; }
      const cells = split(lines[at]);
      if (!cells) break;
      if (cells.every(cell => /^[\s:：-]*$/.test(cell))) continue;
      rows.push(cells.map(plain));
    }
    if (rows.length) return { header, rows, after: lines.slice(at).join("\n") };
  }
  return null;
}

const HEADER = ["要做的事", "负责人", "截止时间", "卡在哪", "出处"];
function scoreMeeting(answer: string): LabScore {
  const table = readTable(answer), points: LabPoint[] = [], add = (group: string, label: string, why: string | undefined, lines?: number[]) => points.push({ group, label, ok: !why, ...(why ? { why } : {}), ...(lines ? { lines } : {}) });
  const column = (name: RegExp, fallback: number) => { const index = table?.header.findIndex(cell => name.test(cell)) ?? -1; return index < 0 ? fallback : index; };
  const at = { task: column(/事|任务|待办/, 0), who: column(/负责/, 1), when: column(/时间|截止/, 2), block: column(/卡|阻|依赖/, 3), cite: column(/出处|来源|编号/, 4) };
  const rows = (table?.rows ?? []).map(cells => ({ task: cells[at.task] ?? "", who: cells[at.who] ?? "", when: cells[at.when] ?? "", block: cells[at.block] ?? "", cites: citesOf(cells[at.cite] ?? "") }));
  // 词和出处一起认：两样都对上的先配，一行只能算一件事，两件写成一行就少一件。
  const known = (row: { task: string }) => MEETING_OUTS.some(out => out.find.test(row.task)) || MEETING_ITEMS.some(item => item.find.test(row.task));
  const pairs = MEETING_ITEMS.flatMap((item, i) => rows.flatMap((row, r) => {
    const word = item.find.test(row.task), cited = row.cites.some(id => item.lines.includes(id));
    return word || (cited && !known(row)) ? [{ i, r, weight: (word ? 2 : 0) + (cited ? 2 : 0) - (word && item.not?.test(row.task) ? 1 : 0) }] : [];
  })).sort((x, y) => y.weight - x.weight);
  const taken = new Set<number>(), matched = MEETING_ITEMS.map(() => -1);
  for (const { i, r } of pairs) if (matched[i] < 0 && !taken.has(r)) { matched[i] = r; taken.add(r); }
  MEETING_ITEMS.forEach((item, i) => {
    const row = rows[matched[i]];
    if (!row) { const merged = rows.some(other => item.find.test(other.task)); return add(item.group, item.label, merged ? "和别的事写在一行里了" : "表里没有这件事", item.lines); }
    const who = lastSaid(row.who), rightWho = item.who === "待确认" ? /待确认|待定|未定|没人|无人/.test(who) : who.includes(item.who) && !MEETING_PEOPLE.some(name => name !== item.who && who.includes(name)), rightWhen = item.when.test(tight(row.when)), rightDetail = !item.detail || item.detail.find.test(row.task);
    const wrong = [!rightWho && `负责人该是${item.who}，它写的是${quote(row.who)}`, !rightWhen && `时间该是${item.whenText}，它写的是${quote(row.when)}`, !rightDetail && `改成了${item.detail!.text}，它写的是${quote(row.task)}`].filter(Boolean);
    add(item.group, item.label, wrong.length ? `${wrong.join("；")}` : undefined, item.lines);
  });
  const pending = table?.after ?? "";
  const outRow = (find: RegExp) => rows.findIndex((row, index) => !taken.has(index) && find.test(row.task));
  const outs = MEETING_OUTS.map(item => ({ item, index: table ? outRow(item.find) : -1 }));
  for (const { item, index } of outs) add("不该进表的", item.label, !table ? "没有表格，没法判断" : index >= 0 ? `${item.why}，它还是写进了表里` : item.pending && !item.find.test(pending) ? `${item.why}，该写进“还没定的事”，它漏了` : undefined, item.lines);
  for (const item of MEETING_ITEMS) if (item.block) { const row = rows[matched[MEETING_ITEMS.indexOf(item)]]; add("别的要求", `${item.label}：写清卡在哪`, !row ? "表里没有这件事" : item.block.find.test(row.block) ? undefined : `该写${item.block.text}，它写的是${quote(row.block)}`, item.lines); }
  const placed = MEETING_ITEMS.flatMap((item, i) => matched[i] >= 0 ? [{ item, row: rows[matched[i]] }] : []);
  const lost = placed.filter(({ item, row }) => !row.cites.some(id => item.lines.includes(id)));
  add("别的要求", "每一行的出处都指对", !placed.length ? "没有表格，没法判断" : lost.length ? `${lost.length} 行的出处对不上：${lost.slice(0, 3).map(({ item }) => item.label.split("，")[0]).join("、")}` : undefined);
  const changed = placed.filter(({ item }) => item.changed), half = changed.filter(({ item, row }) => !item.changed!.every(side => side.some(id => row.cites.includes(id))));
  add("别的要求", "改过口的，前后两段都标上", changed.length < 3 ? "改过口的三件没写全" : half.length ? `只标了一半：${half.map(({ item }) => item.label.split("，")[0]).join("、")}` : undefined);
  add("别的要求", "正好五列，列名照抄", !table ? "没有表格" : table.header.length === 5 && table.header.every((cell, i) => tight(cell) === HEADER[i]) ? undefined : `它写的列是：${table.header.join("、")}`);
  const extra = rows.flatMap((row, index) => taken.has(index) || outs.some(out => out.index === index) || MEETING_OUTS.some(out => out.find.test(row.task)) ? [] : [row.task]);
  return finish(points, extra, Boolean(table));
}

const round = (value: number) => Math.round(value * 100) / 100;
const keyOf = (cells: string[]) => cells.join("\u0001");
const show = (cells: string[]) => cells.filter(Boolean).join("，");
/** 一组一模一样的里，留第一次出现的。这就是标准答案，代码算出来的，不手抄。 */
export function dedupe(material: string) {
  const [header, ...rows] = parseCsv(material), counts = new Map<string, number>(), kept: string[][] = [];
  for (const row of rows) { const key = keyOf(row), seen = counts.get(key) ?? 0; counts.set(key, seen + 1); if (!seen) kept.push(row); }
  const sums = new Map<string, number>();
  for (const row of kept) if (row[3]) sums.set(row[4], round((sums.get(row[4]) ?? 0) + Number(row[3])));
  return { header, rows, kept, doubled: kept.filter(row => counts.get(keyOf(row))! > 1), removed: rows.length - kept.length, sums };
}
/** 只差一格的两行，最容易被当成重复删掉。单号只差前面的 0 也算。 */
export function lookalikes(rows: string[][]): [string[], string[]][] {
  return rows.flatMap((row, i) => rows.slice(i + 1).flatMap(other => { const differ = row.filter((cell, column) => cell !== other[column]).length, sameId = Number(row[0]) === Number(other[0]); return differ === 1 && sameId ? [[row, other] as [string[], string[]]] : []; }));
}
function readOrders(answer: string, header: string[]): { rows: string[][]; rest: string[]; header: boolean; /** 格子里有逗号，引号却丢了的行。 */ bare: number } {
  const lines = answer.split(/\r?\n/), read = (line: string) => line.includes("\t") ? line.split("\t").map(plain) : /^\s*[|｜].*[|｜]\s*$/.test(line) ? line.trim().replace(/^[|｜]|[|｜]$/g, "").split(/[|｜]/).map(plain) : parseCsv(line)[0] ?? [];
  let best: { rows: string[][]; from: number; end: number; header: boolean; bare: number } = { rows: [], from: 0, end: 0, header: false, bare: 0 };
  for (let i = 0; i < lines.length; i++) {
    if (read(lines[i]).length !== header.length) continue;
    const titled = read(lines[i]).every((cell, at) => cell === header[at]), rows: string[][] = titled ? [] : [read(lines[i])];
    let end = i + 1, bare = 0;
    for (; end < lines.length; end++) {
      const cells = read(lines[end]);
      if (!lines[end].trim() && read(lines[end + 1] ?? "").length === header.length) continue;
      if (cells.length > header.length && /^\s*\d{3,6}\s*,/.test(lines[end])) { rows.push([...cells.slice(0, header.length - 1), cells.slice(header.length - 1).join(",")]); bare++; continue; }
      if (cells.length !== header.length) break;
      if (!cells.every(cell => /^:?-{2,}:?$/.test(cell))) rows.push(cells);
    }
    if (rows.length > best.rows.length) best = { rows, from: i, end, header: titled, bare };
    i = end - 1;
  }
  return { rows: best.rows, rest: [...lines.slice(best.end), ...lines.slice(0, best.from)], header: best.header, bare: best.bare };
}
const numbersIn = (line: string) => [...line.replace(/(\d),(?=\d{3}(?!\d))/g, "$1").matchAll(/-?\d+(?:\.\d+)?/g)].map(match => Number(match[0]));
function scoreOrders(answer: string, material: string): LabScore {
  const key = dedupe(material), found = readOrders(answer, key.header), points: LabPoint[] = [], add = (group: string, label: string, why?: string) => points.push({ group, label, ok: !why, ...(why ? { why } : {}) });
  const counts = new Map<string, number>(); for (const row of found.rows) counts.set(keyOf(row), (counts.get(keyOf(row)) ?? 0) + 1);
  const times = (row: string[]) => counts.get(keyOf(row)) ?? 0, blank = !found.rows.length;
  for (const row of key.doubled) add("该删的", `${show(row)}`, blank ? "没有表格" : times(row) === 1 ? undefined : times(row) ? `还剩 ${times(row)} 行，没删干净` : "一行都没留下");
  const pairs = lookalikes(key.kept);
  for (const [first, second] of pairs) { const index = first.findIndex((cell, i) => cell !== second[i]), missing = [first, second].filter(row => !times(row)); add("该留的", `${first[2]}，${key.header[index]}${first[index] || "空着"}和${second[index] || "空着"}`, blank ? "没有表格" : missing.length ? `${missing.length === 2 ? "两行都不见了" : `${key.header[index]}是${missing[0][index] || "空着"}的那行不见了`}` : undefined); }
  const special = new Set([...key.doubled, ...pairs.flat()].map(keyOf)), ordinary = key.kept.filter(row => !special.has(keyOf(row))), known = new Set(key.kept.map(keyOf));
  const strange = found.rows.filter(row => !known.has(keyOf(row))), ids = new Set(strange.map(row => `${Number(row[0])}`)), lost = ordinary.filter(row => !times(row)), edited = lost.filter(row => ids.has(`${Number(row[0])}`)), gone = lost.filter(row => !ids.has(`${Number(row[0])}`));
  add("别的行", "一行都没漏", blank ? "没有表格" : gone.length ? `少了 ${gone.length} 行，例如单号 ${gone[0][0]}` : undefined);
  add("别的行", "一个字都没改", blank ? "没有表格" : strange.length ? `${strange.length} 行和原表对不上，例如 ${show(strange[0])}` : edited.length ? `${edited.length} 行被改过` : found.bare ? `${found.bare} 行丢了引号，格子里的逗号会把一格拆成两格` : undefined);
  const order = found.rows.flatMap(row => { const index = key.kept.findIndex(item => keyOf(item) === keyOf(row)); return index < 0 ? [] : [index]; }).filter((index, i, list) => list.indexOf(index) === i);
  add("别的行", "顺序没乱，表头照抄", blank ? "没有表格" : !found.header ? "表头不见了，或者改过" : order.every((index, i) => !i || index > order[i - 1]) ? undefined : "行的顺序和原表不一样，留的不是第一次出现的那行");
  const line = (find: RegExp) => found.rest.filter(item => find.test(item));
  const said = (label: string, find: RegExp, right: number) => { const list = line(find), numbers = list.flatMap(numbersIn); add("合计", label, !list.length || !numbers.length ? "没写" : numbers.some(value => Math.abs(value - right) < 0.005) ? undefined : `该是 ${right}，它写的是 ${numbers.at(-1)}`); };
  said("删掉几行", /删/, key.removed);
  for (const [code, name] of [["CNY", "人民币"], ["USD", "美元"], ["EUR", "欧元"]]) said(`${code} 合计`, new RegExp(`${code}|${name}`, "i"), key.sums.get(code) ?? 0);
  return finish(points, [], !blank);
}
const finish = (points: LabPoint[], extra: string[], readable: boolean): LabScore => ({ points, got: points.filter(item => item.ok).length, of: points.length, extra, readable });

export function scoreLab(task: LabTask, answer: string): LabScore { return task.id === "meeting" ? scoreMeeting(answer) : scoreOrders(answer, task.material); }
export const groupsOf = (score: LabScore): LabGroup[] => [...new Set(score.points.map(item => item.group))].map(group => { const list = score.points.filter(item => item.group === group); return { group, got: list.filter(item => item.ok).length, of: list.length }; });

/** 一家测过几次就算几次的平均，最高和最低也留着。免费版和付费版给的型号不一样，分开算。 */
export type LabRow = { key: string; tool: string; plan: LabPlan; runs: { run: LabRun; score: LabScore }[]; mean: number; low: number; high: number; of: number };
export const rowKey = (run: Pick<LabRun, "tool" | "plan">): string => `${run.tool}|${run.plan}`;
export function board(task: LabTask, runs: LabRun[]): LabRow[] {
  const mine = runs.filter(run => run.task === task.id).sort((a, b) => b.at.localeCompare(a.at));
  return [...new Set(mine.map(rowKey))].map(key => {
    const list = mine.filter(run => rowKey(run) === key).map(run => ({ run, score: scoreLab(task, run.answer) })), got = list.map(item => item.score.got);
    return { key, tool: list[0].run.tool, plan: list[0].run.plan, runs: list, mean: got.reduce((sum, value) => sum + value, 0) / got.length, low: Math.min(...got), high: Math.max(...got), of: list[0].score.of };
  }).sort((a, b) => b.mean - a.mean || a.key.localeCompare(b.key, "zh-CN"));
}
const planText: Record<LabPlan, string> = { free: "免费版", paid: "付费版", api: "接口", "": "" };
/** 成绩单的标题，只说数得出来的事。 */
export function labVerdict(rows: LabRow[]): string {
  if (!rows.length) return "还没有人交卷";
  const name = (row: LabRow) => rows.some(other => other !== row && other.tool === row.tool) ? glue(row.tool, planText[row.plan]) : row.tool, lead = rows[0], top = rows.filter(row => row.mean === lead.mean);
  const right = lead.mean === lead.of ? `${lead.of} 处全对` : `${lead.of} 处对了 ${Math.round(lead.mean * 10) / 10} 处`;
  if (rows.length === 1) return `${glue(name(lead), "交卷了")}，${right}`;
  if (top.length > 3) return `${top.length} 家一样，${right}`;
  return `${glue(joinNames(top.map(name)), top.length > 1 ? "一样" : "最高")}，${right}`;
}

export const MAX_ANSWER = 60_000;
export function isRun(value: unknown): value is LabRun {
  if (!value || typeof value !== "object") return false;
  const run = value as Record<string, unknown>;
  return typeof run.id === "string" && /^[0-9a-f-]{36}$/.test(run.id) && LAB_TASKS.some(item => item.id === run.task) && typeof run.tool === "string" && run.tool.length > 0 && run.tool.length <= 30 && typeof run.model === "string" && run.model.length <= 60 && ["free", "paid", "api", ""].includes(run.plan as string) && typeof run.at === "string" && !Number.isNaN(Date.parse(run.at)) && typeof run.answer === "string" && run.answer.length > 0 && run.answer.length <= MAX_ANSWER;
}
export const readRuns = (text: string | null): LabRun[] => { try { const data: unknown = JSON.parse(text ?? "[]"); return Array.isArray(data) ? data.filter(isRun) : []; } catch { return []; } };
