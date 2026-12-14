"use client";

import { useState } from "react";
import { useChosen } from "./chosen";
import { PromptSlip } from "./prompt-slip";
import { ToolMark } from "./tool-mark";

export type RelayStep = { title: string; tool: string; why?: string; check?: string; prompt?: string };
type Role = "pick" | "swap" | "chat" | "self";
/** 从“用什么”这句话看出这一步交给谁。同一个接力里颜色只有四种。 */
const roleOf = (tool: string): Role => /选出来|还是这一款|即梦/.test(tool) ? "pick" : /换另?一/.test(tool) ? "swap" : /聊天的 AI/.test(tool) ? "chat" : "self";
const WHO: Record<Role, string> = { pick: "选出来的那款", swap: "换另一个 AI", chat: "平时聊天的 AI", self: "你自己" };

/** 接力：哪一步给谁，为什么换手。点一步看细节。 */
export function Relay({ steps, chosen: given = null, compact = false }: { steps: RelayStep[]; chosen?: string | null; compact?: boolean }) {
  const [at, setAt] = useState(0), step = steps[at], shared = useChosen(), name = shared ? shared.name : given, chosen = name === "手上的聊天 AI" ? null : name;
  const face = (tool: string) => { const role = roleOf(tool); return <span className="relay-face" data-role={role}>{role === "pick" && chosen ? <ToolMark name={chosen} size={compact ? 26 : 34} /> : <i aria-hidden="true">{role === "pick" ? "选" : role === "swap" ? "换" : role === "chat" ? "聊" : "你"}</i>}</span>; };
  const who = (tool: string) => { const role = roleOf(tool); return role === "pick" && chosen ? chosen : WHO[role]; };
  if (compact) return <ol className="relay is-compact">{steps.map(item => <li key={item.title}>{face(item.tool)}<b>{item.title}</b><span>{who(item.tool)}</span></li>)}</ol>;
  return <div className="relay-full">
    <ol className="relay">{steps.map((item, index) => <li key={item.title}><button type="button" aria-pressed={index === at} aria-controls="relay-detail" onClick={() => setAt(index)}>{face(item.tool)}<b>{item.title}</b><span>{who(item.tool)}</span></button></li>)}</ol>
    <div className="relay-detail" id="relay-detail">
      <div><h3>{step.title}</h3><p className="relay-tool">{step.tool}</p><p>{step.why}</p><p className="relay-check"><b>往下走之前看一眼</b>{step.check}</p>{at < steps.length - 1 && <button type="button" className="button secondary" onClick={() => setAt(at + 1)}>下一步：{steps[at + 1].title}</button>}</div>
      {step.prompt ? <PromptSlip key={step.title} text={step.prompt} /> : <p className="relay-hand">这一步不用提示词。</p>}
    </div>
  </div>;
}
