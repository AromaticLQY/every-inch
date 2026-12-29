import { ARENA, type ArenaPart } from "../../content/arena.data.ts";
import { ARENA_MORE } from "../../content/arena-more.data.ts";
import { MODELS } from "../../content/models.data.ts";
import { testOf } from "./arena-tests.ts";
import { toSheet, type Sheet } from "./arena.ts";
import type { BoardFile } from "./model-types.ts";
import { slugOfEntry } from "./models.ts";

/** 三十五个榜全在这里。数据多，只给服务器用；浏览器点到哪个，从 /boards/<id> 取哪个。 */
const PARTS: ArenaPart[] = [...ARENA.tests, ...ARENA_MORE];
export const partOf = (id: string): ArenaPart | undefined => PARTS.find(item => item.id === id);
/** 榜单在一次部署里不会变，拼好一次就记住。用的地方都是另抄一份再排，不改它。 */
const MADE = new Map(PARTS.flatMap(part => { const test = testOf(part.id); return test ? [[part.id, toSheet(test, part)] as const] : []; }));
export const EVERY: Sheet[] = [...MADE.values()];
export const anySheet = (id: string): Sheet | undefined => MADE.get(id);
export function boardFile(id: string): BoardFile | null {
  const part = partOf(id);
  return part ? { part, models: Object.fromEntries(MODELS.flatMap(item => item.tests?.[id] ? [[item.slug, item.tests[id]]] : [])) } : null;
}
/** 榜上的型号名，对应型号库里的哪一页。只有文字型号有。 */
export const LINKS: Record<string, string> = Object.fromEntries([...new Set(PARTS.filter(part => testOf(part.id)?.medium === "text").flatMap(part => part.rows.map(row => row[0])))].flatMap(name => { const slug = slugOfEntry(name); return slug ? [[name, slug]] : []; }));
/** 地址里点名了一项不常用的榜，就把它的数跟着页面一起送过去。 */
export const extraSheet = (id: string | undefined): Sheet | undefined => id && !ARENA.tests.some(item => item.id === id) ? anySheet(id) : undefined;
