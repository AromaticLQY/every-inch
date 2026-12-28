import { PICK_GROUPS, PICKS } from "../../content/picks.ts";
import { partsOf } from "./blanks.ts";
import type { PromptItem, PromptUse } from "./prompt-search.ts";
import { roleOf, type StepRole } from "./roles.ts";

const useOf = (role: StepRole, title: string): PromptUse => role === "swap" || /挑错|点一遍|确认|面试官|错题|演一遍/.test(title) ? "check" : role === "chat" || /采访|讲清楚|词表|规矩|小单子|分镜|方向|报数/.test(title) ? "think" : "make";
export function promptShelf(): PromptItem[] {
  return PICK_GROUPS.flatMap(group => group.slugs).flatMap(slug => {
    const pick = PICKS.find(item => item.slug === slug)!;
    return pick.steps.flatMap((step, index) => step.prompt ? [{ id: `${slug}-${index + 1}`, scene: slug, label: pick.short, title: step.title, use: useOf(roleOf(step.tool), step.title), tool: step.tool, text: step.prompt, blanks: partsOf(step.prompt).filter(part => "at" in part).length, paste: partsOf(step.prompt).some(part => "paste" in part), check: step.check }] : []);
  });
}
