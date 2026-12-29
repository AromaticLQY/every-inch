import { getCatalog } from "@/lib/content";
import { atom, entries } from "@/lib/feed";
import { readSite } from "@/lib/site";

export const dynamic = "force-dynamic";
/** 填了网址就用填的；没填时只在当前这台机器上看，跟着打开的地址走，也不让中间的缓存存下来。 */
export async function GET(request: Request) {
  const { url } = readSite(), catalog = await getCatalog();
  return new Response(atom(entries(catalog.updates), url ?? new URL(request.url).origin), { headers: { "content-type": "application/atom+xml; charset=utf-8", "cache-control": url ? "public, max-age=3600" : "no-store" } });
}
