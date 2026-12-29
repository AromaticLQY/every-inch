"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { OssRow } from "@/lib/oss";
import { CARD_NAME, DATA_NAME, LEVEL_NAME, OSS_KEYS, ossHref, ossMatch, readOssQuery, repoUrl, starsText, type OssQuery } from "@/lib/oss-match";
import { onHash } from "@/lib/hash";
import type { OssCard, OssData, OssLevel } from "../../content/oss";
import { useAsked } from "./asked";
import { Chip } from "./block";
import { useEarly } from "./early";
import { ToolMark } from "./tool-mark";
import { inSite } from "@/lib/mode";

interface OneThing { slug: string; short: string; title: string }
const LEVELS: [OssLevel | "", string][] = [["easy", "只会下载安装"], ["docker", "会装 Docker"], ["", "敲命令也行"]];
/** 格子里只放得下几个字，全的在点开以后。 */
const HOW: Record<OssLevel, string> = { easy: "下载就能用", docker: "要装 Docker", command: "要敲命令" }, CARD: Record<OssCard, string> = { no: "不用显卡", yes: "要独立显卡", unsaid: "显卡没写" }, DATA: Record<OssData, string> = { stay: "材料不出门", either: "看接哪家", out: "要连网" };

/** 开源工具架子：先说自己的条件，当场剩下能装的；一行只露三件要紧事，点开看细节。 */
export function OssShelf({ items, groups, things }: { items: OssRow[]; groups: { id: string; title: string; lead: string }[]; things: OneThing[] }) {
  const [query, setQuery] = useAsked(OSS_KEYS, ask => { const asked = readOssQuery(ask); return things.some(item => item.slug === asked.for) ? asked : { ...asked, for: undefined }; }), [open, setOpen] = useState<string | null>(null), found = items.filter(item => ossMatch(item, query)), busy = Boolean(query.level && query.level !== "command") || Boolean(query.card || query.data || query.for);
  function change(next: Partial<OssQuery>) { const now = { ...query, ...next }; setQuery(now, ossHref(now)); }
  const area = useEarly<HTMLFormElement>(form => {
    const read = (name: string) => form.querySelector<HTMLInputElement>(`[name=${name}]:checked`)?.value || undefined, now = { level: read("level"), card: read("card"), data: read("data"), for: read("for") } as OssQuery;
    if (ossHref(now) !== ossHref({ ...query, level: query.level === "command" ? undefined : query.level })) change(now);
  });
  // 从搜索或上面那四块过来的，把那一行打开；正被条件挡着的，先把条件放开。
  const show = useRef((id: string) => { void id; });
  useEffect(() => { show.current = id => { const item = items.find(one => one.id === id); if (!item) return; if (!ossMatch(item, query)) setQuery({}); setOpen(id); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" })); }; });
  useEffect(() => onHash(id => show.current(id)), []);
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const row = bar.current, on = row?.querySelector<HTMLElement>("label:has(:checked)"); if (row && on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }, []);
  const ways = found.length ? [] : ([["level", LEVELS.find(([id]) => id === query.level)?.[1]], ["card", "没有独立显卡"], ["data", "材料不能传出去"], ["for", things.find(item => item.slug === query.for)?.short]] as [keyof OssQuery, string | undefined][]).filter(([key]) => query[key]).map(([key, label]) => ({ key, label: label ?? "", count: items.filter(item => ossMatch(item, { ...query, [key]: undefined })).length })).filter(way => way.count);

  return <div className="oss-shelf">
    <form ref={area} action={inSite("/open-source")} onSubmit={event => event.preventDefault()}>
      <fieldset><legend>你会到哪一步</legend><div>{LEVELS.map(([id, label]) => <label key={id}><input type="radio" name="level" value={id} checked={id === (query.level === "command" ? "" : query.level ?? "")} onChange={() => change({ level: id || undefined })} />{label}</label>)}</div></fieldset>
      <fieldset><legend>必须满足</legend><div><label><input type="checkbox" name="card" value="no" checked={query.card === "no"} onChange={event => change({ card: event.target.checked ? "no" : undefined })} />没有独立显卡</label><label><input type="checkbox" name="data" value="stay" checked={query.data === "stay"} onChange={event => change({ data: event.target.checked ? "stay" : undefined })} />材料不能传出去</label></div></fieldset>
      <fieldset className="oss-things"><legend>拿它做什么</legend><div ref={bar}><label><input type="radio" name="for" value="" checked={!query.for} onChange={() => change({ for: undefined })} />都看</label>{things.map(item => <label key={item.slug} data-scene={item.slug}><input type="radio" name="for" value={item.slug} checked={query.for === item.slug} onChange={() => change({ for: item.slug })} /><Chip scene={item.slug} size={15} />{item.short}</label>)}</div></fieldset>
    </form>
    <p className="oss-count" role="status">{busy ? found.length ? `剩 ${found.length} 个` : "一个都不剩" : `${items.length} 个`}{busy && <button type="button" className="go" onClick={() => change({ level: undefined, card: undefined, data: undefined, for: undefined })}>全都看</button>}</p>
    {ways.length > 0 && <p className="oss-ways">去掉一条就有：{ways.map(way => <button key={way.key} type="button" onClick={() => change({ [way.key]: undefined })}>{way.label}<span>{way.count} 个</span></button>)}</p>}
    {groups.map(group => { const list = found.filter(item => item.group === group.id); return list.length > 0 && <section key={group.id} className="oss-group" aria-labelledby={`oss-${group.id}`}><header><h2 id={`oss-${group.id}`}>{group.title}</h2><p>{group.lead}</p></header>
      <ul className="oss">{list.map(item => <li key={item.id} id={item.id}><details open={open === item.id} onToggle={event => { const on = event.currentTarget.open; setOpen(was => on ? item.id : was === item.id ? null : was); }}>
        <summary><ToolMark name={item.name} size={48} /><span className="oss-what"><b>{item.name}</b><span>{item.does}</span></span>
          <span className="oss-has"><span data-ok={item.level === "easy" || undefined}>{HOW[item.level]}</span><span data-ok={item.card === "no" || undefined}>{CARD[item.card]}</span><span data-ok={item.data === "stay" || undefined}>{DATA[item.data]}</span></span><i aria-hidden="true" /></summary>
        <div className="oss-more"><div><p>{item.needs}</p><p><b>留心</b>{item.watch}</p><p className="oss-go"><a className="button" href={repoUrl(item.repo)} target="_blank" rel="noopener noreferrer">去项目页下载</a>{item.scenes.map(slug => <Link key={slug} className="go" href={`/picks/${slug}`}>{things.find(one => one.slug === slug)?.title}</Link>)}</p></div>
          <dl><div><dt>装起来</dt><dd>{LEVEL_NAME[item.level]}，{CARD_NAME[item.card]}</dd></div><div><dt>材料</dt><dd>{DATA_NAME[item.data]}</dd></div><div><dt>许可证</dt><dd>{item.licence}<small>{item.rights}</small></dd></div><div><dt>最近一版</dt><dd>{item.version}{item.old && <small>一年多没出新版。</small>}</dd></div><div><dt>收藏</dt><dd>{starsText(item.fact.stars)}</dd></div></dl></div>
      </details></li>)}</ul></section>; })}
  </div>;
}
