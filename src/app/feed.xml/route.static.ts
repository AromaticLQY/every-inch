import { getCatalog } from "@/lib/content";
import { atom, entries } from "@/lib/feed";
import { readSite } from "@/lib/site";

/** 静态版：网址打包时就知道。没填就写成本机的，只给自己看。 */
export const dynamic = "force-static";
export async function GET() { return new Response(atom(entries((await getCatalog()).updates), readSite().url ?? "http://localhost:3000"), { headers: { "content-type": "application/atom+xml; charset=utf-8" } }); }
