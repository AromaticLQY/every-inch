import { getCatalog } from "@/lib/content";
import { detailOf, things } from "@/lib/things";

/** 静态版：一件事一份，打包时就生成好。 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => things().map(item => ({ file: `${item.slug}.json` }));
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) { return Response.json(detailOf((await params).file.replace(/\.json$/, ""), (await getCatalog()).products)); }
