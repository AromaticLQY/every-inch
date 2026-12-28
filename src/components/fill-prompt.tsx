"use client";

import { Fragment, useState, type ReactNode } from "react";
import { filled, partsOf } from "@/lib/blanks";

const room = (text: string) => Math.min(24, [...text].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 1 : .58), 0) + 1.1);

/** 提示词里的空，当场就能填。填几个算几个，没填的照原样留着。 */
export function FillPrompt({ text, onCopy, children }: { text: string; onCopy: () => void; children?: ReactNode }) {
  const [values, setValues] = useState<string[]>([]), [state, setState] = useState<"" | "done" | "fail">(""), parts = partsOf(text);
  async function copy() { try { await navigator.clipboard.writeText(filled(text, values)); setState("done"); } catch { setState("fail"); } onCopy(); }
  return <div className="fill" data-state={state}>
    <div className="fill-text">{parts.map((part, index) => <Fragment key={index}>{"text" in part ? part.text : "paste" in part ? <span className="fill-paste">{part.paste}</span> : <input value={values[part.at] ?? ""} placeholder={part.hint} aria-label={part.name} maxLength={200} autoComplete="off" style={{ width: `${room(values[part.at] || part.hint)}em` }} onChange={event => { const next = [...values]; next[part.at] = event.target.value; setValues(next); setState(""); }} />}</Fragment>)}</div>
    <div className="fill-foot"><button type="button" className="button" onClick={() => void copy()}>{state === "done" ? "复制好了" : "复制这一条"}</button>{children}<span role="status">{state === "fail" ? "没复制上，从下面选中文字复制" : ""}</span></div>
    {state === "fail" && <pre tabIndex={0}>{filled(text, values)}</pre>}
  </div>;
}
