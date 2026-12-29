import type { Catalog, EvaluationReport } from "@/lib/domain";
import type { PublicFreshness } from "@/server/source-freshness";

/** 地址里的条件，原样。 */
export type RawQuery = Record<string, string | string[] | undefined>;
/** 几页会跟着地址变样的，正文都收在这个文件夹里：不碰数据库，服务器和浏览器都能拼。 */
export type ViewProps = { raw: RawQuery; catalog: Catalog };
/** 静态版里，浏览器自己拼页面要用的全部材料，见 /catalog.json。 */
export type Pack = { catalog: Catalog; reports: Record<string, EvaluationReport>; freshness: PublicFreshness };
/** 每一页认哪几个条件。一个都没带，就用打包时拼好的那一份。 */
export const VIEW_KEYS = {
  versus: ["t", "a", "b"], search: ["q", "kind", "offset"], tools: ["q", "task", "language", "use", "page"], discover: ["q", "task", "page"], evaluations: ["q", "task", "scenario", "page"],
  methods: ["q", "scenario", "task", "difficulty", "maxMinutes", "budget", "language", "privacy", "verification", "input", "output"],
} as const;
export type ViewName = keyof typeof VIEW_KEYS;
