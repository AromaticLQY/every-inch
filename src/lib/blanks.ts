export type Part = { text: string } | { at: number; hint: string; name: string } | { paste: string };
/** 【】里写着“粘贴……”的，材料到对方那边再贴；其余的空，在这里就能填。 */
export function partsOf(text: string): Part[] {
  let at = 0, end = 0; const parts: Part[] = [];
  for (const found of text.matchAll(/【([^】]+)】/g)) {
    const before = text.slice(end, found.index), hint = found[1]; if (before) parts.push({ text: before });
    const name = before.split("\n").at(-1)!.replace(/^[-\d.\s]+/, "").replace(/[：:\s]+$/, "") || before.trim().split("\n").at(-1)?.replace(/[：:\s]+$/, "") || hint;
    parts.push(/^(粘贴|贴)/.test(hint) ? { paste: hint } : { at: at++, hint, name }); end = found.index + found[0].length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}
export const filled = (text: string, values: string[]) => partsOf(text).map(part => "text" in part ? part.text : "paste" in part ? `【${part.paste}】` : values[part.at]?.trim() || `【${part.hint}】`).join("");
