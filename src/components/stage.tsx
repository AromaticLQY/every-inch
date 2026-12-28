"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { isBar, leaders, ranked, show, type BarBoard, type Board, type GridBoard } from "@/lib/boards";
import { GRADE, type Grade } from "@/lib/picks";
import { isAway } from "@/lib/tools";
import { ToolMark } from "./tool-mark";

export type StageSource = { name: string; month: string; grade?: Grade };

/** 这份测评有多硬。点开是每一级的解释。 */
export function GradeTag({ grade }: { grade: Grade }) { return <Link className="grade" data-grade={grade} href="/method#grades" title={GRADE[grade].note}>{GRADE[grade].name}</Link>; }

const trim = (value: number) => String(Math.round(value * 10) / 10);
/** 名字刚说过一遍，型号里就不重复：“DeepSeek-V4.1-Flash”写成“V4.1-Flash”。 */
const bare = (name: string, sub: string) => sub.toLowerCase().startsWith(name.toLowerCase()) && sub.length > name.length + 1 ? sub.slice(name.length).replace(/^[\s-]+/, "") : sub;
/** 柱子按名次从左排到右。换一个标准，它们自己挪位置、变高矮，顺序在页面结构里不动，动画才接得上。 */
function Bars({ board, pick, order }: { board: BarBoard; pick: string | null; order: string[] }) {
  const rank = ranked(board).map(row => row.name), top = leaders(board), lit = pick && board.rows.some(row => row.name === pick) ? [pick] : top;
  const parts = board.max % 4 === 0 ? 4 : board.max % 5 === 0 ? 5 : 2; // 刻度要落在整数上
  const rows = [...board.rows].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  return <div className="bars-scroll" data-tall={rows.some(row => (row.sub?.length ?? 0) > 11) || undefined} tabIndex={rows.length > 5 ? 0 : undefined} role={rows.length > 5 ? "group" : undefined} aria-label={rows.length > 5 ? "分数图，可以左右滑" : undefined}>
    <div className="bars-grid" aria-hidden="true">{Array.from({ length: parts + 1 }, (_, index) => <i key={index}><span>{trim(board.max * (1 - index / parts))}</span></i>)}</div>
    <ul className="bars" style={{ "--n": rows.length } as CSSProperties}>{rows.map(row => <li key={row.name} data-lit={lit.includes(row.name) || undefined} data-away={isAway(row.name) || undefined} style={{ "--x": rank.indexOf(row.name), "--h": Math.max(row.value / board.max, .012) } as CSSProperties}>
      <div className="bar"><b>{row.text ?? row.value}{!row.text && board.unit && <small>{board.unit.trim()}</small>}</b><i /></div>
      <p>{!board.jobs && <ToolMark name={row.name} size={26} />}<span>{row.name}</span>{row.sub && <small>{bare(row.name, row.sub)}</small>}</p>
    </li>)}</ul></div>;
}
function Grid({ board, pick }: { board: GridBoard; pick: string | null }) {
  return <div className="cells-scroll" tabIndex={0} role="group" aria-label="对照表，可以左右滑"><table className="cells" role="table"><caption className="sr-only">{board.say}</caption><thead role="rowgroup"><tr role="row"><td role="cell" />{board.cols.map(name => <th key={name} role="columnheader" scope="col" data-lit={name === pick || undefined}><ToolMark name={name} size={34} />{name}</th>)}</tr></thead>
    <tbody role="rowgroup">{board.rows.map(row => <tr key={row.label} role="row"><th role="rowheader" scope="row">{row.label}</th>{row.cells.map((cell, index) => <td key={board.cols[index]} role="cell" data-lit={board.cols[index] === pick || undefined}>{cell ? <b>{cell}</b> : <span><span className="sr-only">没查到</span></span>}</td>)}</tr>)}</tbody></table></div>;
}

export function Stage({ boards, board, pick, say, source, onBoard }: { boards: Board[]; board: Board | null; pick: string | null; /** 没有图的时候，这里写什么。 */ say: { big: string; why: string; tool: string | null }; source: StageSource | null; onBoard: (id: string) => void }) {
  const order = [...new Set(boards.filter(isBar).flatMap(item => item.rows.map(row => row.name)))];
  return <div className="stage">
    {boards.length > 1 && <div className="stage-tabs" role="group" aria-label="比哪一项">{boards.map(item => <button key={item.id} type="button" aria-pressed={item.id === board?.id} onClick={() => onBoard(item.id)}>{item.label}</button>)}</div>}
    {board ? <>
      <div className="stage-head"><h3>{board.say}</h3><p>{source?.grade && <GradeTag grade={source.grade} />}{source && `${source.name}，${source.month}`}{isBar(board) && board.unit !== "%" && board.unit && `，满分 ${board.max}`}{isBar(board) && board.lower && "，越矮越好"}</p></div>
      {isBar(board) ? <Bars board={board} pick={pick} order={order} /> : <Grid board={board} pick={pick} />}
      {board.note && <p className="stage-note">{board.note}</p>}
    </> : <div className="stage-say"><p>{say.why}</p><h3>{say.tool && <ToolMark name={say.tool} size={56} />}{say.big}</h3></div>}
  </div>;
}

/** 测评数据页里的小图：横着放，一眼能扫完一排。 */
export function MiniBoard({ board, focus, source }: { board: BarBoard; focus: string[] | null; source: StageSource }) {
  const top = leaders(board);
  return <figure className={`mini-board${board.jobs ? " is-jobs" : ""}`} data-out={focus && !focus.length || undefined}><figcaption><h3>{board.say}</h3><p>{source.grade && <GradeTag grade={source.grade} />}{source.name}，{source.month}{board.unit && board.unit !== "%" ? `，满分 ${board.max}` : ""}{board.lower ? "，越短越好" : ""}</p></figcaption>
    <ul>{ranked(board).map(row => <li key={row.name} data-away={isAway(row.name) || undefined} data-lit={focus ? focus.includes(row.name) || undefined : top.includes(row.name) || undefined}>{!board.jobs && <ToolMark name={row.name} size={20} />}<span>{row.name}</span><i style={{ "--h": Math.max(row.value / board.max, .012) } as CSSProperties} /><b>{show(row, board)}</b></li>)}</ul>{board.note && <p className="mini-note">{board.note}</p>}
  </figure>;
}
