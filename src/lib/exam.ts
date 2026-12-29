/** 考题的展示层：只去掉每题重复的套话，不改动冻结的题目本身。 */
import type { EvaluationCase, EvaluationSuite } from "./domain.ts";

/** 一格一格拆开，引号里的逗号不算分隔。 */
const cellsOf = (line: string) => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(part => part[1]?.replaceAll('""', '"') ?? part[2] ?? "");
export interface ExamTable { columns: string[]; rows: { cells: string[]; /** 和上面哪行一模一样，该删。 */ drop: boolean }[]; totals: string[]; }
/** 表格题。该删哪几行现算，再和标准答案对一遍；对不上就当普通文字给出来，不画错表。 */
function tableOf(input: string, expected: string): ExamTable | null {
  try {
    const data = JSON.parse(expected) as { rows: Record<string, string>[]; removedDuplicates: number; totals: Record<string, string> }, [head, ...lines] = input.trim().split("\n"), columns = cellsOf(head), seen = new Set<string>();
    const rows = lines.map(line => { const drop = seen.has(line); seen.add(line); return { cells: cellsOf(line), drop }; }), kept = rows.filter(row => !row.drop);
    const same = kept.length === data.rows.length && kept.every((row, at) => columns.every((name, index) => row.cells[index] === data.rows[at][name])) && rows.length - kept.length === data.removedDuplicates;
    return same ? { columns, rows, totals: Object.entries(data.totals).map(([currency, sum]) => `${currency} ${sum}`) } : null;
  } catch { return null; }
}
/** 带编号的材料一条一行；没编号的一句一行。 */
function linesOf(input: string): { code?: string; text: string }[] {
  const parts = input.split(/(?<=^|[。；\s])(?=[SL]\d{2}(?!\d))/).map(part => part.trim()).filter(Boolean);
  if (parts.length < 2) return input.split(/(?<=。)/).map(text => ({ text: text.trim() })).filter(item => item.text);
  return parts.map(part => { const found = /^([SL]\d{2})\s*[:：]?\s*([\s\S]*)$/.exec(part); return found ? { code: found[1], text: found[2] } : { text: part }; });
}
export interface ExamQuestion { id: string; title: string; table: ExamTable | null; lines: { code?: string; text: string }[]; expected: string; }
export function examQuestion(item: EvaluationCase): ExamQuestion {
  const input = item.input.replace(/^原创合成材料，非真实用户数据。\n/, "").trim(), table = tableOf(input, item.expected);
  return { id: item.id, title: item.title.replace(/^原创测试包\s*·\s*/, ""), table, lines: table ? [] : linesOf(input), expected: item.expected.replace("所有缺失、冲突和未获授权部分必须明确标注。", "").trim() };
}
export const examOpen = (suite: EvaluationSuite) => suite.materialsVisibility !== "private";
