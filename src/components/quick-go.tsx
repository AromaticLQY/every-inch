"use client";

import { useState } from "react";
import { readProgress, saveProgress } from "./thing-store";
import { filled } from "@/lib/blanks";
import type { Thing, ThingDetail } from "@/lib/things";
import { glue } from "@/lib/words";

/** 马上就要离开这一页，等不了剪贴板慢慢写，所以用当场就能写完的老办法；不行再试新的。 */
function copyNow(text: string): boolean {
  const back = document.activeElement as HTMLElement | null, box = document.createElement("textarea");
  box.value = text; box.readOnly = true; box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; document.body.append(box); box.select(); box.setSelectionRange(0, text.length);
  let done = false; try { done = document.execCommand("copy"); } catch { /* 下面再试 */ }
  box.remove(); back?.focus({ preventScroll: true });
  if (!done) void navigator.clipboard?.writeText(text).catch(() => {});
  return done || Boolean(navigator.clipboard);
}
/** 一下办完两件事：提示词进剪贴板，那一家在新标签页打开。 */
export function QuickGo({ thing, detail, from }: { thing: Thing; detail: ThingDetail | null; from: "home" | "away" }) {
  const [state, setState] = useState<"" | "done" | "fail">(""), name = thing[from].product, quick = detail?.quick?.[from];
  if (!detail) return <p className="split-go" aria-hidden="true" />;
  if (!quick) return null;
  const at = quick.step, step = at === null ? null : detail.steps[at];
  function take() {
    if (at === null || !step?.prompt) return;
    setState(copyNow(filled(step.prompt, [])) ? "done" : "fail");
    const past = readProgress(thing.slug); if (past && !past.done) return;
    saveProgress({ slug: thing.slug, label: thing.label, case: detail!.first, say: name, step: at, of: detail!.steps.length, title: step.title, done: false });
  }
  return <p className="split-go"><a href={quick.url} target="_blank" rel="noopener noreferrer" onClick={take}>{step ? glue("复制提示词，打开", name) : glue("打开", name)}</a>
    <span role="status">{state === "done" ? "复制好了，过去粘贴，把【】里的换成你的。" : state === "fail" ? "没复制上，提示词在下面。" : ""}</span></p>;
}
