"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { bargains, bestOfEach, chance, dateText, glue, homeLine, jobCost, joinNames, keyOf, money, nameIn, place, placeText, round2, scale, SHEETS, sheetOf, steal, toSheet, verdict, type Placed, type Sheet } from "@/lib/arena";
import { TEST_GROUPS, testOf } from "@/lib/arena-tests";
import { fromOrg, MAKERS } from "@/lib/makers";
import { hanzi } from "@/lib/words";
import { useAsked } from "./asked";
import { fetchBoard, useBoard } from "./board-file";
import { useEarly } from "./early";
import { useFlip } from "./flip";
import { Tape } from "./tape";
import { ToolMark } from "./tool-mark";

const DATASET = "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset";
const MOST = 4, BOARD_KEYS = ["test", "do", "who", "models"] as const;
const context = (tokens: number) => tokens >= 1_000_000 ? `${Math.round(tokens / 1_000_000)}M` : `${Math.round(tokens / 1000)}K`;

/** 分数图：一个点是分数，横线是误差范围。灰底那一段，是和第一名分不出高下的范围。 */
function Ranking({ rows, sheet, links, picked, onPick, over, onOver }: { rows: Placed[]; sheet: Sheet; links: Record<string, string>; picked: string[]; onPick: (org: string) => void; over: string | null; onOver: (model: string | null) => void }) {
  const { min, max, ticks } = scale(rows), at = (value: number) => (value - min) / (max - min) * 100, lead = rows[0], vote = sheet.test.how === "vote", priced = sheet.test.medium === "text";
  const band = { "--from": `${at(lead.low)}%`, "--to": `${100 - at(lead.high)}%` } as CSSProperties, repeated = new Set<string>(), table = useRef<HTMLTableElement>(null), single = new Set(rows.map(row => row.org)).size === rows.length;
  useFlip(table, `${sheet.test.id}${rows.length}${rows[0].model}`);
  return <table ref={table} className="ranking" role="table" data-priced={priced || undefined}>
    <caption className="sr-only">{sheet.test.label}：名次、分数、误差{vote ? "、和第一名对上时被选中的机会" : ""}{priced ? "、接口价" : ""}</caption>
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">名次</th><th role="columnheader" scope="col">产品和型号</th><th role="columnheader" scope="col" className="ranking-axis"><span className="sr-only">分数和误差范围</span><span aria-hidden="true">{ticks.map(tick => <i key={tick} style={{ left: `${at(tick)}%` }}>{tick}</i>)}</span></th><th role="columnheader" scope="col">分数</th><th role="columnheader" scope="col">{vote ? "对第一名" : "用过几次"}</th>{priced && <th role="columnheader" scope="col">一份活</th>}<th role="columnheader" scope="col"><span className="sr-only">摆一起比</span></th></tr></thead>
    <tbody role="rowgroup">{rows.map(row => {
      const first = !repeated.has(row.org); repeated.add(row.org);
      return <tr key={single ? row.org : row.model} data-flip={single ? row.org : row.model} role="row" data-top={row.top || undefined} data-home={row.home || undefined} data-unsure={row.unsure} data-over={row.model === over || undefined} onMouseEnter={() => onOver(row.model)} onMouseLeave={() => onOver(null)}>
        <td role="cell">{placeText(row)}</td>
        <th role="rowheader" scope="row"><ToolMark name={row.product} size={26} /><span><b><Link href={`/tools/${keyOf(row.org, row.product)}`}>{row.product}</Link></b><small>{links[row.model] ? <Link href={`/models/${links[row.model]}`}>{row.model}</Link> : row.model}</small></span></th>
        <td role="cell" className="ranking-plot" style={band}><span aria-hidden="true">{ticks.map(tick => <i key={tick} style={{ left: `${at(tick)}%` }} />)}<u style={{ left: `${at(row.low)}%`, right: `${100 - at(row.high)}%` }} /><em style={{ left: `${at(row.score)}%` }} /></span></td>
        <td role="cell"><b>{Math.round(row.score)}</b><small>±{Math.round((row.high - row.low) / 2)}</small></td>
        <td role="cell">{!vote ? row.votes.toLocaleString("en-US") : row === lead ? "—" : `${chance(row.score, lead.score)}%`}</td>
        {priced && <td role="cell">{row.price ? money(jobCost(row.price)) : <span className="none">没查到</span>}</td>}
        <td role="cell">{first && <label className="ranking-pick"><input type="checkbox" value={row.org} checked={picked.includes(row.org)} disabled={!picked.includes(row.org) && picked.length >= MOST} onChange={() => onPick(row.org)} /><span className="sr-only">选中{row.product}，摆一起比</span></label>}</td>
      </tr>;
    })}</tbody>
  </table>;
}

const W = 344, H = 486, PAD = { left: 42, right: 14, top: 16, bottom: 42 };
const textWidth = (text: string) => [...text].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 12.5 : 7), 0);
/** 质量对价钱。越靠左上越划算；虚线上的，是同样的钱里分最高的那几款。 */
function Value({ rows, all, over, onOver }: { rows: Placed[]; all: boolean; over: string | null; onOver: (model: string | null) => void }) {
  const points = rows.filter(row => row.price).map(row => ({ ...row, cost: jobCost(row.price!) })), without = [...new Set(rows.filter(row => !row.price).map(row => all ? row.model : row.product))];
  if (points.length < 4) return null;
  const low = Math.min(...points.map(item => item.cost)), high = Math.max(...points.map(item => item.cost)), from = Math.log10(low) - .12, to = Math.log10(high) + .14;
  const scores = points.map(item => item.score), bottom = Math.min(...scores), top = Math.max(...scores), room = (top - bottom) * .1 + 4, min = bottom - room, max = top + room;
  const x = (cost: number) => round2(PAD.left + (Math.log10(cost) - from) / (to - from) * (W - PAD.left - PAD.right)), y = (score: number) => round2(H - PAD.bottom - (score - min) / (max - min) * (H - PAD.top - PAD.bottom));
  const line = bargains(points), ticks = [.05, .1, .2, .5, 1, 2, 5, 10, 20].filter(tick => Math.log10(tick) >= from && Math.log10(tick) <= to), step = max - min > 260 ? 100 : max - min > 110 ? 50 : 20, marks: number[] = [];
  for (let tick = Math.ceil(min / step) * step; tick <= max; tick += step) marks.push(tick);
  // 名字往空处放，实在放不下就不放，鼠标移上去或看左边的表都有。
  const taken = points.map(item => ({ left: x(item.cost) - 7, right: x(item.cost) + 7, up: y(item.score) - 7, down: y(item.score) + 7 })), names = new Map<string, { x: number; y: number; anchor: "start" | "end" | "middle" }>(), named = new Set<string>();
  for (const item of [...line, ...points.filter(point => !line.includes(point))]) {
    if (named.has(item.org)) continue;
    const width = textWidth(item.product), cx = x(item.cost), cy = y(item.score);
    const spots = [{ x: cx + 10, y: cy + 4, anchor: "start" as const, left: cx + 10 }, { x: cx - 10, y: cy + 4, anchor: "end" as const, left: cx - 10 - width }, { x: cx, y: cy - 11, anchor: "middle" as const, left: cx - width / 2 }, { x: cx, y: cy + 20, anchor: "middle" as const, left: cx - width / 2 }];
    const spot = spots.find(place_ => { const box = { left: place_.left, right: place_.left + width, up: place_.y - 11, down: place_.y + 3 }; return box.left >= PAD.left + 2 && box.right <= W - 2 && box.up >= 2 && box.down <= H - PAD.bottom && !taken.some(other => box.left < other.right && box.right > other.left && box.up < other.down && box.down > other.up); });
    if (!spot) continue;
    taken.push({ left: spot.left, right: spot.left + width, up: spot.y - 11, down: spot.y + 3 }); names.set(item.model, spot); named.add(item.org);
  }
  const shown = points.find(item => item.model === over), best = steal(points, { score: rows[0].score, cost: rows[0].price ? jobCost(rows[0].price) : null });
  return <figure className="value">
    <figcaption><h3>分数对价钱</h3><p>越靠左上越划算。{best && `${glue("", best.product, `比第一名低 ${best.less} 分`)}，价钱约是第一名的${best.times < 100 ? hanzi(best.times) : ` ${best.times} `}分之一。`}</p></figcaption>
    <div className="value-plot"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`分数对价钱的散点图。划算线上的有${line.map(item => `${item.product}，${money(item.cost)}，${Math.round(item.score)} 分`).join("；")}`}>
      {marks.map(tick => <g key={tick}><line className="grid" x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} /><text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end">{tick}</text></g>)}
      {ticks.map(tick => <text key={tick} x={x(tick)} y={H - PAD.bottom + 18} textAnchor="middle">{`$${tick}`}</text>)}
      <line className="axis" x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} />
      <text x={W - PAD.right} y={H - 6} textAnchor="end">一份活的接口价，往右翻着倍涨</text>
      <polyline className="bargain" points={line.map(item => `${x(item.cost)},${y(item.score)}`).join(" ")} />
      {points.map(item => <g key={item.model} className="point" data-home={item.home || undefined} data-unsure={item.unsure} data-over={item.model === over || undefined} onMouseEnter={() => onOver(item.model)} onMouseLeave={() => onOver(null)}><circle className="hit" cx={x(item.cost)} cy={y(item.score)} r="14" /><circle cx={x(item.cost)} cy={y(item.score)} r={item.model === over ? 7 : 5.5} />{names.has(item.model) && <text className="name" x={names.get(item.model)!.x} y={names.get(item.model)!.y} textAnchor={names.get(item.model)!.anchor}>{item.product}</text>}</g>)}
    </svg>
      {shown && <div className="value-tip" style={{ left: `${x(shown.cost) / W * 100}%`, top: `${y(shown.score) / H * 100}%` }} data-flip={x(shown.cost) > W * .55 || undefined}><b>{shown.product}</b><span>{shown.model}</span><span>{Math.round(shown.score)} 分，一份活 {money(shown.cost)}</span><span>一次最多读 {context(shown.price!.context)} token</span></div>}
    </div>
    {without.length > 0 && <p className="quiet">没查到官方报价，没画进来：{without.slice(0, 8).join("、")}{without.length > 8 ? `等 ${without.length} 款` : ""}。</p>}
  </figure>;
}

/** 和第一名分不出高下的颜色最深，其余按名次往下淡。格子里写名次，不靠颜色也读得出来。 */
const shade = (row: Placed, index: number, of: number) => row.top ? 4 : Math.max(0, 3 - Math.floor(index / of * 4));
function Matrix({ sheets, home, current, onTest }: { sheets: Sheet[]; home: boolean; current: string; onTest: (id: string) => void }) {
  const ranked = sheets.map(sheet => ({ sheet, rows: place(bestOfEach(home ? sheet.entries.filter(item => item.home) : sheet.entries)) }));
  const orgs = [...new Set(ranked.flatMap(item => item.rows.map(row => row.org)))].map(org => ({ org, names: [...new Set(ranked.flatMap(item => item.rows.filter(row => row.org === org).map(row => row.product)))], from: fromOrg(MAKERS[org]), on: ranked.filter(item => item.rows.some(row => row.org === org)).length }));
  const spot = (org: string, id: string) => { const rows = ranked.find(item => item.sheet.test.id === id)!.rows, index = rows.findIndex(row => row.org === org); return index < 0 ? Infinity : index; };
  // 从文字换到图和视频，中间空一道。
  const turn = ranked.find(({ sheet }) => sheet.test.medium !== "text")?.sheet.test.id;
  // 只上过一两个榜的，比不出“擅长什么”，放进完整数据页。
  const list = orgs.filter(item => item.on >= 3).sort((a, b) => spot(a.org, current) - spot(b.org, current) || b.on - a.on);
  return <section className="matrix" aria-labelledby="matrix-title">
    <header><h2 id="matrix-title">各家擅长什么</h2><p>格子里是按分数排的名次，颜色最重的，是第一名，还有和它分不出高下的几家。点一列的名字，就按那一项排，上面的图也跟着换。</p></header>
    <div className="matrix-scroll" tabIndex={0} role="group" aria-label="各家名次，可以左右滑"><table role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">产品</th>{ranked.map(({ sheet }) => <Fragment key={sheet.test.id}>{sheet.test.id === turn && <td className="matrix-gap" aria-hidden="true" />}<th role="columnheader" scope="col" aria-sort={sheet.test.id === current ? "ascending" : undefined}><button type="button" onClick={() => onTest(sheet.test.id)}>{sheet.test.label}</button></th></Fragment>)}</tr></thead>
      <tbody role="rowgroup">{list.map(item => <tr key={item.org} role="row"><th role="rowheader" scope="row"><span><ToolMark name={item.names[0]} size={24} /><b><Link href={`/tools/${keyOf(item.org)}`}>{item.names.join(" / ")}</Link></b>{item.from !== "home" && <small>{item.from === "away" ? "国外" : "没核到"}</small>}</span></th>{ranked.map(({ sheet, rows }) => { const index = rows.findIndex(entry => entry.org === item.org), row = rows[index]; return <Fragment key={sheet.test.id}>{sheet.test.id === turn && <td className="matrix-gap" aria-hidden="true" />}<td role="cell" data-current={sheet.test.id === current || undefined} data-shade={row ? shade(row, index, rows.length) : undefined} title={row ? `${row.model}，${Math.round(row.score)} 分，误差里排第 ${placeText(row)}` : undefined}>{row ? index + 1 : <span><span className="sr-only">没上榜</span></span>}</td></Fragment>; })}</tr>)}</tbody></table></div>
    <p className="quiet">每家只拿这一项里分最高的型号来比，一共 {Math.max(...ranked.map(item => item.rows.length))} 家。只有一个小点的格子是没上这个榜，不等于做不好。</p>
  </section>;
}

/** 全站的主角：同一把尺子量所有产品。换项目、换范围，结论和图一起变。 */
export function ArenaBoard({ ids, extra, extras = [], links = {}, home: startHome = false, all: startAll = false, matrix = false, remember = false, things = {} }: { /** 只看哪几项，不写就是全部，分组挑。 */ ids?: string[]; /** 地址里只写了哪件事、没写哪一项的时候，看那件事对应的一项。 */ things?: Record<string, string>; /** 地址里点名的那一项不在常用的十一项里，服务器就把它的数先带过来。 */ extra?: Sheet; /** ids 里不常用的那几项，数跟着页面一起到。 */ extras?: Sheet[]; /** 榜上的型号名，对应型号库里的哪一页。 */ links?: Record<string, string>; home?: boolean; all?: boolean; matrix?: boolean; /** 把选择写进地址，刷新和分享都回得来。 */ remember?: boolean }) {
  const here = (which: string) => sheetOf(which) ?? extras.find(item => item.test.id === which);
  const sheets = ids ? ids.flatMap(id => here(id) ?? []) : SHEETS, base = sheets[0].test.id;
  const [{ id, home, all }, set] = useAsked(remember ? BOARD_KEYS : [], ask => { const which = remember ? ask("test")[0] ?? things[ask("do")[0]] : undefined; return { id: which && testOf(which) ? which : base, home: remember && ask("who").length ? ask("who")[0] === "home" : startHome, all: remember && ask("models").length ? ask("models")[0] === "all" : startAll }; });
  const [last, setLast] = useState(here(id) || extra?.test.id === id ? id : base), [more, setMore] = useState(false), [over, setOver] = useState<string | null>(null), [picked, setPicked] = useState<string[]>([]);
  // 常用的十一项跟着页面一起到，其余的点到才取。没取回来之前，先留着上一项，不闪空。
  const file = useBoard(id), kept = useBoard(last), read = (which: string, got: typeof file) => here(which) ?? (extra?.test.id === which ? extra : typeof got === "object" ? toSheet(testOf(which)!, got.part) : undefined), fresh = read(id, file);
  if (fresh && last !== id) setLast(id);
  const missing = !here(id) && extra?.test.id !== id;
  useEffect(() => { if (missing) fetchBoard(id); }, [missing, id]);
  const sheet = fresh ?? read(last, kept)!, group = TEST_GROUPS.find(item => item.ids.includes(id)) ?? TEST_GROUPS[0], pool = home ? sheet.entries.filter(item => item.home) : sheet.entries, rows = place(all ? pool : bestOfEach(pool)), short = all ? 20 : 12, shown = more ? rows : rows.slice(0, short);
  function change(next: { id?: string; home?: boolean; all?: boolean }) {
    const now = { id, home, all, ...next };
    if (!here(now.id)) fetchBoard(now.id);
    setMore(false); setOver(null);
    if (!remember) return set(now);
    const query = new URLSearchParams(window.location.search); query.set("test", now.id);
    if (now.home) query.set("who", "home"); else query.delete("who");
    if (now.all === startAll) query.delete("models"); else query.set("models", now.all ? "all" : "best");
    set(now, `${window.location.pathname}?${query}${window.location.hash}`);
  }
  const toggle = (org: string) => setPicked(now => now.includes(org) ? now.filter(item => item !== org) : [...now, org].slice(0, MOST));
  const board = useEarly<HTMLDivElement>(area => { const ticked = [...area.querySelectorAll<HTMLInputElement>(".ranking-pick input:checked")].map(field => field.value); if (ticked.length) setPicked(ticked.slice(0, MOST)); });
  const ready = (which: string) => { if (!here(which)) fetchBoard(which); };
  const tests = (list: string[], label: string) => <div role="group" aria-label={label}>{list.map(which => <button key={which} type="button" aria-pressed={which === id} onPointerEnter={() => ready(which)} onFocus={() => ready(which)} onClick={() => change({ id: which })}>{testOf(which)!.label}</button>)}</div>;
  const front = rows.filter(row => row.top).map(row => row.org), names = picked.map(org => nameIn(sheet, org)), lead = rows[0], second = rows.find(row => !front.includes(row.org)), vote = sheet.test.how === "vote";
  return <div className="arena" ref={board}>
    <div className="arena-panel" data-loading={!fresh && file !== "fail" || undefined}>
      <div className="arena-say" aria-live="polite"><h2>{sheet.test.doing}，<br />{verdict(rows)}</h2>{file === "fail" && <p className="notice warning" role="status">{testOf(id)!.label}这一项没取到，网络好了再点一次。下面还是“{sheet.test.label}”。</p>}<p>{home ? second ? `${glue("第一梯队之后是", second.product)}，比第一名低 ${Math.round(lead.score - second.score)} 分。` : "" : homeLine(sheet)}{sheet.test.asks}。</p></div>
      <div className="arena-bar">
        <div className="arena-tests">{!ids && <div className="arena-groups" role="group" aria-label="哪一类事">{TEST_GROUPS.map(item => <button key={item.title} type="button" aria-pressed={item === group} onPointerEnter={() => ready(item.ids[0])} onClick={() => item !== group && change({ id: item.ids[0] })}>{item.title}</button>)}</div>}{tests(ids ? sheets.map(item => item.test.id) : group.ids, ids ? "看哪一项" : group.title)}</div>
        <div className="arena-filter"><div role="group" aria-label="谁能用"><button type="button" aria-pressed={!home} onClick={() => change({ home: false })}>全部</button><button type="button" aria-pressed={home} onClick={() => change({ home: true })}>国内直接能用</button></div><div role="group" aria-label="看几款"><button type="button" aria-pressed={!all} onClick={() => change({ all: false })}>每家最好的</button><button type="button" aria-pressed={all} onClick={() => change({ all: true })}>全部型号</button></div></div>
      </div>
      <Tape rows={all ? place(bestOfEach(pool)) : rows} sheet={sheet} over={over} onOver={setOver} />
      <div className="arena-body" data-wide={sheet.test.medium !== "text" || undefined}>
        <div className="arena-rank"><Ranking rows={shown} sheet={sheet} links={links} picked={picked} onPick={toggle} over={over} onOver={setOver} />
          {rows.length > short && <button className="go" type="button" onClick={() => setMore(!more)}>{more ? "收起" : `再看 ${rows.length - short} 款`}</button>}
        </div>
        {sheet.test.medium === "text" && <Value rows={rows} all={all} over={over} onOver={setOver} />}
      </div>
      <div className="arena-key"><span data-home="">国内直接能用</span><span>国外的</span>{rows.some(row => row.unsure) && <span data-unsure="">国内公司，能不能直接用没核到</span>}<span data-band="">尺子上压着黑边的这段，落进去就和第一名分不出高下</span><b>名次写成 3–8，是说算上误差，第 3 到第 8 都有可能。</b></div>
      <p className="arena-source">来自 <a href={DATASET} target="_blank" rel="noopener noreferrer">Arena 公开数据</a>，{dateText(sheet.date)}这一期，榜上 {sheet.total} 款。{vote ? "同一道题，两份匿名答案，真人挑更好的那份。" : "这一项不是投票，看的是真人让它干活时，事办成了没有、要不要反复纠正。"}{sheet.test.blind}。<Link href="/method">分数怎么来的</Link></p>
      {picked.length > 0 && <div className="arena-pick" role="status"><p>{picked.length < 2 ? `选了${glue("", names[0])}，再选一个就能摆一起比。` : `选了${glue("", joinNames(names))}。`}</p><button type="button" className="go" onClick={() => setPicked([])}>清空</button>{picked.length > 1 && <Link className="button" href={`/versus?t=${picked.map((org, index) => keyOf(org, names[index])).join(",")}`}>摆一起比</Link>}</div>}
    </div>
    {matrix && <Matrix sheets={sheets} home={home} current={sheetOf(id) ? id : sheets[0].test.id} onTest={next => change({ id: next })} />}
  </div>;
}
