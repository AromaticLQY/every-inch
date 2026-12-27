import { getCatalog } from "@/lib/content";
import { findIndex } from "@/lib/find-index";

/** 即时搜索用的目录：站里能跳过去的每一条。内容会在后台改，所以现拼，让浏览器存五分钟。 */
export const dynamic = "force-dynamic";
export async function GET() { return Response.json(findIndex(await getCatalog()), { headers: { "cache-control": "public, max-age=300, stale-while-revalidate=3600" } }); }
