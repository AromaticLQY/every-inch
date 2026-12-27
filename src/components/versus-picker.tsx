"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useEarly } from "./early";
import { ToolMark } from "./tool-mark";

export type Choice = { key: string; name: string; home: boolean; /** 在几项盲测里有分。 */ tests: number };
const MOST = 4;

/** 一列一款，换了当场换页。地址跟着变，发给别人看到的是同一组。 */
export function VersusPicker({ choices, keys }: { choices: Choice[]; keys: string[] }) {
  const router = useRouter(), [pending, start] = useTransition();
  const go = (next: string[]) => start(() => router.replace(`/versus?t=${next.join(",")}`, { scroll: false }));
  const area = useEarly<HTMLDivElement>(box => { const chosen = [...new Set([...box.querySelectorAll("select")].map(field => field.value).filter(Boolean))]; if (chosen.length > 1 && chosen.join() !== keys.join()) go(chosen); });
  const groups: [string, Choice[]][] = [["国内直接能用", choices.filter(item => item.home && item.tests)], ["国外的", choices.filter(item => !item.home && item.tests)], ["没上盲测榜，只有基本资料", choices.filter(item => !item.tests)]];
  const options = (value?: string) => groups.map(([label, list]) => list.length > 0 && <optgroup key={label} label={label}>{list.map(item => <option key={item.key} value={item.key} disabled={item.key !== value && keys.includes(item.key)}>{item.name}</option>)}</optgroup>);
  return <div className="versus-pick" ref={area} aria-busy={pending}>
    {keys.map((key, index) => { const name = choices.find(item => item.key === key)!.name; return <div className="versus-side" key={key}>
      <ToolMark name={name} size={40} />
      <label><span className="sr-only">第 {index + 1} 款</span><select value={key} onChange={event => go(keys.map((item, at) => at === index ? event.target.value : item))}>{options(key)}</select></label>
      {keys.length > 2 && <button type="button" className="icon-button" aria-label={`不比${name}了`} onClick={() => go(keys.filter(item => item !== key))}><X size={17} aria-hidden="true" /></button>}
    </div>; })}
    {keys.length < MOST && <div className="versus-side is-empty"><label><span className="sr-only">再加一款</span><select value="" onChange={event => go([...keys, event.target.value])}><option value="">再加一款</option>{options()}</select></label></div>}
  </div>;
}
