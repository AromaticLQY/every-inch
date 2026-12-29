import { FETCHED } from "@/lib/arena";
import { getCatalog } from "@/lib/content";
import { ALL } from "@/lib/models";
import { notes } from "@/lib/notes";
import { readSite } from "@/lib/site";
import { PICKS } from "../../content/picks";


/** 只列有正文的页。没填网址就给一张空表，不写错域名。 */
async function pages(): Promise<{ url: string; lastModified?: string }[]> {
  const { url } = readSite();
  if (!url) return [];
  const catalog = await getCatalog();
  const paths = ["/", "/picks", "/choose", "/models", "/versus", "/discover", "/evaluations", "/learn", "/method", "/methods", "/stacks", "/routes", "/tools", "/open-source", "/local", "/prompts", "/about",
    ...notes().map(item => `/learn/${item.id}`), ...ALL.map(item => `/models/${item.slug}`),
    ...PICKS.map(item => `/picks/${item.slug}`), ...catalog.scenarios.map(item => `/scenarios/${item.slug}`), ...catalog.methods.map(item => `/methods/${item.slug}`),
    ...catalog.suites.map(item => `/evaluations/${item.slug}`), ...catalog.products.map(item => `/tools/${item.slug}`), ...catalog.updates.map(item => `/discover/${item.slug}`)];
  // 只有跟着榜单走的几页，知道哪天变过。
  const dated = new Set(["/", "/picks", "/choose", "/models", "/versus", "/discover", "/evaluations", "/learn"]);
  return paths.map(path => ({ url: `${url}${path === "/" ? "" : path}`, ...(dated.has(path) ? { lastModified: FETCHED } : {}) }));
}
/** 给搜索引擎看的站点地图。 */
export async function sitemap(): Promise<Response> {
  const safe = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;"), list = (await pages()).map(item => `<url>\n<loc>${safe(item.url)}</loc>\n${item.lastModified ? `<lastmod>${item.lastModified}</lastmod>\n` : ""}</url>\n`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list}</urlset>\n`, { headers: { "content-type": "application/xml" } });
}
