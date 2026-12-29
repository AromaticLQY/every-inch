"use client";

import Link from "next/link";
import { useState } from "react";
import { fits, loosen, sortShelf, WANTS, type ShelfLine, type Want } from "@/lib/shelf-match";
import { useEarly } from "./early";
import { ToolMark } from "./tool-mark";

const HEAD: Record<Want, string> = { sell: "能不能商用", free: "不花钱能做到哪", data: "你的材料会去哪" }, SHORT: Record<Want, string> = { sell: "商用", free: "免费", data: "材料" };
/** 同类的几款放一张表里比条款。说出条件，合适的浮上来，不合适的留在下面，写着卡在哪。 */
export function RightsShelf({ lines }: { lines: ShelfLine[] }) {
  const [wants, setWants] = useState<Want[]>([]), left = lines.filter(line => fits(line, wants)), ways = left.length ? [] : loosen(lines, wants);
  const area = useEarly<HTMLFormElement>(form => { const now = [...form.querySelectorAll<HTMLInputElement>("input:checked")].map(item => item.name as Want); if (now.length) setWants(now); });
  const flip = (want: Want) => setWants(was => was.includes(want) ? was.filter(item => item !== want) : [...was, want]);
  return <div className="rights-shelf">
    <form ref={area} onSubmit={event => event.preventDefault()}><fieldset><legend>你在意什么</legend><div>{WANTS.map(([id, label]) => <label key={id}><input type="checkbox" name={id} checked={wants.includes(id)} onChange={() => flip(id)} />{label}</label>)}</div></fieldset></form>
    <p className="shelf-count" role="status">{!wants.length ? `${lines.length} 款` : left.length ? `写明了可以的有 ${left.length} 款：${left.map(line => line.name).join("、")}` : "没有一款全都写明了可以"}</p>
    {ways.length > 0 && <p className="shelf-ways">去掉一条就有：{ways.map(way => <button key={way.want} type="button" onClick={() => flip(way.want)}>{WANTS.find(([id]) => id === way.want)![1]}<span>{way.count} 款</span></button>)}</p>}
    <table><thead><tr><th scope="col">工具</th>{WANTS.map(([id]) => <th key={id} scope="col" data-on={wants.includes(id) || undefined}>{HEAD[id]}</th>)}</tr></thead>
      <tbody>{sortShelf(lines, wants).map(line => <tr key={line.name} data-out={!fits(line, wants) || undefined}>
        <th scope="row"><Link href={line.href}><ToolMark name={line.name} size={36} /><span><b>{line.name}</b><small>{line.tested ? "有单篇测评" : "没找到可信的测评"}</small></span></Link></th>
        {WANTS.map(([id]) => <td key={id} data-mark={line[id].mark} data-stop={wants.includes(id) && line[id].mark !== "yes" || undefined}><em>{SHORT[id]}</em><span>{line[id].say}</span></td>)}
      </tr>)}</tbody></table>
  </div>;
}
