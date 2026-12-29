import Link from "next/link";
import type { Catalog, Method, Update } from "@/lib/domain";
import type { ScenePick } from "@/lib/picks";
import { dateText } from "@/lib/dates";
import { methodDetailPath } from "@/lib/method-paths";
import { methodPick } from "@/lib/method-picks";
import { Chip } from "./block";
import { SamplePaper } from "./sample-paper";
import { ToolMark } from "./tool-mark";

/** 一件事一行：做完得到什么，大概几分钟。 */
export function MethodRows({ methods, catalog, returnTo, level = "h3" }: { methods: Method[]; catalog: Catalog; returnTo?: string; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="rows">{methods.map(method => {
    const task = catalog.tasks.find(item => item.id === method.taskId), pick = methodPick(method.id, catalog.products);
    return <li key={method.id}><Link href={methodDetailPath(method.slug, returnTo)}><Title>{method.title}</Title><div><p>{method.summary}</p>{pick && <p className="row-try">先试{pick.home.slice(0, 2).map(row => <b key={row.org}><ToolMark name={row.product} size={18} />{row.product}</b>)}</p>}</div><span>{task?.minutes ?? 20} 分钟</span></Link></li>;
  })}</ul>;
}
/** 十几件事排成大字清单。宽屏上划到哪条，右边就亮出做完的样子。 */
export function MethodWall({ methods, catalog, returnTo, end = false }: { methods: Method[]; catalog: Catalog; returnTo?: string; /** 最后一格放“学会和赚钱”。 */ end?: boolean }) {
  return <ul className="wall">{methods.map(method => {
    const task = catalog.tasks.find(item => item.id === method.taskId), scenario = catalog.scenarios.find(item => item.id === task?.scenarioId), pick = methodPick(method.id, catalog.products);
    return <li key={method.id}><Link href={methodDetailPath(method.slug, returnTo)}>
      <span className="wall-time"><b>{task?.minutes ?? 20}</b> 分钟</span>
      <div><h2>{method.title}</h2><p>{method.summary}</p>
        <p className="wall-foot">{pick && <span>先试{pick.home.slice(0, 2).map(row => <b key={row.org}><ToolMark name={row.product} size={22} />{row.product}</b>)}</span>}<small>{scenario?.title}</small></p></div>
      <div className="wall-paper" aria-hidden="true"><small>做完长这样</small><SamplePaper text={method.sample.output} most={11} /></div>
    </Link></li>;
  })}{end && <li className="wall-end"><Link href="/routes"><h2>做熟了，能拿它挣钱吗</h2><p>每条路怎么收钱、难在哪，都写在“学会和赚钱”里。</p></Link></li>}</ul>;
}
/** 有结论的场景：不用点进去，就能看到什么情况用哪个。 */
export function SceneRows({ picks, level = "h3" }: { picks: ScenePick[]; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="rows scene-rows">{picks.map(pick => <li key={pick.slug}><Link href={`/picks/${pick.slug}`}>
    <Title><Chip scene={pick.slug} size={22} />{pick.title}</Title>
    <p>{pick.conditions.filter(item => item.pick).slice(0, 4).map(item => <span key={item.id}>{item.label}<b><ToolMark name={item.pick!} size={18} />{item.pick}</b></span>)}</p>
  </Link></li>)}</ul>;
}
/** 官网没写发布日期时，只能说“哪天看到的”，不能当成发布日期。 */
export function UpdateDate({ update, catalog }: { update: Update; catalog: Catalog }) {
  const day = update.publishedAt.slice(0, 10), seen = catalog.sources.find(item => item.id === update.sourceId)?.checkedAt?.slice(0, 10);
  return <time dateTime={day}>{dateText(day)}{seen === day ? "看到" : "发布"}</time>;
}
export function UpdateRows({ updates, catalog, level = "h3" }: { updates: Update[]; catalog: Catalog; level?: "h2" | "h3" }) {
  const Title = level;
  return <ul className="news">{updates.map(update => {
    const method = catalog.methods.find(item => update.taskIds.includes(item.taskId));
    return <li key={update.id}><Link href={`/discover/${update.slug}`}><UpdateDate update={update} catalog={catalog} /><div><Title>{update.title}</Title><p>{update.summary}</p>{method && <p className="news-use">用在：{method.title}</p>}</div></Link></li>;
  })}</ul>;
}
