import Link from "next/link";
import type { Catalog, Method, Update } from "@/lib/domain";
import type { ScenePick } from "@/lib/picks";
import { methodDetailPath } from "@/lib/method-paths";
import { ToolMark } from "./tool-mark";

/** 一件事一行：做完得到什么，大概几分钟。 */
export function MethodRows({ methods, catalog, returnTo, level = "h3" }: { methods: Method[]; catalog: Catalog; returnTo?: string; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="rows">{methods.map(method => {
    const task = catalog.tasks.find(item => item.id === method.taskId);
    return <li key={method.id}><Link href={methodDetailPath(method.slug, returnTo)}><Title>{method.title}</Title><p>{method.summary}</p><span>{task?.minutes ?? 20} 分钟</span></Link></li>;
  })}</ul>;
}
/** 有结论的场景：不用点进去，就能看到什么情况用哪个。 */
export function SceneRows({ picks, level = "h3" }: { picks: ScenePick[]; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="rows scene-rows">{picks.map(pick => <li key={pick.slug}><Link href={`/picks/${pick.slug}`}>
    <Title><i className="scene-dot" data-scene={pick.slug} aria-hidden="true" />{pick.title}</Title>
    <p>{pick.conditions.filter(item => item.pick).slice(0, 4).map(item => <span key={item.id}>{item.label}<b><ToolMark name={item.pick!} size={18} />{item.pick}</b></span>)}</p>
  </Link></li>)}</ul>;
}
/** 官网没写发布日期时，只能说“哪天看到的”，不能当成发布日期。 */
export function UpdateDate({ update, catalog }: { update: Update; catalog: Catalog }) {
  const day = update.publishedAt.slice(0, 10), seen = catalog.sources.find(item => item.id === update.sourceId)?.checkedAt?.slice(0, 10);
  return <time dateTime={day}>{Number(day.slice(5, 7))} 月 {Number(day.slice(8))} 日{seen === day ? "看到" : "发布"}</time>;
}
export function UpdateRows({ updates, catalog, level = "h3" }: { updates: Update[]; catalog: Catalog; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="news">{updates.map(update => {
    const method = catalog.methods.find(item => update.taskIds.includes(item.taskId));
    return <li key={update.id}><Link href={`/discover/${update.slug}`}><UpdateDate update={update} catalog={catalog} /><div><Title>{update.title}</Title><p>{update.summary}</p>{method && <p className="news-use">用在：{method.title}</p>}</div></Link></li>;
  })}</ul>;
}
