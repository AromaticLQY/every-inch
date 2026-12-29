import { OSS, READ, type OssTool } from "../../content/oss.ts";
import { OSS_FACTS, OSS_FETCHED, type OssFact } from "../../content/oss.data.ts";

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
export const ossFor = (scene: string): OssRow[] => ossRows.filter(item => item.scenes.includes(scene));

export { repoUrl, starsText, CARD_NAME, DATA_NAME, LEVEL_NAME, ossHref, ossMatch, readOssQuery, type OssQuery } from "./oss-match.ts";
export { READ, OSS_FETCHED };
