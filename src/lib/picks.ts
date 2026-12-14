import { productOf } from "./tools.ts";

/** 结论靠什么撑着。没有测评就直说，不能写得像测过。 */
export type Strength = "two" | "one" | "official" | "guide" | "own";
export const STRENGTH: Record<Strength, string> = {
  two: "两份测评说法一致", one: "只有一份测评", official: "官方说法，没有测评", guide: "来自教程，没有测评", own: "我们的建议，没有测评",
};
export type EvidenceKind = "external" | "study" | "official" | "guide";
export const EVIDENCE_KIND: Record<EvidenceKind, string> = { external: "外部测评", study: "研究", official: "官方或公告", guide: "第三方教程" };
export interface PickEvidence { id: string; name: string; url: string; /** 测试或发布日期；页面没写就是 null。 */ testedAt: string | null; kind: EvidenceKind; how: string; limit: string; }
export interface PickCondition { id: string; label: string; pick: string | null; instead?: string; because: string; unless: string; strength: Strength; evidence: string[]; }
export interface PickDrill { question: string; options: { text: string; why: string; right?: boolean }[]; }
export interface PickStep { title: string; tool: string; why: string; check: string; prompt?: string; }
export interface ScenePick {
  slug: string; line: "work" | "feeling"; /** 句子开头，接标题要读得通。 */ want: string; title: string; /** 目录和切换按钮上的短名字。 */ short: string; ask: string; lead: string; chooseTitle: string; checkedAt: string; keywords: string[];
  conditions: PickCondition[];
  clashTitle?: string; clashes?: { about: string; /** 哪一边是好评，决定颜色。 */ good: "a" | "b"; a: { text: string; evidence: string }; b: { text: string; evidence: string }; advice: string }[];
  proof?: { title: string; tiles: { big: string; text: string; detail: string; evidence: string }[]; verdict: string };
  ideas: { title: string; text: string; bad?: string; good?: string; evidence: string[] }[]; drills: PickDrill[];
  enough: { title: string; text: string }; maker?: boolean; steps: PickStep[]; rescues: { problem: string; fix: string }[];
  earn: { title: string; who: string; offers: { name: string; gives: string; price: string }[]; first: string[]; never: { text: string; evidence?: string }[] };
  evidence: PickEvidence[]; next: string[];
}

/** 搜“PPT”“小红书 风格”时，先给出已有结论的场景。 */
export function findPicks(picks: ScenePick[], query: string): ScenePick[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const words = text.split(/\s+/);
  return picks.filter(pick => words.some(word => pick.title.toLowerCase().includes(word) && word.length > 1 || pick.keywords.some(key => word.includes(key) || key.length > 1 && word.length > 1 && key.includes(word))));
}

/** 工具页要用：哪些场景、哪种情况下会选到它。 */
export const choicesFor = (picks: ScenePick[], productId: string) => picks.flatMap(pick => pick.conditions.filter(item => item.pick && productOf(item.pick) === productId).map(item => ({ slug: pick.slug, id: item.id, title: pick.title, label: item.label, strength: item.strength })));

/** 返回内容里的硬伤：引用了不存在的依据、没写依据却说有测评、题目没有唯一答案。 */
export function checkPick(pick: ScenePick): string[] {
  const issues: string[] = [], byId = new Map(pick.evidence.map(item => [item.id, item]));
  const known = (id: string, where: string) => { if (!byId.has(id)) issues.push(`${pick.slug}：${where} 引用了不存在的依据 ${id}`); };
  for (const item of pick.conditions) {
    item.evidence.forEach(id => known(id, item.label));
    const tests = item.evidence.filter(id => byId.get(id)?.kind === "external").length;
    if (item.strength === "two" && tests < 2) issues.push(`${pick.slug}：${item.label} 写了两份测评，实际 ${tests} 份`);
    if (item.strength === "one" && tests !== 1) issues.push(`${pick.slug}：${item.label} 写了一份测评，实际 ${tests} 份`);
    if ((item.strength === "official" || item.strength === "guide") && !item.evidence.length) issues.push(`${pick.slug}：${item.label} 没有给出处`);
    if (!item.pick && !item.instead) issues.push(`${pick.slug}：${item.label} 既没选工具，也没说该怎么办`);
  }
  for (const drill of pick.drills) if (drill.options.filter(option => option.right).length !== 1) issues.push(`${pick.slug}：题目“${drill.question}”要有且只有一个对的`);
  pick.clashes?.forEach(item => { known(item.a.evidence, item.about); known(item.b.evidence, item.about); });
  pick.proof?.tiles.forEach(item => known(item.evidence, item.text));
  pick.ideas.forEach(item => item.evidence.forEach(id => known(id, item.title)));
  pick.earn.never.forEach(item => item.evidence && known(item.evidence, item.text));
  for (const item of pick.evidence) { if (!item.url.startsWith("https://")) issues.push(`${pick.slug}：${item.name} 的链接不是 https`); if (item.testedAt && item.testedAt > pick.checkedAt) issues.push(`${pick.slug}：${item.name} 的日期晚于核对日期`); }
  return issues;
}
