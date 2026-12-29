import type { Ask } from "./ask.ts";
import type { OssCard, OssData, OssLevel, OssTool } from "../../content/oss.ts";

/** 开源工具怎么筛。浏览器里也用，所以不碰数据。 */
export const LEVEL_NAME: Record<OssLevel, string> = { easy: "下载就能用", docker: "要会装 Docker", command: "要会敲命令" };
export const CARD_NAME: Record<OssCard, string> = { no: "不用独立显卡", yes: "要独立显卡", unsaid: "没写要不要显卡" };
export const DATA_NAME: Record<OssData, string> = { stay: "材料不出这台电脑", either: "材料去哪，看你接哪家模型", out: "要连网上的服务" };
export const repoUrl = (repo: string): string => `https://github.com/${repo}`;
/** 16.2 万、9870。 */
export const starsText = (stars: number): string => stars >= 10000 ? `${(stars / 10000).toFixed(1).replace(/\.0$/, "")} 万` : stars.toLocaleString("en-US");

/** level：最多会到哪一步，会装 Docker 的人当然也会下载安装。card：没有独立显卡。data：材料不能传出去。for：拿它做哪件事。 */
export interface OssQuery { level?: OssLevel; card?: "no"; data?: "stay"; for?: string }
const RANK: Record<OssLevel, number> = { easy: 0, docker: 1, command: 2 };
export const OSS_KEYS = ["level", "card", "data", "for"] as const;
export function readOssQuery(ask: Ask): OssQuery {
  const [level] = ask("level"), [thing] = ask("for"); return { ...(level && Object.hasOwn(LEVEL_NAME, level) ? { level: level as OssLevel } : {}), ...(ask("card")[0] === "no" ? { card: "no" as const } : {}), ...(ask("data")[0] === "stay" ? { data: "stay" as const } : {}), ...(thing && /^[a-z]{1,20}$/.test(thing) ? { for: thing } : {}) };
}
/** 接本机模型就不出门的也算，那一行会写明条件；非连网不可的才排除。 */
export const ossMatch = (item: OssTool, query: OssQuery): boolean => (!query.level || RANK[item.level] <= RANK[query.level]) && (!query.card || item.card === query.card) && (!query.data || item.data !== "out") && (!query.for || item.scenes.includes(query.for));
export const ossHref = (query: OssQuery): string => { const text = new URLSearchParams(Object.entries(query).filter(([, value]) => value) as [string, string][]).toString(); return `/open-source${text ? `?${text}` : ""}`; };
