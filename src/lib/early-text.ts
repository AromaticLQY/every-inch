/**
 * 大输入框里的字，React 接手页面时会冲回原样。layout 里的小脚本先替访客记着，接手后再放回去。
 * 这段脚本要写进服务端的 HTML，所以单独放，不能和 "use client" 的文件在一起。
 */
export const EARLY_SCRIPT = `addEventListener("input",function(e){if(e.target.tagName==="TEXTAREA")e.target.early=e.target.value},true)`;

/** 一块地方里，接手前就写过字的大输入框：id 和当时的内容。 */
export function earlyTexts(area: ParentNode | null): Record<string, string> {
  const kept: Record<string, string> = {};
  for (const field of area?.querySelectorAll("textarea") ?? []) { const early = (field as HTMLTextAreaElement & { early?: string }).early; if (early !== undefined) kept[field.id] = early; }
  return kept;
}
