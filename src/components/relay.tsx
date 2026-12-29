"use client";

import { useState } from "react";
import { useChosen } from "./chosen";
import { PromptSlip } from "./prompt-slip";
import { ToolMark } from "./tool-mark";
import { roleOf, type StepRole } from "@/lib/roles";
import { glue } from "@/lib/words";

export type RelayStep = { title: string; tool: string; why?: string; check?: string; prompt?: string };
const WHO: Record<StepRole, string> = { pick: "选出来的那款", swap: "换另一个 AI", chat: "平时聊天的 AI", self: "你自己" };

/** 接力：哪一步给谁，为什么换手。点一步看细节。 */
export function Relay({ steps, critics }: { steps: RelayStep[]; /** 用了哪款，挑错时换谁。没选具体哪款的，看空名字那一条。 */ critics: Record<string, string> }) {
  const [at, setAt] = useState(0), step = steps[at], name = useChosen()?.name ?? null, chosen = name === "手上的聊天 AI" ? null : name, critic = critics[chosen ?? ""] ?? critics[""];
  const face = (tool: string) => { const role = roleOf(tool); return <span className="relay-face" data-role={role}>{role === "pick" && chosen ? <ToolMark name={chosen} size={34} /> : role === "swap" && critic ? <ToolMark name={critic} size={34} /> : <i aria-hidden="true">{role === "pick" ? "选" : role === "swap" ? "换" : role === "chat" ? "聊" : "你"}</i>}</span>; };
  const who = (tool: string) => { const role = roleOf(tool); return role === "pick" && chosen ? chosen : role === "swap" && critic ? `换一家，${glue("比如", critic)}` : WHO[role]; };
  return <div className="relay-full">
    <ol className="relay">{steps.map((item, index) => <li key={item.title}><button type="button" aria-pressed={index === at} aria-controls="relay-detail" onClick={() => setAt(index)}>{face(item.tool)}<b>{item.title}</b><span>{who(item.tool)}</span></button></li>)}</ol>
    <div className="relay-detail" id="relay-detail">
      <div><h3>{step.title}</h3><p className="relay-tool">{step.tool}</p><p>{step.why}</p><p className="relay-check"><b>往下走之前看一眼</b>{step.check}</p>{at < steps.length - 1 && <button type="button" className="button secondary" onClick={() => setAt(at + 1)}>下一步：{steps[at + 1].title}</button>}</div>
      {step.prompt ? <PromptSlip key={step.title} text={step.prompt} /> : <p className="relay-hand">这一步不用提示词。</p>}
    </div>
  </div>;
}
