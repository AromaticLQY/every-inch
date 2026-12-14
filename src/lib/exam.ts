/** 考题的展示层：只去掉每题重复的套话，不改动冻结的题目本身。 */
import type { Catalog, EvaluationCase, EvaluationSuite } from "./domain.ts";

const csvText = (expected: string) => {
  try {
    const data = JSON.parse(expected) as { rows?: Record<string, string>[]; removedDuplicates?: number; missingAmounts?: number };
    if (!data.rows?.length) return null;
    const columns = ["id", "amount", "currency"], cell = (value = "") => /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
    return [columns.join(","), ...data.rows.map(row => columns.map(name => cell(row[name])).join(","))].join("\n") + `\n\n删掉重复 ${data.removedDuplicates ?? 0} 行，金额空着的 ${data.missingAmounts ?? 0} 行要保留。`;
  } catch { return null; }
};
export interface ExamQuestion { id: string; title: string; input: string; expected: string; }
export function examQuestion(item: EvaluationCase): ExamQuestion {
  const expected = item.expected.replace("所有缺失、冲突和未获授权部分必须明确标注。", "").trim();
  return { id: item.id, title: item.title.replace(/^原创测试包\s*·\s*/, ""), input: item.input.replace(/^原创合成材料，非真实用户数据。\n/, "").trim(), expected: csvText(expected) ?? expected };
}
export const examOpen = (suite: EvaluationSuite) => suite.materialsVisibility !== "private";
export function readExam(catalog: Catalog, taskId: string, caseId?: string | string[]): ExamQuestion | null {
  if (typeof caseId !== "string") return null;
  const suite = catalog.suites.find(item => item.taskId === taskId), found = suite?.cases.find(item => item.id === caseId);
  return suite && found && examOpen(suite) ? examQuestion(found) : null;
}
