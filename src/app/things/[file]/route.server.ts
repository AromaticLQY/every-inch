import { getCatalog } from "@/lib/content";
import { detailOf } from "@/lib/things";

/** 首页点了哪件事，才来取哪件事的情况和提示词。官网地址会在后台改，所以现拼，让浏览器存五分钟。 */
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const detail = detailOf((await params).file.replace(/\.json$/, ""), (await getCatalog()).products);
  return detail ? Response.json(detail, { headers: { "cache-control": "public, max-age=300, stale-while-revalidate=3600" } }) : new Response("没有这件事", { status: 404 });
}
