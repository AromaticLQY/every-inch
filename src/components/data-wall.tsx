"use client";

import Link from "next/link";
import { Chip } from "@/components/block";
import { useState } from "react";
import { isBar, type Board } from "@/lib/boards";
import { productOf } from "@/lib/tools";
import { MiniBoard, type StageSource } from "./stage";
import { ToolMark } from "./tool-mark";

export type DataGroup = { slug: string; title: string; boards: { board: Board; source: StageSource }[] };
const same = (a: string, b: string) => a === b || Boolean(productOf(a) && productOf(a) === productOf(b));

/** 所有能画的分数放在一页。点一个工具，只留有它的那几张图，把它标亮。 */
export function DataWall({ groups, tools }: { groups: DataGroup[]; tools: string[] }) {
  const [tool, setTool] = useState<string | null>(null);
  const has = (board: Board) => isBar(board) && (!tool || board.rows.some(row => same(row.name, tool))), shown = groups.map(group => ({ ...group, boards: group.boards.filter(item => has(item.board)) })).filter(group => group.boards.length), hits = shown.reduce((sum, group) => sum + group.boards.length, 0);
  return <>
    <div className="tool-filter" role="group" aria-label="只看一个工具"><button type="button" className="tool-all" aria-pressed={!tool} onClick={() => setTool(null)}>全部</button>{tools.map(name => <button key={name} type="button" aria-pressed={tool === name} onClick={() => setTool(tool === name ? null : name)}><ToolMark name={name} size={24} />{name}</button>)}</div>
    <p className="quiet" role="status">{tool ? hits ? `${tool} 在 ${hits} 张图里有分，都在下面，标亮的是它。` : `${tool} 还没出现在这些图里。` : `一共 ${hits} 张图，标亮的是每张图里最好的。`}</p>
    {shown.map(group => <section key={group.slug} id={group.slug} className="data-group" data-scene={group.slug} aria-labelledby={`data-${group.slug}`}><header><Chip scene={group.slug} size={30} /><h2 id={`data-${group.slug}`}>{group.title}</h2><Link className="go" href={`/picks/${group.slug}`}>按我的情况选<span className="sr-only">：{group.title}</span></Link></header>
      <div className="mini-boards">{group.boards.map(({ board, source }) => isBar(board) && <MiniBoard key={board.id} board={board} source={source} focus={tool ? board.rows.filter(row => same(row.name, tool)).map(row => row.name) : null} />)}</div></section>)}
  </>;
}
