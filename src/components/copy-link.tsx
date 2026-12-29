"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

/** 把现在这一页的地址复制走。选过什么都写在地址里，对方打开看到的是同一个答案。 */
export function CopyLink({ label }: { label: string }) {
  const [state, setState] = useState<"" | "done" | "fail">("");
  async function copy() { try { await navigator.clipboard.writeText(window.location.href); setState("done"); } catch { setState("fail"); } setTimeout(() => setState(""), 2600); }
  const said = state === "done" ? "复制好了" : state === "fail" ? "没复制成，从地址栏复制吧" : "";
  // 播报的那句放在按钮外面：包在里面，读屏会把按钮念成没有名字。
  return <><button type="button" className="button ghost copy-link" onClick={copy}>{state === "done" ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}{said || label}</button><span className="sr-only" role="status">{said}</span></>;
}
