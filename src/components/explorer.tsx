"use client";

import Link from "next/link";
import { useState } from "react";
import { useChosen } from "./chosen";
import { useEarly } from "./early";
import { boardFor, isBar, leaders, ranked, type Board } from "@/lib/boards";
import type { Check } from "@/lib/cross-check";
import { monthOf, shortName } from "@/lib/evidence-label";
import type { PickCondition, PickEvidence, Strength } from "@/lib/picks";
import type { Usage } from "@/lib/rights";
import { inline, productOf } from "@/lib/tools";
import { Stage } from "./stage";
import { ToolMark } from "./tool-mark";

export type ExplorerScene = {
  slug: string; title: string; short: string; chooseTitle: string; /** 一打开先选中哪种情况。 */ first: string; conditions: PickCondition[]; boards: Board[];
  evidence: Pick<PickEvidence, "id" | "name" | "testedAt" | "grade">[]; /** 每种情况：结论有多硬，盲测里站不站得住，能不能拿去商用。 */ checks: Record<string, { strength: string; blind: Check | null; usage: Usage | null }>;
};
/** 画不成图的，说一声为什么。 */
const NO_CHART: Record<Strength, string> = { own: "这条没有测评，是我们的建议", official: "没有分数可比，这是官方的说法", guide: "没有分数可比，这是教程里的说法", study: "没有分数可比，这是一项研究的结论", blind: "这一项数的是办成了几次，名次在下面", one: "没有分数可比，只有文字评价", two: "没有分数可比，只有文字评价" };
type Pick_ = { condition: string | null; board: string | null };
const opening = (scene: ExplorerScene, asked?: string): Pick_ => {
  const condition = scene.conditions.find(item => item.id === asked)?.id ?? scene.first;
  return { condition, board: boardFor(scene.boards, condition)?.id ?? null };
};

/** 说出情况，柱子当场换名次，底下就是答案。 */
export function Explorer({ scene, asked }: { scene: ExplorerScene; asked?: string }) {
  const slug = scene.slug, [now, setNow] = useState(() => opening(scene, asked));
  const condition = scene.conditions.find(item => item.id === now.condition) ?? null, board = scene.boards.find(item => item.id === now.board) ?? null;
  const sourceOf = (id: string) => { const item = scene.evidence.find(entry => entry.id === id); return item ? { name: shortName(item.name), month: monthOf(item.testedAt), grade: item.grade } : null; };

  // 地址跟着选择走，刷新、分享、后退都回得到同一个答案。
  const shared = useChosen();
  function remember(next: Pick_) {
    shared?.set(scene.conditions.find(item => item.id === next.condition)?.pick ?? null); setNow(next);
    window.history.replaceState(null, "", `${window.location.pathname}${next.condition ? `?for=${next.condition}` : ""}${window.location.hash}`);
  }
  const choose = (id: string) => remember({ condition: id, board: boardFor(scene.boards, id)?.id ?? null });
  const switchBoard = (id: string) => { const next = scene.boards.find(item => item.id === id), keep = next?.on.includes(now.condition ?? "") ? now.condition : next?.on[0] ?? null; remember({ condition: keep, board: id }); };

  const select = useEarly<HTMLSelectElement>(field => { if (field.value && field.value !== now.condition) choose(field.value); });

  const pick = condition?.pick ?? null, best = !condition && board && isBar(board) ? leaders(board) : [];
  const name = condition ? condition.pick ?? condition.instead! : best.join("和");
  const rival = board && isBar(board) && !board.jobs ? ranked(board).map(row => row.name).find(item => productOf(item) && productOf(item) !== productOf(pick ?? best[0] ?? "")) : undefined;
  const lead = pick ?? best[0], duel = lead && productOf(lead) && rival ? `/versus?t=${productOf(lead)},${productOf(rival)}` : null;
  const sources = condition?.evidence.flatMap(id => sourceOf(id) ?? []) ?? [];
  const check = condition ? scene.checks[condition.id] : null;
  const known = Boolean(pick && productOf(pick)) || Boolean(pick && scene.boards.some(item => isBar(item) ? item.rows.some(row => row.name === pick) : item.cols.includes(pick)));

  return <div className="explorer" data-scene={slug}>
    <div className="explorer-main">
      <div className="cases">
        <h3 id={`cases-${slug}`}>{scene.chooseTitle}</h3>
        <label className="cases-select"><span className="sr-only">{scene.chooseTitle}</span><select ref={select} value={now.condition ?? ""} onChange={event => choose(event.target.value)}>{!now.condition && <option value="">选一种情况</option>}{scene.conditions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <ul aria-labelledby={`cases-${slug}`}>{scene.conditions.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === now.condition} onClick={() => choose(item.id)}><span>{item.label}</span><em>{item.pick ?? item.instead}</em>{item.pick && item.pick !== "手上的聊天 AI" ? <ToolMark name={item.pick} size={22} /> : <i className="mark-blank" aria-hidden="true" />}</button></li>)}</ul>
      </div>
      <Stage boards={scene.boards} board={board} pick={pick} onBoard={switchBoard} source={board ? sourceOf(board.evidence) : null} say={{ big: name, why: condition ? NO_CHART[condition.strength] : "", tool: known ? pick : null }} />
      <div className="answer" aria-live="polite">
        <div className="answer-name">{known && pick ? <ToolMark name={pick} size={52} /> : best[0] && <ToolMark name={best[0]} size={52} />}<div><h3>{condition ? pick ? `${check!.blind?.lines.length && check!.blind.say ? "先试" : "用"}${/^[A-Z]/i.test(name) ? " " : ""}${name}` : name : name}</h3><p>{condition ? <>{check!.strength}{sources.length > 0 && `：${sources.map(item => `${item.name}，${item.month}`).join("；")}`}</> : "这一项最高，没对上哪种具体情况"}</p></div></div>
        {condition && <dl><div><dt>为什么</dt><dd>{condition.because}{condition.local && <> 还有一条路：把 AI 装在自己电脑上，材料整份给它也不出门。<Link className="text-inline" href="/local">看你的电脑能跑哪款</Link></>}</dd></div><div><dt>什么时候别这么选</dt><dd>{condition.unless}</dd></div>{check!.blind && <div><dt>放到盲测里看</dt><dd>{check!.blind.lines.length > 0 && <ul className="blind">{check!.blind.lines.map(line => <li key={line.id} data-top={line.top || undefined}><Link href="#blind">{line.label}</Link><b>{line.text}</b></li>)}</ul>}{check!.blind.say}</dd></div>}{check!.usage && <div><dt>拿去商用</dt><dd>{check!.usage.label && <><b>{check!.usage.label}</b>。</>}{check!.usage.text} <Link className="text-inline" href={check!.usage.href}>看出处</Link></dd></div>}</dl>}
        <div className="answer-go"><Link className="button" href="#use">照着做一遍</Link>{duel && <Link className="button secondary" href={duel}>和{inline(rival!)}摆一起比</Link>}</div>
      </div>
    </div>
  </div>;
}
