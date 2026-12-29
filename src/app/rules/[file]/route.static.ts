import { getCatalog } from "@/lib/content";
import { getEvaluationReport } from "@/server/evaluation";
/** 每套题的完整规则，一套一份。带服务器时走 /api/evaluations。 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = async () => (await getCatalog()).suites.map(suite => ({ file: `${suite.slug}.json` }));
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, suite = (await getCatalog()).suites.find(item => `${item.slug}.json` === file);
  return suite ? Response.json({ data: getEvaluationReport(suite.id) }) : new Response("没有这套题", { status: 404 });
}
