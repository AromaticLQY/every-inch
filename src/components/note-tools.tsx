"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { useEarly } from "@/components/early";
import { Plot } from "@/components/plot";
import { ToolMark } from "@/components/tool-mark";
import { round2, tokens, type MetricId, type Model } from "@/lib/metrics";
import { money } from "@/lib/price";
import { glue } from "@/lib/words";

const style = (vars: Record<string, string>) => vars as CSSProperties;
/** 文章里的散点图，点一下就去看那一款。 */
export function NotePlot({ models, x, y }: { models: Model[]; x: MetricId; y: MetricId }) {
  const router = useRouter();
  return <Plot models={models} x={x} y={y} pins={[]} onPin={slug => router.push(`/models/${slug}`)} hint="点一下，看这一款" />;
}

/** 同一款开不同档位考同一套题。点从浅到深，就是想得越来越久。 */
export interface LadderSet { id: string; label: string; say: string; rows: { slug: string; name: string; points: { id: string; name: string; score: number }[] }[]; }
export function Ladder({ sets }: { sets: LadderSet[] }) {
  const [id, setId] = useState(sets[0].id), [all, setAll] = useState(false), set = sets.find(item => item.id === id)!, scores = set.rows.flatMap(row => row.points.map(point => point.score)), low = Math.floor(Math.min(...scores) / 10) * 10, high = 100, rows = all ? set.rows : set.rows.slice(0, 9);
  const x = (value: number) => `${round2((value - low) / (high - low) * 100)}%`;
  return <div className="ladder">
    <div className="switch" role="group" aria-label="看哪一套题">{sets.map(item => <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => { setId(item.id); setAll(false); }}>{item.label}</button>)}</div>
    <p className="ladder-say" aria-live="polite">{set.say}</p>
    <p className="ladder-key" aria-hidden="true"><span><i data-at="0" />不想</span><span><i data-at="1" />想一点</span><span><i data-at="2" />再多想</span><span><i data-at="3" />开到顶</span></p>
    <ul>{rows.map(row => { const last = row.points.length - 1; return <li key={row.slug}>
      <Link href={`/models/${row.slug}`}>{row.name}</Link>
      <span className="ladder-track" aria-hidden="true" style={style({ "--a": x(Math.min(...row.points.map(point => point.score))), "--b": x(Math.max(...row.points.map(point => point.score))) })}>{row.points.map((point, index) => <i key={point.id} data-at={index === 0 ? 0 : index === last ? 3 : index === 1 ? 1 : 2} style={{ left: x(point.score) }} />)}</span>
      <small>{row.points.map(point => <span key={point.id}>{point.name} <b>{point.score}%</b></span>)}</small>
    </li>; })}</ul>
    <p className="ladder-ends" aria-hidden="true"><span>答对 {low}%</span><span>{high}%</span></p>
    {set.rows.length > rows.length && <button type="button" className="go" onClick={() => setAll(true)}>看全部 {set.rows.length} 款</button>}
  </div>;
}

/** 写程序考试和盲测各排第几。右边是第一名。 */
export interface CodeSetView { id: string; label: string; say: string; rows: { slug: string; name: string; product: string; exam: number; vote: number }[]; }
export function CodeTwists({ sets }: { sets: CodeSetView[] }) {
  const [id, setId] = useState(sets[0].id), [all, setAll] = useState(false), set = sets.find(item => item.id === id)!, of = set.rows.length, rows = all ? set.rows : set.rows.slice(0, 10), x = (place: number) => `${round2((1 - (place - 1) / (of - 1)) * 100)}%`;
  return <div className="code-twists">
    <div className="switch" role="group" aria-label="和哪一项盲测比">{sets.map(item => <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => { setId(item.id); setAll(false); }}>{item.label}</button>)}</div>
    <p className="ladder-say" aria-live="polite">{set.say}</p>
    <div className="twists"><ul>{rows.map(row => { const a = x(row.exam), b = x(row.vote); return <li key={row.slug}><Link href={`/models/${row.slug}`}><ToolMark name={row.product} size={24} />{row.name}</Link><span className="twist-track" aria-hidden="true" style={{ "--a": row.exam > row.vote ? a : b, "--b": row.exam > row.vote ? b : a } as CSSProperties}><i data-kind="exam" style={{ left: a }} /><i data-kind="vote" style={{ left: b }} /></span><small>考试第 <b>{row.exam}</b>，盲测第 <b>{row.vote}</b></small></li>; })}</ul></div>
    <p className="quiet">按写程序考试的名次排，越靠右名次越靠前。两个点离得越远，两边说法越不一样。</p>
    {of > rows.length && <button type="button" className="go" onClick={() => setAll(true)}>看全部 {of} 款</button>}
  </div>;
}

/** 选一家，看它在卖的几款差多少。 */
export interface FamilyRow { org: string; product: string; home: boolean; say: string; lines: { slug: string; name: string; eci: number; cost: number; released: string }[]; }
export function FamilyPicker({ families, span }: { families: FamilyRow[]; span: readonly [number, number] }) {
  const [org, setOrg] = useState(families[0].org), family = families.find(item => item.org === org)!, dear = Math.max(...family.lines.map(item => item.cost)), low = Math.floor(span[0] / 10) * 10, high = Math.ceil(span[1] / 10) * 10;
  return <div className="family" data-from={family.home ? "home" : "away"}>
    <div className="family-who" role="group" aria-label="哪一家">{families.map(item => <button key={item.org} type="button" aria-pressed={item.org === org} onClick={() => setOrg(item.org)}><ToolMark name={item.product} size={22} />{item.product}</button>)}</div>
    <p className="ladder-say" aria-live="polite">{family.say}</p>
    <div className="sheet-scroll"><table className="family-sheet"><thead><tr><th scope="col">型号</th><th scope="col">综合考试</th><th scope="col">一份活的价钱</th></tr></thead><tbody>{family.lines.map(item => <tr key={item.slug}><th scope="row"><Link href={`/models/${item.slug}`}>{item.name}</Link><small>{item.released}</small></th>
      <td><span className="beam" aria-hidden="true"><em style={{ left: `${round2((item.eci - low) / (high - low) * 100)}%` }} /></span><b>{item.eci.toFixed(1)}</b></td>
      <td><i aria-hidden="true" style={style({ "--w": `${Math.max(1, Math.round(item.cost / dear * 100))}%` })} /><b>{money(item.cost)}</b></td></tr>)}</tbody></table></div>
    <p className="quiet">圆点越靠右考得越好，两头是 {low} 分和 {high} 分。价钱是读 100 万 token、写 10 万 token 的官网接口价。只列最近九个月发布、又有分又有价的，每条线取最新一款。</p>
  </div>;
}

const num = (value: string, most: number) => Math.min(most, Math.max(0, Math.round(Number(value.replace(/[^\d.]/g, "")) || 0)));
const readable = (value: number) => value >= 10000 ? `${(value / 10000).toFixed(value % 10000 && value < 1e6 ? 1 : 0).replace(/\.0$/, "")} 万` : String(value);
function Count({ name, label, unit, value, most, onChange }: { name: string; label: string; unit: string; value: number; most: number; onChange: (value: number) => void }) {
  return <label className="count"><span>{label}</span><span><input name={name} inputMode="numeric" value={value ? String(value) : ""} placeholder="0" onChange={event => onChange(num(event.target.value, most))} autoComplete="off" /><small>{unit}</small></span></label>;
}
export interface Window { slug: string; name: string; product: string; home: boolean; context: number; eci: number; price: [number, number, number] | null; }
const SIZES: [string, number][] = [["一份合同", 10000], ["一篇毕业论文", 30000], ["一本书", 200000], ["一部长篇小说", 1000000], ["一套丛书", 2500000]];
/** 填字数，看放不放得下。 */
export function ReadCalc({ windows, perChar }: { windows: Window[]; perChar: number }) {
  const [chars, setChars] = useState(200000), need = Math.round(chars * perChar), fit = windows.filter(item => item.context >= need * 1.05), [home, setHome] = useState(false);
  const steps = [...new Set(windows.map(item => item.context >= 1e6 ? item.context >= 1.9e6 ? 2e6 : 1e6 : item.context >= 4e5 ? 4e5 : item.context >= 2.3e5 ? 2.56e5 : item.context >= 1.9e5 ? 2e5 : 1.28e5))].sort((a, b) => a - b), best = fit.filter(item => !home || item.home).sort((a, b) => b.eci - a.eci).slice(0, 6);
  const area = useEarly<HTMLDivElement>(box => { const typed = box.querySelector<HTMLInputElement>("[name=chars]"), only = box.querySelector<HTMLInputElement>("[name=home]"); if (typed && num(typed.value, 1e8) !== chars) setChars(num(typed.value, 1e8)); if (only?.checked) setHome(true); });
  const top = Math.max(need, steps.at(-1)!);
  return <div className="calc" ref={area}>
    <div className="calc-ask"><Count name="chars" label="你的材料有多少字" unit="字" value={chars} most={1e8} onChange={setChars} /><div className="pick-presets">{SIZES.map(([label, value]) => <button key={label} type="button" aria-pressed={chars === value} onClick={() => setChars(value)}>{label}<small>{readable(value)}字</small></button>)}</div></div>
    <div className="calc-out">
      <p className="calc-say" aria-live="polite">大约 <b>{readable(need)} token</b>，{fit.length === windows.length ? `${windows.length} 款都放得下。` : fit.length ? `${windows.length} 款里有 ${fit.length} 款一次放得下。` : "没有一款一次放得下，要拆开读。"}</p>
      <ul className="fit">{steps.map(size => <li key={size} data-fit={size >= need * 1.05 || undefined}><span>{tokens(size)}{size === 4e5 ? "以上" : ""}</span><i aria-hidden="true" style={style({ "--w": `${round2(size / top * 100)}%`, "--n": `${round2(Math.min(need, size) / top * 100)}%` })} /><small>{size >= need * 1.05 ? `占掉 ${Math.max(1, Math.round(need / size * 100))}%` : need > size ? `要拆成 ${Math.ceil(need * 1.05 / size)} 份` : "塞满了，没地方写回答"}</small></li>)}</ul>
      {best.length > 0 && <><div className="calc-head"><h3>放得下的里面，考得最好的</h3><label className="pick-need"><input type="checkbox" name="home" checked={home} onChange={event => setHome(event.target.checked)} /><span>只看国内的</span></label></div><ul className="calc-best">{best.map(item => <li key={item.slug}><ToolMark name={item.product} size={24} /><Link href={`/models/${item.slug}`}>{item.name}</Link><span>{item.price ? `读一遍 ${money(need / 1e6 * item.price[0])}` : "没查到官网价"}</span></li>)}</ul></>}
    </div>
  </div>;
}

export interface Priced { slug: string; name: string; product: string; home: boolean; eci: number | null; price: [number, number, number]; }
const JOBS: [string, number, number, number][] = [["客服问答", 800, 200, 10000], ["给合同划重点", 10000, 800, 200], ["批量写商品文案", 600, 400, 3000], ["整理会议记录", 15000, 1000, 100]];
const THINKS: [number, string][] = [[1, "不想，直接写"], [3, "想一会儿，算写的 3 倍"], [10, "想很久，算写的 10 倍"]];
/** 三个数，算一个月。 */
export function CostCalc({ models, perChar }: { models: Priced[]; perChar: number }) {
  const [read, setRead] = useState(JOBS[0][1]), [write, setWrite] = useState(JOBS[0][2]), [times, setTimes] = useState(JOBS[0][3]), [think, setThink] = useState(1), [home, setHome] = useState(false), [all, setAll] = useState(false);
  const area = useEarly<HTMLDivElement>(box => {
    const value = (name: string) => box.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${name}]`)?.value ?? "";
    if (num(value("read"), 1e7) !== read) setRead(num(value("read"), 1e7)); if (num(value("write"), 1e6) !== write) setWrite(num(value("write"), 1e6)); if (num(value("times"), 1e8) !== times) setTimes(num(value("times"), 1e8)); if (Number(value("think")) !== think) setThink(Number(value("think")));
    if (box.querySelector<HTMLInputElement>("[name=home]")?.checked) setHome(true);
  });
  const month = (item: Priced) => (read * perChar * item.price[0] + write * perChar * think * item.price[1]) / 1e6 * times;
  const list = models.filter(item => !home || item.home).map(item => ({ item, sum: month(item) })).sort((a, b) => a.sum - b.sum || (b.item.eci ?? 0) - (a.item.eci ?? 0)), shown = all ? list : list.filter((_, index) => index < 6 || index >= list.length - 3), strong = list.filter(entry => (entry.item.eci ?? 0) >= 160)[0], most = list.at(-1)?.sum || 1;
  const cash = (value: number) => value >= 10000 ? `$${readable(Math.round(value))}` : value >= 100 ? `$${Math.round(value)}` : value > 0 && value < .01 ? "不到 $0.01" : `$${value.toFixed(2)}`;
  return <div className="calc" ref={area}>
    <div className="calc-ask">
      <div className="pick-presets">{JOBS.map(([label, a, b, c]) => <button key={label} type="button" aria-pressed={read === a && write === b && times === c} onClick={() => { setRead(a); setWrite(b); setTimes(c); }}>{label}</button>)}</div>
      <Count name="read" label="每次给它多少字" unit="字" value={read} most={1e7} onChange={setRead} /><Count name="write" label="每次要它写多少字" unit="字" value={write} most={1e6} onChange={setWrite} /><Count name="times" label="一个月跑几次" unit="次" value={times} most={1e8} onChange={setTimes} />
      <label className="count"><span>写之前想多久</span><select name="think" value={think} onChange={event => setThink(Number(event.target.value))}>{THINKS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="pick-need"><input type="checkbox" name="home" checked={home} onChange={event => setHome(event.target.checked)} /><span>只看国内的</span></label>
    </div>
    <div className="calc-out">
      <p className="calc-say" aria-live="polite">{list[0].sum ? <>一个月最少 <b>{cash(list[0].sum)}</b>，最多 <b>{cash(most)}</b>。{strong && strong !== list[0] && `综合考试 160 分以上的里面，${glue("最省的是", strong.item.name)}，${cash(strong.sum)}。`}</> : "先把三个数填上。"}</p>
      <ol className="month">{shown.map(({ item, sum }, index) => <li key={item.slug} data-from={item.home ? "home" : "away"} data-gap={!all && index === 6 && list.length > 9 || undefined}><ToolMark name={item.product} size={24} /><Link href={`/models/${item.slug}`}>{item.name}</Link><i aria-hidden="true" style={style({ "--w": `${Math.max(.5, round2(sum / most * 100))}%` })} /><b>{cash(sum)}</b></li>)}</ol>
      {list.length > 9 && <button type="button" className="go" onClick={() => setAll(!all)}>{all ? "收起来" : `中间还有 ${list.length - 9} 款，都看`}</button>}
    </div>
  </div>;
}

export interface YearPlan { product: string; plan: string; month: number; year: number; unit: string; start: number; saving: number; }
/** 用几个月，月付和年付哪个省。黄格子是年付开始划算的月份。 */
export function YearCalc({ plans }: { plans: YearPlan[] }) {
  const [months, setMonths] = useState(6), field = useEarly<HTMLInputElement>(box => { if (Number(box.value) !== months) setMonths(Number(box.value)); });
  const yes = plans.filter(item => months >= item.start).length;
  return <div className="yearly">
    <label><span>你估计一年里会用几个月</span><b>{months} 个月</b><input ref={field} type="range" name="months" min={1} max={12} value={months} onChange={event => setMonths(Number(event.target.value))} /></label>
    <p className="calc-say" aria-live="polite">{!yes ? "这几款，都是按月付省。" : yes === plans.length ? "这几款，都是年付省。" : `${plans.length} 款里，${yes} 款年付省，${plans.length - yes} 款按月付省。`}</p>
    <ul>{plans.map(item => { const gap = item.month * months - item.year; return <li key={item.product} data-year={gap > 0 || undefined}><h3><ToolMark name={item.product} size={26} />{item.product}<small>{item.plan}，月付 {item.month} {item.unit}，年付 {item.year} {item.unit}</small></h3>
      <span className="yearly-line" aria-hidden="true">{Array.from({ length: 12 }, (_, at) => <i key={at} data-year={at + 1 >= item.start || undefined} data-here={at + 1 === months || undefined}>{at + 1}</i>)}</span>
      <p><b>{gap > 0 ? `年付省 ${gap}` : gap < 0 ? `按月付省 ${-gap}` : "两样一个价"}</b>{gap !== 0 && ` ${item.unit}`}<small>第 {item.start} 个月起年付划算</small></p></li>; })}</ul>
  </div>;
}
