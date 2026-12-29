import type { Ask } from "./ask.ts";
/** 提示词按用处分三种：开工前想清楚、动手做、做完挑毛病。 */
export type PromptUse = "think" | "make" | "check";
export const USE_NAME: Record<PromptUse, string> = { think: "先想清楚", make: "动手做", check: "挑毛病" };
export const PROMPT_KEYS = ["q", "use"] as const;
export const readPrompts = (ask: Ask): { q: string; use: PromptUse | null } => { const [use] = ask("use"); return { q: (ask("q")[0] ?? "").slice(0, 60), use: use && Object.hasOwn(USE_NAME, use) ? use as PromptUse : null }; };
export interface PromptItem { id: string; scene: string; label: string; title: string; use: PromptUse; /** 交给谁。 */ tool: string; text: string; /** 有几个空要填。 */ blanks: number; /** 要不要贴材料。 */ paste: boolean; check: string; }
const plain = (text: string) => text.toLowerCase().replace(/\s+/g, "");
/** 几个词都要沾上。 */
export function searchPrompts(items: PromptItem[], query: string, use: PromptUse | null): PromptItem[] {
  const words = query.toLowerCase().split(/[\s，,、]+/).filter(Boolean).map(plain);
  return items.filter(item => (!use || item.use === use) && words.every(word => plain(`${item.label}${item.title}${item.text}`).includes(word)));
}
