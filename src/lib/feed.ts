import { createHash } from "node:crypto";
import type { Update } from "./domain.ts";
import { changes } from "./history.ts";
import { ALL } from "./models.ts";
import { money } from "./price.ts";
import { NAME } from "./site.ts";
import { glue } from "./words.ts";

export interface Entry { /** 不会变的记号，阅读器靠它认出看没看过。 */ key: string; title: string; path: string; date: string; text: string; }
const MOST = 40;
/** 三种变化放在一条线上：榜上的升降、新收进来的型号、功能和价钱。 */
export function entries(updates: Pick<Update, "slug" | "title" | "summary" | "publishedAt">[]): Entry[] {
  const boards = changes().filter(item => item.moves.length).map((item): Entry => ({ key: `board:${item.sheet.test.id}:${item.sheet.date}`, title: `${item.sheet.test.label}：${glue(item.moves[0].product, item.moves[0].text)}`, path: `/?test=${item.sheet.test.id}`, date: item.sheet.date, text: item.moves.map(move => `${glue(move.product, move.text)}。`).join("") }));
  const fresh = [...ALL].sort((a, b) => b.released.localeCompare(a.released)).slice(0, 12).map((item): Entry => ({ key: `model:${item.slug}`, title: `新型号：${item.name}`, path: `/models/${item.slug}`, date: item.released, text: [item.eci && `综合考试 ${item.eci[0]} 分`, item.cost !== null && `一份活约 ${money(item.cost)}`, item.open && "权重公开"].filter(Boolean).join("，").replace(/.$/, "$&。") || "刚收进型号库，综合考试和报价还没有。" }));
  const news = updates.map((item): Entry => ({ key: `update:${item.slug}`, title: item.title, path: `/discover/${item.slug}`, date: item.publishedAt.slice(0, 10), text: item.summary }));
  return [...boards, ...fresh, ...news].filter(item => /^\d{4}-\d\d-\d\d$/.test(item.date)).sort((a, b) => b.date.localeCompare(a.date) || a.key.localeCompare(b.key)).slice(0, MOST);
}
const safe = (text: string) => text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const uuid = (key: string) => { const hash = createHash("sha256").update(`ai-raspberry:${key}`).digest("hex"); return `urn:uuid:${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`; };
/** Atom 格式的订阅。 */
export function atom(list: Entry[], origin: string): string {
  const when = (date: string) => `${date}T00:00:00Z`;
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">\n<title>${NAME} · 最近变化</title>\n<subtitle>榜上谁升谁降、出了什么新型号、功能和价钱变了没有</subtitle>\n<id>${uuid("feed")}</id>\n<link rel="self" type="application/atom+xml" href="${safe(origin)}/feed.xml"/>\n<link rel="alternate" type="text/html" href="${safe(origin)}/discover"/>\n<updated>${when(list[0]?.date ?? "2026-01-01")}</updated>\n<author><name>${NAME}</name></author>\n${list.map(item => `<entry><title>${safe(item.title)}</title><id>${uuid(item.key)}</id><link rel="alternate" type="text/html" href="${safe(origin + item.path)}"/><updated>${when(item.date)}</updated><summary>${safe(item.text)}</summary></entry>`).join("\n")}\n</feed>\n`;
}
