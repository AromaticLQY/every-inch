import { BASE } from "./mode.ts";

/** 网站自己的几项信息，从环境变量里读，构建和运行时都要有。没填的，页面上就不出现，不拿假的顶上。 */
export type Site = { url?: string; contact?: { href: string; label: string }; operator?: string; icp?: string };
type Env = Record<string, string | undefined>;

export const NAME = "寸有所长";
export const TAGLINE = "这件事，用哪个 AI";
/** 名字取自“尺有所短，寸有所长”：没有一款 AI 样样都好，每一款都有拿手的地方。 */
export const PITCH = "没有一款 AI 样样都好。说出你要做的事，看谁拿手、怎么搭配、怎么做。每个分数都写着谁测的、哪天测的。";

/** 只认 https 的域名，本机调试时认 http。后面带的路径一律去掉。 */
function origin(value?: string) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(/^https?:\/\//.test(value.trim()) ? value.trim() : `https://${value.trim()}`);
    return url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1" ? url.origin : undefined;
  } catch { return undefined; }
}
function contact(value?: string): Site["contact"] {
  const text = value?.trim();
  if (!text) return undefined;
  if (/^[^\s@:/?]+@[^\s@:/?]+\.[^\s@:/?]+$/.test(text)) return { href: `mailto:${text}`, label: text };
  if (!/^https:\/\//.test(text)) return undefined;
  try { const url = new URL(text); return { href: url.href, label: url.host + (url.pathname === "/" ? "" : url.pathname) }; } catch { return undefined; }
}
export function readSite(env: Env = process.env): Site {
  const home = origin(env.SITE_URL) ?? origin(env.VERCEL_PROJECT_PRODUCTION_URL);
  return { url: home && home + BASE, contact: contact(env.SITE_CONTACT), operator: env.SITE_OPERATOR?.trim() || undefined, icp: env.SITE_ICP?.trim() || undefined };
}

/** 发到群里时那张卡片。网址没填就不给图：图的地址得是完整的。 */
export function shareCard(image = "home", site = readSite()) {
  return { type: "website" as const, locale: "zh_CN", siteName: NAME, ...(site.url ? { images: [{ url: `${site.url}/share/${image}.png`, width: 1200, height: 630 }] } : {}) };
}
