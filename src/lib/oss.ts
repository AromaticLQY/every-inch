import { OSS, READ, type OssCard, type OssData, type OssLevel, type OssTool } from "../../content/oss.ts";
import { OSS_FACTS, OSS_FETCHED, type OssFact } from "../../content/oss.data.ts";

export const LEVEL_NAME: Record<OssLevel, string> = { easy: "下载就能用", docker: "要会装 Docker", command: "要会敲命令" };
export const CARD_NAME: Record<OssCard, string> = { no: "不用独立显卡", yes: "要独立显卡", unsaid: "没写要不要显卡" };
export const DATA_NAME: Record<OssData, string> = { stay: "材料不出这台电脑", either: "材料去哪，看你接哪家模型", out: "要连网上的服务" };
/** 常见许可证，用大白话说清能不能拿去做生意。 */
const LICENCE_SAYS: [RegExp, string][] = [
  [/^(MIT|Apache-2\.0)$/, "可以商用，留着版权说明就行。"],
  [/^AGPL/, "可以商用。改了它再给别人用，要公开改过的代码。"],
  [/^GPL/, "可以商用。改了它再发给别人，要公开改过的代码。"],
];
export interface OssRow extends OssTool { fact: OssFact; /** 能不能商用的一句话。 */ rights: string; /** 最近一版，一年多没更新的会说出来。 */ version: string; /** 一年多没发新版。 */ old: boolean }
const day = (iso: string, today = OSS_FETCHED) => `${iso.slice(0, 4) === today.slice(0, 4) ? "" : `${iso.slice(0, 4)} 年 `}${Number(iso.slice(5, 7))} 月${iso.slice(0, 4) === today.slice(0, 4) ? ` ${Number(iso.slice(8))} 日` : ""}`;
const yearsAgo = (iso: string) => (Date.parse(OSS_FETCHED) - Date.parse(iso)) / 31_557_600_000;
export const ossRows: OssRow[] = OSS.map(tool => {
  const fact = OSS_FACTS[tool.repo], old = fact.release !== null && yearsAgo(fact.release[1]) > 1;
  return { ...tool, fact, old, rights: tool.terms ?? LICENCE_SAYS.find(([test]) => test.test(tool.licence))?.[1] ?? "商用前自己读一遍原文。",
    version: fact.release ? `${fact.release[0]}，${day(fact.release[1])}` : `不按版本发，${day(fact.pushed)}还在改` };
});
/** 16.2 万、9870。 */
export const starsText = (stars: number): string => stars >= 10000 ? `${(stars / 10000).toFixed(1).replace(/\.0$/, "")} 万` : stars.toLocaleString("en-US");
export const ossFor = (scene: string): OssRow[] => ossRows.filter(item => item.scenes.includes(scene));
export const repoUrl = (repo: string): string => `https://github.com/${repo}`;

export interface OssQuery { level?: OssLevel; card?: "no"; data?: "stay" }
const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
export function readOssQuery(raw: Record<string, string | string[] | undefined>): OssQuery {
  const level = one(raw.level); return { ...(level && Object.hasOwn(LEVEL_NAME, level) ? { level: level as OssLevel } : {}), ...(one(raw.card) === "no" ? { card: "no" as const } : {}), ...(one(raw.data) === "stay" ? { data: "stay" as const } : {}) };
}
export const ossMatch = (item: OssTool, query: OssQuery): boolean => (!query.level || item.level === query.level) && (!query.card || item.card === query.card) && (!query.data || item.data === query.data);
export const ossHref = (query: OssQuery): string => { const text = new URLSearchParams(Object.entries(query).filter(([, value]) => value) as [string, string][]).toString(); return `/open-source${text ? `?${text}` : ""}`; };
export { READ, OSS_FETCHED };
