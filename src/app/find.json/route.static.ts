import { getCatalog } from "@/lib/content";
import { findIndex } from "@/lib/find-index";

/** 静态版：打包时就生成好。 */
export const dynamic = "force-static";
export async function GET() { return Response.json(findIndex(await getCatalog())); }
