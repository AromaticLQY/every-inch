import type { ShelfCell } from "./shelf-match.ts";
import { productOf } from "./tools.ts";

/** 结论靠什么撑着。没有测评就直说，不能写得像测过。 */
export type Strength = "blind" | "two" | "one" | "study" | "official" | "guide" | "own";
export const STRENGTH: Record<Strength, string> = {
  blind: "大样本盲测第一梯队", two: "两份测评说法一致", one: "只有一份测评", study: "有一项研究，没有测评", official: "官方说法，没有测评", guide: "来自教程，没有测评", own: "我们的建议，没有测评",
};
/** 一份测评的成色。 */
export type Grade = "blind" | "open" | "closed" | "solo";
export const GRADE: Record<Grade, { name: string; note: string }> = {
  blind: { name: "大样本盲测", note: "两份匿名答案，真人挑更好的那份，挑过成千上万次" },
  open: { name: "公开测评", note: "题目和打分办法都公开，别人能照着再测一遍" },
  closed: { name: "机构测评", note: "有机构、有流程，题目没公开" },
  solo: { name: "个人测评", note: "一个人或一家网站自己打的分，只供参考" },
};
export type EvidenceKind = "external" | "study" | "official" | "guide";
export const EVIDENCE_KIND: Record<EvidenceKind, string> = { external: "外部测评", study: "研究", official: "官方或公告", guide: "第三方教程" };
export interface PickEvidence { id: string; name: string; url: string; /** 测试或发布日期；页面没写就是 null。 */ testedAt: string | null; kind: EvidenceKind; /** 测评和研究必须写，官方说法和教程没有。 */ grade?: Grade; how: string; limit: string; }
/** 靠盲测撑着的推荐：哪一项，在国内的里面比还是全放一起比。 */
export interface BlindProof { test: string; pool: "home" | "all"; }
export interface PickCondition { id: string; label: string; pick: string | null; instead?: string; because: string; unless: string; strength: Strength; evidence: string[]; blind?: BlindProof; /** 材料不想传出去的情况，装一款在自己电脑上也是一条路。 */ local?: true; }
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
  /** 大家常问、又没有可信测评的几款，只比条款，不排名次。 */
  shelf?: { title: string; lead: string; rows: { name: string; free: ShelfCell; data: ShelfCell }[]; missing: string };
}

/** 搜“PPT”“小红书 风格”时，先给出已有结论的场景。 */
export function findPicks(picks: ScenePick[], query: string): ScenePick[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const words = text.split(/\s+/);
  return picks.filter(pick => words.some(word => pick.title.toLowerCase().includes(word) && word.length > 1 || pick.keywords.some(key => word.includes(key) || key.length > 1 && word.length > 1 && key.includes(word))));
}

/** 把“几份测评”说到底：是公开的、机构的，还是一个人打的分。 */
export function strengthText(condition: PickCondition, evidence: Pick<PickEvidence, "id" | "kind" | "grade">[]): string {
  if (condition.blind) return `大样本盲测，${condition.blind.pool === "home" ? "国内" : "国内外放一起"}第一梯队`;
  const grades = condition.evidence.flatMap(id => { const item = evidence.find(entry => entry.id === id); return item?.kind === "external" && item.grade ? [item.grade] : []; });
  if (condition.strength === "one" && grades[0]) return grades[0] === "solo" ? "只有一份个人测评，仅供参考" : `有一份${GRADE[grades[0]].name}`;
  if (condition.strength === "two") return grades.every(item => item === "solo") ? "两份个人测评说法一致" : STRENGTH.two;
  return STRENGTH[condition.strength];
}

/** 工具页要用：哪些场景、哪种情况下会选到它。 */
export const choicesFor = (picks: ScenePick[], productId: string) => picks.flatMap(pick => pick.conditions.filter(item => item.pick && productOf(item.pick) === productId).map(item => ({ slug: pick.slug, id: item.id, title: pick.title, label: item.label, strength: strengthText(item, pick.evidence) })));

/** 返回内容里的硬伤：引用了不存在的依据、没写依据却说有测评、题目没有唯一答案。 */
export function checkPick(pick: ScenePick): string[] {
  const issues: string[] = [], byId = new Map(pick.evidence.map(item => [item.id, item]));
  const known = (id: string, where: string) => { if (!byId.has(id)) issues.push(`${pick.slug}：${where} 引用了不存在的依据 ${id}`); };
  for (const item of pick.conditions) {
    item.evidence.forEach(id => known(id, item.label));
    const tests = item.evidence.filter(id => byId.get(id)?.kind === "external").length;
    if (item.strength === "two" && tests < 2) issues.push(`${pick.slug}：${item.label} 写了两份测评，实际 ${tests} 份`);
    if (item.strength === "one" && tests !== 1) issues.push(`${pick.slug}：${item.label} 写了一份测评，实际 ${tests} 份`);
    if (item.strength === "study" && !item.evidence.some(id => byId.get(id)?.kind === "study")) issues.push(`${pick.slug}：${item.label} 说有研究，没给是哪一项`);
    if ((item.strength === "official" || item.strength === "guide") && !item.evidence.length) issues.push(`${pick.slug}：${item.label} 没有给出处`);
    if (!item.pick && !item.instead) issues.push(`${pick.slug}：${item.label} 既没选工具，也没说该怎么办`);
  }
  for (const drill of pick.drills) if (drill.options.filter(option => option.right).length !== 1) issues.push(`${pick.slug}：题目“${drill.question}”要有且只有一个对的`);
  pick.clashes?.forEach(item => { known(item.a.evidence, item.about); known(item.b.evidence, item.about); });
  pick.proof?.tiles.forEach(item => known(item.evidence, item.text));
  pick.ideas.forEach(item => item.evidence.forEach(id => known(id, item.title)));
  pick.earn.never.forEach(item => item.evidence && known(item.evidence, item.text));
  for (const item of pick.evidence) { if ((item.kind === "external" || item.kind === "study") !== Boolean(item.grade)) issues.push(`${pick.slug}：${item.name} 的成色没写对`); if (!item.url.startsWith("https://")) issues.push(`${pick.slug}：${item.name} 的链接不是 https`); if (item.testedAt && item.testedAt > pick.checkedAt) issues.push(`${pick.slug}：${item.name} 的日期晚于核对日期`); }
  return issues;
}
