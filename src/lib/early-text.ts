import { BASE } from "./mode.ts";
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

/** 正文要到浏览器里照地址重拼的几页，和部件自己会读地址的几页。别的页不看地址，不用等。 */
export const REDRAWN = ["versus", "search", "tools", "methods", "discover", "evaluations"], READERS = ["", "choose", "models", "stacks", "local", "open-source", "prompts", "me/trials", "picks/[^/]+"];
/**
 * 静态版打包时不知道链接里带了什么条件，摆好之前先别亮出来，免得别人看到的是另外几家。
 * 谁读地址，谁接手以后说一声“摆好了”（settle）。要重拼的几页，趁这时候就去取数据，不等别的脚本。
 * 6 秒还没好，先亮出默认的，顶上写明还没照链接换（late）；取到了再换。
 */
export const askedScript = (base = BASE) => `if(location.search.length>1){var w=location.pathname.slice(${base.length}).replace(/^\\/|\\/$/g,""),r=/^(${REDRAWN.join("|")})$/.test(w);if(r||/^(${READERS.join("|").replaceAll("/", "\\/")})$/.test(w)){var d=document.documentElement;d.dataset.asked="";setTimeout(function(){if("asked" in d.dataset)d.dataset.asked="late"},6e3);if(r){var l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="${base}/catalog.json";document.head.append(l)}}}`;
export const settle = () => { delete document.documentElement.dataset.asked; };
