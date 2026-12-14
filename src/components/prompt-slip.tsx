"use client";

import { useState } from "react";

/** 提示词直接露出来。点一下纸面就复制，太长的先收着。 */
export function PromptSlip({ text, label = "提示词" }: { text: string; label?: string }) {
  const long = text.split("\n").length > 12, [open, setOpen] = useState(!long), [state, setState] = useState<"" | "done" | "fail">("");
  async function copy() {
    if (window.getSelection()?.toString()) return;
    try { await navigator.clipboard.writeText(text); setState("done"); setTimeout(() => setState(""), 2400); } catch { setState("fail"); setOpen(true); }
  }
  return <div className="slip" data-open={open} data-state={state}>
    <pre onClick={() => void copy()} aria-label={label} tabIndex={0}>{text}</pre>
    <div className="slip-foot"><button type="button" className="button" onClick={() => void copy()}>{state === "done" ? "复制好了" : "复制提示词"}</button>{long && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "收起" : "看全文"}</button>}<span role="status">{state === "fail" ? "没复制上，请选中文字手动复制" : ""}</span></div>
  </div>;
}
