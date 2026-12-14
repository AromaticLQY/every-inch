/**
 * 红笔：把 AI 的输出逐处对回原文。
 * 全部是确定性规则，在浏览器里运行，不调用模型、不上传材料。
 * 它只能找出“对不上号”的地方，不能证明内容正确——界面必须把这一点说清楚。
 */
export type RedpenLevel = "wrong" | "check" | "info";
export interface RedpenFinding { id: number; level: RedpenLevel; title: string; detail: string; excerpt?: string; }
export interface RedpenMark { start: number; end: number; level: "wrong" | "check"; finding: number; }
export interface LedgerRow { label: string; before: string; after: string; ok: boolean; }
export interface RedpenReport { findings: RedpenFinding[]; marks: RedpenMark[]; passed: string[]; ledger: LedgerRow[]; counts: Record<RedpenLevel, number>; }

export type RedpenRule =
  | { type: "refs"; prefix: string; requirePerItem?: boolean; coverage?: boolean }
  | { type: "numbers"; derive?: ("unit" | "math")[] }
  | { type: "column"; names: string[]; kind: "person" | "date" }
  | { type: "words"; words: string[]; reason: string }
  | { type: "banned"; field: string }
  | { type: "limits"; field: string }
  | { type: "sections"; sections: { label: string; any: string[] }[] }
  | { type: "links" }
  | { type: "quotes" }
  | { type: "csv"; field: string };

const PENDING = /待确认|待定|待补|未定|未知|未提供|不确定|没说|没有提|TBD|N\/A/i;
const BLANK = /^[\s—–\-/无]*$/;
const halfWidth = (text: string) => text.replace(/[０-９．％，：]/g, char => "0123456789.%,:"["０１２３４５６７８９．％，：".indexOf(char)]);
const squash = (text: string) => halfWidth(text).replace(/\s+/g, "");
const round = (value: number) => Math.round(value * 1e4) / 1e4;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** 给没有编号的段落补上 L01 / S01 这样的编号；已编号的行保持不动。 */
export function numberLines(text: string, prefix: string): string {
  const numbered = new RegExp(`^\\s*${escape(prefix)}\\d{1,3}(?!\\d)`);
  const used = new Set([...text.matchAll(new RegExp(`(?<![A-Za-z0-9])${escape(prefix)}(\\d{1,3})(?!\\d)`, "g"))].map(match => Number(match[1])));
  let next = 1;
  return text.split("\n").map(line => {
    if (!line.trim() || numbered.test(line)) return line;
    while (used.has(next)) next++;
    used.add(next);
    return `${prefix}${String(next).padStart(2, "0")} ${line.trim()}`;
  }).join("\n");
}

/** 把材料填进提示词里的 {{占位}}，按出现顺序对应输入框。 */
export function fillPrompt(prompt: string, values: string[]): string {
  let index = 0;
  return prompt.replace(/\{\{([^{}]+)\}\}/g, whole => values[index++]?.trim() || whole);
}
export function countPlaceholders(prompt: string) { return (prompt.match(/\{\{[^{}]+\}\}/g) ?? []).length; }

interface NumberToken { text: string; value: number; start: number; end: number; }
/** 取出正文里的数字。编号、序号、网址、“共 3 条”这类结构性数字不算事实。 */
function readNumbers(original: string, prefixes: string[]): NumberToken[] {
  const text = halfWidth(original);
  const skip: [number, number][] = [];
  const block = (pattern: RegExp) => { for (const match of text.matchAll(pattern)) skip.push([match.index, match.index + match[0].length]); };
  block(/https?:\/\/[^\s)）\]】>，。；]+/g);
  block(/^\s*(?:[-*•]\s*)?\d{1,2}\s*[.、)）](?!\d)/gm);
  block(/^\s*#{1,6}\s*\d{1,2}(?=[\s.、])/gm);
  block(/第\s*\d+\s*[步条题点项页]/g);
  block(/[步骤图表题]\s*\d{1,2}(?=[\s:：.、])/g);
  block(/\d{1,2}\s*(?:条|项|处|点|步|类|种)(?![\d%])/g);
  if (prefixes.length) block(new RegExp(`(?<![A-Za-z0-9])(?:${prefixes.map(escape).join("|")})\\d{1,3}(?!\\d)`, "g"));
  return [...text.matchAll(/\d+(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)].flatMap(match => {
    const start = match.index, end = start + match[0].length;
    if (skip.some(([from, to]) => start < to && end > from)) return [];
    const value = Number(match[0].replaceAll(",", ""));
    return Number.isFinite(value) ? [{ text: match[0], value, start, end }] : [];
  });
}

function unitSource(value: number, source: number[]) {
  for (const item of source) for (const [factor, label] of [[1000, "×1000"], [0.001, "÷1000"], [10, "×10"], [0.1, "÷10"]] as const)
    if (item !== 0 && round(item * factor) === round(value)) return `${item} ${label} = ${value}`;
  return null;
}
/** 原文里连着写的一组数，比如“12, 15, 21”。只读一遍，后面每个数都拿它来对。 */
const readSeries = (original: string) => halfWidth(original).split("\n").flatMap(line => { const found = line.match(/\d+(?:\.\d+)?(?:\s*[,、]\s*\d+(?:\.\d+)?){2,}/)?.[0]; return found ? [found.split(/[,、]/).map(Number)] : []; });
function mathSource(value: number, pool: number[], groups: number[][]) {
  const near = (result: number) => Number.isFinite(result) && Math.abs(Math.abs(result) - value) < 0.051;
  for (const series of groups) {
    const sum = series.reduce((total, item) => total + item, 0), sorted = [...series].sort((a, b) => a - b), middle = sorted.length / 2;
    if (near(sum)) return `${series.join("+")} = ${round(sum)}`;
    if (near(sum / series.length)) return `${round(sum)} ÷ ${series.length} = ${round(sum / series.length)}`;
    const median = Number.isInteger(middle) ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[Math.floor(middle)];
    if (near(median)) return `排序后的中间值是 ${median}`;
    if (value === series.length) return `这组数一共 ${series.length} 个`;
  }
  for (const from of pool) for (const to of pool) {
    if (from === to) continue;
    if (near(to - from) && to > from) return `${to} − ${from} = ${round(to - from)}`;
    if (from !== 0 && near((to - from) / from * 100)) return `(${to} − ${from}) ÷ ${from} = ${round((to - from) / from * 100)}%`;
    if (from !== 0 && to < from && near(to / from * 100)) return `${to} ÷ ${from} = ${round(to / from * 100)}%`;
  }
  return null;
}

interface Cell { value: string; start: number; end: number; }
/** 读取 Markdown 表格某一列，以及“负责人：某某”这种行内写法。 */
function readColumn(text: string, names: string[]): Cell[] {
  const cells: Cell[] = [];
  let offset = 0, column = -1;
  for (const line of text.split("\n")) {
    if ((line.match(/\|/g) ?? []).length >= 2) {
      const parts: Cell[] = [];
      let cursor = 0;
      for (const part of line.split("|")) { const lead = part.length - part.trimStart().length; parts.push({ value: part.trim(), start: offset + cursor + lead, end: offset + cursor + lead + part.trim().length }); cursor += part.length + 1; }
      const header = parts.findIndex(part => names.some(name => part.value.replace(/[*\s]/g, "") === name));
      if (header >= 0) column = header;
      else if (column >= 0 && parts[column] && !/^:?-{2,}:?$/.test(parts[column].value)) cells.push(parts[column]);
    } else {
      column = -1;
      for (const match of line.matchAll(new RegExp(`(?:${names.map(escape).join("|")})\\s*[：:]\\s*([^；;，,。|\\n]+)`, "g"))) {
        const start = offset + match.index + match[0].length - match[1].length;
        cells.push({ value: match[1].trim(), start, end: start + match[1].trimEnd().length });
      }
    }
    offset += line.length + 1;
  }
  return cells;
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) { if (char === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += char; }
    else if (char === '"') quoted = true;
    else if (char === ",") { row.push(cell.trim()); cell = ""; }
    else if (char === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
    else if (char !== "\r") cell += char;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows.filter(item => item.some(Boolean));
}
/** AI 常把 CSV 包在说明文字里：按原表头找到真正的表格那几行。 */
function extractCsv(output: string, header: string[]): { rows: string[][]; lines: { start: number; end: number }[] } {
  const lines = output.split("\n"), starts: number[] = [];
  let offset = 0;
  for (const line of lines) { starts.push(offset); offset += line.length + 1; }
  const first = lines.findIndex(line => { const cells = parseCsv(line)[0] ?? []; return cells.length === header.length && cells.every((cell, i) => cell.toLowerCase() === header[i].toLowerCase()); });
  if (first < 0) return { rows: [], lines: [] };
  const rows: string[][] = [], spans: { start: number; end: number }[] = [];
  for (let i = first + 1; i < lines.length; i++) {
    const cells = parseCsv(lines[i])[0] ?? [];
    if (cells.length !== header.length) break;
    rows.push(cells); spans.push({ start: starts[i], end: starts[i] + lines[i].trimEnd().length });
  }
  return { rows, lines: spans };
}
function totals(rows: string[][], header: string[]) {
  const group = header.findIndex(name => /币种|currency|单位/i.test(name)), result = new Map<string, number>();
  header.forEach((name, column) => {
    if (/编号|id|sku|电话|日期|date|code/i.test(name)) return;
    const values = rows.map(row => row[column]).filter(Boolean);
    if (!values.length || !values.every(value => /^-?\d+(\.\d+)?$/.test(value))) return;
    for (const row of rows) if (row[column]) { const key = group >= 0 ? `${name}（${row[group]}）` : name; result.set(key, round((result.get(key) ?? 0) + Number(row[column]))); }
  });
  return result;
}

export function redpen(rules: RedpenRule[], inputs: Record<string, string>, output: string): RedpenReport {
  const report: RedpenReport = { findings: [], marks: [], passed: [], ledger: [], counts: { wrong: 0, check: 0, info: 0 } };
  const source = Object.values(inputs).join("\n"), sourceFlat = squash(source);
  const prefixes = rules.flatMap(rule => rule.type === "refs" ? [rule.prefix] : []);
  const add = (level: RedpenLevel, title: string, detail: string, spans: { start: number; end: number }[] = []) => {
    const id = report.findings.length;
    report.findings.push({ id, level, title, detail, excerpt: spans[0] ? output.slice(spans[0].start, spans[0].end) : undefined });
    report.counts[level]++;
    if (level !== "info") for (const span of spans) report.marks.push({ ...span, level, finding: id });
  };
  if (!output.trim()) return report;
  // 没有原文就没有“对得上”这回事，不能给一个空的合格。
  if (!source.trim()) { add("check", "还没放材料", "红笔要拿原文来对。回到第一步，把材料贴进去再查。"); return report; }

  for (const rule of rules) {
    const before = report.findings.length;
    if (rule.type === "refs") {
      const pattern = new RegExp(`(?<![A-Za-z0-9])${escape(rule.prefix)}(\\d{1,3})(?!\\d)`, "g");
      const known = new Set([...source.matchAll(pattern)].map(match => Number(match[1])));
      const cited = new Set<number>(), unknown = new Map<number, { start: number; end: number }[]>();
      for (const match of output.matchAll(pattern)) {
        const id = Number(match[1]); cited.add(id);
        if (!known.has(id)) unknown.set(id, [...(unknown.get(id) ?? []), { start: match.index, end: match.index + match[0].length }]);
      }
      for (const [id, spans] of unknown) add("wrong", `原文没有 ${rule.prefix}${String(id).padStart(2, "0")} 这一段`, "出处是编的。让它重新标出处，或者直接删掉这一条。", spans);
      if (rule.requirePerItem && known.size) {
        let offset = 0; const bare: { start: number; end: number }[] = []; let header = true;
        for (const line of output.split("\n")) {
          const row = (line.match(/\|/g) ?? []).length >= 2, bullet = /^\s*(?:[-*•]|\d{1,2}[.、)）])\s*\S/.test(line);
          const separator = /^[\s|:-]+$/.test(line);
          if (!row) header = true;
          if (((row && !header && !separator) || bullet) && !new RegExp(pattern.source).test(line) && !PENDING.test(line) && line.trim().length > 6) { const lead = line.length - line.trimStart().length; bare.push({ start: offset + lead, end: offset + line.trimEnd().length }); }
          if (row) header = false;
          offset += line.length + 1;
        }
        if (bare.length) add("check", `${bare.length} 条没写出处`, `没有 ${rule.prefix} 编号就没法回查。问它“这句是哪一段说的”，答不上来就删。`, bare);
      }
      if (rule.coverage && cited.size) {
        const missed = [...known].filter(id => !cited.has(id)).sort((a, b) => a - b);
        if (missed.length) add("info", `原文有 ${missed.length} 段没被用到`, `${missed.slice(0, 12).map(id => rule.prefix + String(id).padStart(2, "0")).join("、")}。扫一眼，确认是闲聊，不是漏掉的事。`);
      }
      if (known.size && !cited.size && report.findings.length === before) add("check", "整篇没写出处", `一个 ${rule.prefix} 编号都没有，没法回查。让它在每句后面标上编号。`);
      if (!unknown.size && cited.size) report.passed.push(`${cited.size} 个出处编号都能在原文找到`);
    }
    if (rule.type === "numbers") {
      const known = readNumbers(source, prefixes).map(token => token.value), set = new Set(known), distinct = [...set], groups = readSeries(source);
      const unknown = new Map<string, NumberToken[]>(); let matched = 0;
      for (const token of readNumbers(output, prefixes)) if (set.has(token.value)) matched++; else unknown.set(token.text, [...(unknown.get(token.text) ?? []), token]);
      for (const [text, spans] of unknown) {
        const value = spans[0].value;
        const derived = (rule.derive?.includes("unit") && unitSource(value, distinct)) || (rule.derive?.includes("math") && mathSource(value, distinct.slice(0, 40), groups)) || null;
        if (derived) add("check", `${text} 是算出来的`, `对得上：${derived}。原文没有直接写，你再按一遍计算器。`, spans);
        else add("wrong", `原文里没有 ${text} 这个数`, "找不到来历。先问它从哪来的，答不上来就删。", spans);
      }
      if (matched && !unknown.size) report.passed.push(`${matched} 处数字都和原文一致`);
    }
    if (rule.type === "column") {
      const cells = readColumn(output, rule.names); let pending = 0;
      const grouped = new Map<string, { start: number; end: number }[]>();
      for (const cell of cells) {
        const value = cell.value.replace(/[（(].*?[)）]/g, "").replace(/[*`“”"]/g, "").trim();
        if (PENDING.test(cell.value)) { pending++; continue; }
        if (BLANK.test(value)) { grouped.set("", [...(grouped.get("") ?? []), { start: cell.start, end: Math.max(cell.end, cell.start + 1) }]); continue; }
        const pieces = rule.kind === "person" ? value.split(/[、,，/＋+&\s]+|和|与/).filter(Boolean) : [value];
        const missing = pieces.filter(piece => !sourceFlat.includes(squash(piece)));
        if (missing.length) grouped.set(missing.join("、"), [...(grouped.get(missing.join("、")) ?? []), cell]);
      }
      for (const [value, spans] of grouped) {
        if (!value) add("check", `${spans.length} 处${rule.names[0]}是空的`, "空着容易被当成“不用管”。改成“待确认”，发出去之前问清楚。", spans);
        else if (rule.kind === "person") add("wrong", `原文里没有“${value}”`, "没人认领的事，AI 容易随手派一个人。改成“待确认”。", spans);
        else add("wrong", `原文没说“${value}”`, "时间只能照抄原话，没说过就写“待确认”。别让它替你定日子。", spans);
      }
      if (cells.length && !grouped.size) report.passed.push(`${rule.names[0]}都有原文依据${pending ? `，另有 ${pending} 处标了待确认` : ""}`);
    }
    if (rule.type === "words" || rule.type === "banned") {
      const words = rule.type === "words" ? rule.words : (inputs[rule.field] ?? "").split(/[、，,；;\s“”"]+/).map(word => word.trim()).filter(word => word.length > 1 || /最/.test(word));
      const ignore = rule.type === "words" ? sourceFlat : "";
      for (const word of words) {
        if (ignore.includes(squash(word))) continue;
        const spans = [...output.matchAll(new RegExp(escape(word), "g"))].map(match => ({ start: match.index, end: match.index + match[0].length })).filter(span => !/(不|没|未|无|勿|禁用)[^\n。；]{0,8}$/.test(output.slice(Math.max(0, span.start - 10), span.start)));
        if (spans.length) add("wrong", `出现了“${word}”`, rule.type === "words" ? rule.reason : "这是你列出的禁用表述。删掉，别换个近义词。", spans);
      }
      if (words.length && report.findings.length === before) report.passed.push(rule.type === "words" ? "没有出现容易惹麻烦的夸大词" : "没有踩到你列的禁用表述");
    }
    if (rule.type === "limits") {
      const limits = [...halfWidth(inputs[rule.field] ?? "").matchAll(/([\p{Script=Han}A-Za-z]{2,12})[^\d\n]{0,8}(\d{1,4})/gu)].map(match => ({ label: match[1].replace(/(正文|不超过|最多|以内|限)+$/g, ""), max: Number(match[2]) }));
      const heads = limits.flatMap(limit => { const match = new RegExp(`^[\\s#*【\\[]*${escape(limit.label)}[^\\n：:】\\]]{0,6}[】\\]：:*]*`, "m").exec(output); return match ? [{ ...limit, start: match.index, body: match.index + match[0].length }] : []; }).sort((a, b) => a.start - b.start);
      const boundary = [...output.matchAll(/^[\s#*]*【[^】]+】/gm)].map(match => match.index);
      let fits = 0;
      for (const limit of limits) {
        const head = heads.find(item => item.label === limit.label);
        if (!head) { add("check", `没找到“${limit.label}”这一份`, "可能漏写了，也可能换了名字。确认三份都在。"); continue; }
        const end = Math.min(...[...heads.map(item => item.start), ...boundary].filter(start => start > head.start), output.length);
        const body = output.slice(head.body, end).replace(/[（(]\s*(?:[A-Z]\d{1,3}[\s、,，]*)+[)）]/g, "").replace(/\s+/g, ""), length = [...body].length;
        if (length > limit.max) add("check", `${limit.label}超了 ${length - limit.max} 个字`, `现在 ${length} 字，上限 ${limit.max} 字。让它删句子，别删限制条件。`, [{ start: head.start, end: head.body }]);
        else fits++;
      }
      if (limits.length && fits === limits.length) report.passed.push(`${fits} 份文案都没超字数`);
    }
    if (rule.type === "sections") {
      const missing = rule.sections.filter(section => !section.any.some(word => output.includes(word)));
      if (missing.length) add("check", `少了${missing.map(section => `“${section.label}”`).join("、")}`, "要的东西没给全。把缺的部分点名让它补，不用整篇重写。");
      else report.passed.push("要的几个部分都在");
    }
    if (rule.type === "links") {
      const pattern = /https?:\/\/[^\s)）\]】>，。；|"”]+/g, clean = (url: string) => url.replace(/[.,;]+$/, "").replace(/\/$/, "");
      const known = new Set([...source.matchAll(pattern)].map(match => clean(match[0]))), found = [...output.matchAll(pattern)];
      const unknown = found.filter(match => !known.has(clean(match[0])));
      if (unknown.length) add("wrong", `${unknown.length} 个链接不在你给的材料里`, "AI 会编出看着很像真的网址。删掉，或者你自己点开核对。", unknown.map(match => ({ start: match.index, end: match.index + match[0].length })));
      else if (found.length) report.passed.push(`${found.length} 个链接都是你给的原链接`);
    }
    if (rule.type === "quotes") {
      const quotes = [...output.matchAll(/[“「]([^”」\n]{6,})[”」]/g)], changed = quotes.filter(match => !sourceFlat.includes(squash(match[1]).replace(/[。，；！？…]+$/, "")));
      if (changed.length) add("check", `${changed.length} 处引号里的话不是原话`, "带引号就该一字不差。改回原话，或者去掉引号写成转述。", changed.map(match => ({ start: match.index, end: match.index + match[0].length })));
      else if (quotes.length) report.passed.push(`${quotes.length} 处引用都是原话`);
    }
    if (rule.type === "csv") {
      const [header, ...rows] = parseCsv(inputs[rule.field] ?? "");
      if (!header || header.length < 2 || !rows.length) { add("check", "原始表格没读出来", "回到第一步，把带表头的原始表格贴进“原始表格”那一格。没有它就没法对账。"); continue; }
      const result = extractCsv(output, header);
      if (!result.rows.length) { add("check", "没认出清洗后的表格", `需要一段以“${header.join(",")}”开头的 CSV。让它把结果单独放进代码块。`); continue; }
      const key = (row: string[]) => row.join("\u0001"), originals = new Set(rows.map(key)), cleaned = new Set(result.rows.map(key));
      const distinct = [...originals], removed = rows.length - distinct.length, kept = new Set<string>();
      result.rows.forEach((row, index) => {
        const id = key(row), span = [result.lines[index]];
        if (originals.has(id)) { if (kept.has(id)) add("wrong", `第 ${index + 1} 行还是重复的`, "完全相同的行应该只留一条。", span); kept.add(id); return; }
        const same = rows.find(item => item[0] === row[0]), stripped = rows.find(item => item[0].replace(/^0+(?=.)/, "") === row[0]);
        if (!same && stripped) add("wrong", `编号 ${stripped[0]} 变成了 ${row[0]}`, "前面的 0 丢了。编号要按文本处理，不能当数字。", span);
        else if (same) { const changed = row.flatMap((cell, i) => cell === same[i] ? [] : [`${header[i]}：${same[i] || "空"} → ${cell || "空"}`]); add("wrong", `${row[0]} 这一行被改过`, changed.join("；") + "。清洗只该删重复，不该动数据。", span); }
        else add("wrong", `多出了一行 ${row[0]}`, "原表里没有这一行。", span);
      });
      const lost = distinct.filter(id => !cleaned.has(id)).map(id => id.split("\u0001")).filter(row => !result.rows.some(item => item[0] === row[0] || item[0] === row[0].replace(/^0+(?=.)/, "")));
      if (lost.length) add("wrong", `${lost.map(row => row[0]).join("、")} 不见了`, "不是重复行，却被删掉了。金额为空也要保留这一行。");
      const blanks = (items: string[][]) => items.reduce((count, row) => count + row.filter(cell => !cell).length, 0);
      report.ledger.push({ label: "行数", before: `${rows.length} 行，其中重复 ${removed} 行`, after: `${result.rows.length} 行`, ok: result.rows.length === distinct.length });
      report.ledger.push({ label: "空白格", before: String(blanks(distinct.map(id => id.split("\u0001")))), after: String(blanks(result.rows)), ok: blanks(distinct.map(id => id.split("\u0001"))) === blanks(result.rows) });
      const expected = totals(distinct.map(id => id.split("\u0001")), header), actual = totals(result.rows, header);
      for (const [name, value] of expected) report.ledger.push({ label: `${name}合计`, before: String(value), after: actual.has(name) ? String(actual.get(name)) : "算不出", ok: actual.get(name) === value });
      if (report.ledger.every(row => row.ok) && report.findings.length === before) report.passed.push("去重后的行数、空白和合计都对得上");
    }
  }
  // 同一处错只报一次：日期整段已经圈了，就不再单独圈里面的数字。
  const wrongs = report.marks.filter(mark => mark.level === "wrong"), byFinding = new Map<number, RedpenMark[]>();
  for (const mark of report.marks) byFinding.set(mark.finding, [...(byFinding.get(mark.finding) ?? []), mark]);
  const inside = (mark: RedpenMark) => wrongs.some(other => other.finding !== mark.finding && other.start <= mark.start && other.end >= mark.end && other.end - other.start > mark.end - mark.start);
  const repeated = new Set(report.findings.filter(item => { const own = byFinding.get(item.id) ?? []; return own.length > 0 && own.every(inside); }).map(item => item.id));
  report.findings = report.findings.filter(item => !repeated.has(item.id));
  report.marks = report.marks.filter(mark => !repeated.has(mark.finding));
  for (const level of ["wrong", "check", "info"] as const) report.counts[level] = report.findings.filter(item => item.level === level).length;
  report.marks.sort((a, b) => a.start - b.start || (a.level === "wrong" ? -1 : 1));
  const order: Record<RedpenLevel, number> = { wrong: 0, check: 1, info: 2 };
  const first = new Map<number, number>();
  for (const mark of report.marks) if (!first.has(mark.finding)) first.set(mark.finding, mark.start);
  const place = (item: RedpenFinding) => first.get(item.id) ?? Number.MAX_SAFE_INTEGER;
  report.findings.sort((a, b) => order[a.level] - order[b.level] || place(a) - place(b) || a.id - b.id);
  return report;
}

/** 把标记切成不重叠的片段，供界面渲染。重叠处优先显示“对不上”。 */
export function segments(output: string, marks: RedpenMark[]): { text: string; mark?: RedpenMark }[] {
  const ranked = [...marks].sort((a, b) => (a.level === b.level ? a.start - b.start : a.level === "wrong" ? -1 : 1));
  const chosen: RedpenMark[] = [];
  for (const mark of ranked) {
    let pieces = [{ start: mark.start, end: mark.end }];
    for (const other of chosen) pieces = pieces.flatMap(piece => other.end <= piece.start || other.start >= piece.end ? [piece] : [{ start: piece.start, end: other.start }, { start: other.end, end: piece.end }].filter(part => part.end > part.start));
    chosen.push(...pieces.map(piece => ({ ...mark, ...piece })));
  }
  chosen.sort((a, b) => a.start - b.start);
  const result: { text: string; mark?: RedpenMark }[] = []; let cursor = 0;
  for (const mark of chosen) { if (mark.start > cursor) result.push({ text: output.slice(cursor, mark.start) }); result.push({ text: output.slice(mark.start, mark.end), mark }); cursor = mark.end; }
  if (cursor < output.length) result.push({ text: output.slice(cursor) });
  return result;
}
