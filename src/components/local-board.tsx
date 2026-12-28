"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { alongTape, answerFor, COMMON, fitOf, gbText, pcHref, roomOf, STOPS, stopNear, SYSTEM, type LocalRow, type Pc } from "@/lib/local-fit";
import { glue, joinNames } from "@/lib/words";
import { CopyButton } from "./actions";
import { useEarly } from "./early";
import { ToolMark } from "./tool-mark";

export interface Level { name: string; date: string; score: number; }
const PCS: Record<Pc, [label: string, where: string]> = {
  mac: ["苹果电脑", "左上角苹果菜单，点“关于本机”，看“内存”那一行。"],
  card: ["带独立显卡", "看的是显存，不是内存。Windows 上打开任务管理器，点“性能”里的 GPU，看“专用 GPU 内存”。"],
  plain: ["没有独显，或者说不准", "Windows 上打开任务管理器，点“性能”里的“内存”，右上角就是。"],
};
const LOW = 131, HIGH = 162, up = (score: number) => Math.round((score - LOW) / (HIGH - LOW) * 10000) / 10000;
const month = (date: string) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月`;
/** 打开页面的这台就是苹果电脑，不用再问。 */
const isMac = () => /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;

/** 名牌往右挂，右边挤就往左挂。 */
const leans = (row: LocalRow, rows: LocalRow[]) => { const x = alongTape(row.need), y = up(row.score![0]); return x > 80 || rows.some(other => other !== row && other.score && Math.abs(up(other.score[0]) - y) < .08 && alongTape(other.need) > x && alongTape(other.need) - x < 13); };

export function LocalBoard({ rows, levels, start }: { rows: LocalRow[]; levels: Level[]; start: { pc: Pc | null; gb: number } }) {
  const [chosen, setChosen] = useState(start.pc), [gb, setGb] = useState(start.gb), [abroad, setAbroad] = useState(false), here = useSyncExternalStore(() => () => {}, isMac, () => false), pc = chosen ?? (here ? "mac" : "plain"), drag = useRef(false);
  const { pick, tested, tied, quick, untested, next } = answerFor(rows, pc, gb), room = roomOf(pc, gb), scored = rows.filter(row => row.score), blank = rows.filter(row => !row.score);
  function change(nextPc: Pc, nextGb: number) { setChosen(nextPc); setGb(nextGb); window.history.replaceState(null, "", pcHref(nextPc, nextGb)); }
  const go = (nextPc: Pc, nextGb: number) => (event: MouseEvent) => { if (event.ctrlKey || event.metaKey) return; event.preventDefault(); change(nextPc, nextGb); };
  function pull(event: PointerEvent<HTMLDivElement>) { const box = event.currentTarget.getBoundingClientRect(), stop = stopNear((event.clientX - box.left) / box.width * 100); if (stop !== gb) change(pc, stop); }
  const slider = useEarly<HTMLInputElement>(field => { const stop = STOPS[Number(field.value)]; if (stop && stop !== gb) change(pc, stop); });
  const word = pc === "card" ? "显存" : "内存", list = [...rows].sort((a, b) => rank(a) - rank(b) || (b.score?.[0] ?? 0) - (a.score?.[0] ?? 0) || b.need - a.need);
  function rank(row: LocalRow) { return { yes: 0, tight: 1, no: 2 }[fitOf(row, pc, gb)] * 2 + (row.score ? 0 : 1); }
  const command = pick && (abroad || !pick.run.home ? pick.run.away : pick.run.home);
  return <div className="local">
    <div className="local-ask"><p className="local-which" role="group" aria-label="哪种电脑">{(Object.keys(PCS) as Pc[]).map(id => <a key={id} href={pcHref(id, gb)} aria-current={id === pc ? "true" : undefined} onClick={go(id, gb)}>{PCS[id][0]}</a>)}</p>
      <p className="local-where">{PCS[pc][1]}</p></div>

    <figure className="local-map">
      <div className="local-plot" role="img" aria-label={`${gb} GB ${word}，装得下的里面有成绩的：${scored.filter(row => fitOf(row, pc, gb) === "yes").map(row => `${row.name} ${row.score![0]} 分`).join("，") || "没有"}`}>
        {levels.map(level => <p key={level.name} className="local-level" style={{ "--y": up(level.score) } as CSSProperties}><span>{month(level.date)}网上最强<small>{level.name}</small></span></p>)}
        {scored.map(row => <i key={row.id} className="local-dot" data-fit={fitOf(row, pc, gb)} data-best={row === pick || undefined} data-from={row.home ? "home" : "away"} data-lean={leans(row, rows) || undefined} style={{ "--x": `${alongTape(row.need)}%`, "--y": up(row.score![0]) } as CSSProperties}><b>{row.name}</b></i>)}
        {blank.map(row => <i key={row.id} className="local-dot is-blank" data-fit={fitOf(row, pc, gb)} style={{ "--x": `${alongTape(row.need)}%` } as CSSProperties} />)}
        <p className="local-blank">这一排没人公开考过</p>
      </div>
      <div className="local-tape" style={{ "--gb": `${alongTape(gb)}%`, "--room": `${alongTape(Math.max(1, room))}%` } as CSSProperties} onPointerDown={event => { drag.current = true; event.currentTarget.setPointerCapture(event.pointerId); pull(event); }} onPointerMove={event => { if (drag.current) pull(event); }} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
        <div className="local-pulled" aria-hidden="true">{[1, 2, 4, 8, 16, 32, 64, 128, 256, 512].map((mark, index) => <i key={mark} data-odd={index % 2 === 1 || undefined} style={{ "--x": `${alongTape(mark)}%` } as CSSProperties}><span>{mark}</span></i>)}{room < gb && <em />}</div>
        <input ref={slider} type="range" className="sr-only" min={0} max={STOPS.length - 1} value={STOPS.indexOf(gb as typeof STOPS[number])} onChange={event => change(pc, STOPS[Number(event.target.value)])} aria-label={word} aria-valuetext={`${gb} GB`} />
        <b className="local-hook" aria-hidden="true">{gb}<small>GB</small></b>
      </div>
      <figcaption><span>拉到你电脑的{word}：</span>{COMMON[pc].map(size => <a key={size} href={pcHref(pc, size)} aria-current={size === gb ? "true" : undefined} onClick={go(pc, size)}>{size} GB</a>)}{room < gb && <small>深色那一小段是留给系统的 {SYSTEM} GB</small>}</figcaption>
    </figure>

    {pick ? <section className="local-say" data-from={pick.home ? "home" : "away"} aria-live="polite">
      <div><p className="local-lead">{gb} GB {word}，{tested ? tied.length ? "这几款分不出高下，先装这个" : "装得下的里面它最强" : "装得下的都没人公开考过，先装个头最大的"}</p>
        <h2>{pick.name}</h2>
        <p>{pick.peer ? `综合考试 ${pick.score![0]} 分。网上最强的模型，${month(pick.peer.date)}才考到这个水平（${pick.peer.name}）。` : "没有公开成绩，好不好用得自己试。拿手头的三件真事问它，答得上来再留下。"}{tied.length > 0 && glue(`${joinNames(tied.map(row => row.name))}`, `和它的误差碰在一起，也可以装。`)}</p>
        {quick && <p>它每次要动用全部参数，字出得慢。{glue("想快一点，换", quick.name)}：{glue("每次只动用", `${quick.active}`, "亿参数")}，{quick.score![0]} 分。</p>}
        {!tested && untested.length > 0 && <p>{glue("也装得下：", joinNames(untested.map(row => row.name)))}。</p>}
        {next && <p className="local-next">{next.gb} GB 就能装 {next.row.name}，{next.row.score![0]} 分。<a href={pcHref(pc, next.gb)} onClick={go(pc, next.gb)}>拉过去看看</a></p>}
        {tested && !next && <p className="local-next">{word}再大，也没有明显更强的能装了。</p>}</div>
      <div className="local-run"><p className="local-from" role="group" aria-label="从哪儿下载">{pick.run.home && <><button type="button" aria-pressed={!abroad} onClick={() => setAbroad(false)}>国内网络</button><button type="button" aria-pressed={abroad} onClick={() => setAbroad(true)}>国外网络</button></>}</p>
        <pre tabIndex={0} aria-label="安装命令">{command}</pre>
        <CopyButton key={command} text={command!} label="复制这一行" />
        <ol><li>先装 <a href={pick.parts > 1 ? "https://github.com/ggml-org/llama.cpp" : "https://ollama.com/download"} target="_blank" rel="noopener noreferrer">{pick.parts > 1 ? "llama.cpp" : "Ollama"}</a>，免费的。</li><li>打开“终端”，粘贴，回车。第一次要下载 {gbText(pick.size)} GB。</li><li>{pick.parts > 1 ? "下完会给一个网址，用浏览器打开就能聊。" : "下完直接打字问。断了网也能用。"}</li></ol></div>
    </section> : <section className="local-say" aria-live="polite"><div><h2>这台装不下</h2><p>留给系统以后，最小的一款也放不进去。{next && <a href={pcHref(pc, next.gb)} onClick={go(pc, next.gb)}>看看 {next.gb} GB 能装什么</a>}</p></div></section>}

    <section className="part" aria-labelledby="local-all"><header><h2 id="local-all">{rows.length} 款，一款一款看</h2><p>装得下的在前，考得好的在前。占多少，是文件大小再加两成。</p></header>
      <ol className="local-list">{list.map(row => { const fit = fitOf(row, pc, gb); return <li key={row.id} data-fit={fit}>
        <div className="local-name"><ToolMark name={row.mark} size={34} /><div><h3>{row.slug ? <Link href={`/models/${row.slug}`}>{row.name}</Link> : row.name}</h3><p>{row.licence}{/^(MIT|Apache-2\.0)$/.test(row.licence) ? "，可以商用" : ""}</p></div></div>
        <p className="local-need"><b>{gbText(row.need)} GB</b>{fit === "yes" ? "装得下" : fit === "tight" ? "关掉别的软件才行" : `还差 ${gbText(row.need - gb)} GB`}</p>
        <p className="local-score">{row.score ? <><b>{row.score[0]}</b>{row.peer && `${month(row.peer.date)}的水平`}</> : "没人公开考过"}</p>
        <p className="local-fast">{row.active ? <><b>快</b>{glue("每次动用", `${row.active}`, "亿参数")}</> : "每次动用全部参数"}</p>
        <div className="local-get">{row.parts > 1 ? <a href={row.page} target="_blank" rel="noopener noreferrer">文件页，分成 {row.parts} 份</a> : <CopyButton text={abroad || !row.run.home ? row.run.away : row.run.home} label="复制命令" />}</div>
      </li>; })}</ol></section>
  </div>;
}
