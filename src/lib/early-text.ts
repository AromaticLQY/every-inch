import { inSite } from "./mode.ts";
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

/**
 * 静态版打包时不知道链接里带了什么条件，摆好之前先别亮出来，免得别人看到的是另外几家。
 * 要在浏览器里拼的那几页，趁这时候就去取数据，不等别的脚本。最多等 6 秒：脚本没取到的话，看默认的也比空着强。
 */
export const ASKED_SCRIPT = `if(location.search.length>1){var d=document.documentElement;d.dataset.asked="";setTimeout(function(){delete d.dataset.asked},6e3);if(/\\/(versus|search|tools|methods|discover|evaluations)$/.test(location.pathname)){var l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="${inSite("/catalog.json")}";document.head.append(l)}}`;
export const settle = () => { delete document.documentElement.dataset.asked; };
