import { getCatalog } from "@/lib/content";
import { getEvaluationReport } from "@/server/evaluation";
import { getPublicFreshness } from "@/server/source-freshness";
import type { Pack } from "@/views/query";
/** 静态版里，浏览器照着地址重拼页面要用的材料，打成一份。 */
export async function packed(): Promise<Pack> { const catalog = await getCatalog(); return { catalog, reports: Object.fromEntries(catalog.suites.map(suite => [suite.id, getEvaluationReport(suite.id)])), freshness: getPublicFreshness() }; }
