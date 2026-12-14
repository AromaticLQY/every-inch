"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ToolMark } from "./tool-mark";

export type Choice = { id: string; name: string; /** 在几张图里有分。 */ boards: number };

/** 换一边就当场换页，地址也跟着变，发给别人看到的是同一组。 */
export function VersusPicker({ choices, a, b }: { choices: Choice[]; a: string; b: string }) {
  const router = useRouter(), [pending, start] = useTransition(), scored = choices.filter(item => item.boards > 0), rest = choices.filter(item => !item.boards);
  const go = (left: string, right: string) => start(() => router.replace(`/versus?a=${left}&b=${right}`, { scroll: false }));
  const side = (label: string, value: string, other: string, change: (id: string) => void) => <div className="versus-side"><ToolMark name={choices.find(item => item.id === value)!.name} size={52} /><label><span className="sr-only">{label}</span><select value={value} onChange={event => change(event.target.value)}>
    <optgroup label="有测评分数的">{scored.map(item => <option key={item.id} value={item.id} disabled={item.id === other}>{item.name}</option>)}</optgroup>
    <optgroup label="只有基本资料的">{rest.map(item => <option key={item.id} value={item.id} disabled={item.id === other}>{item.name}</option>)}</optgroup>
  </select></label></div>;
  return <div className="versus-pick" aria-busy={pending}>{side("左边比谁", a, b, id => go(id, b))}<b>对</b>{side("右边比谁", b, a, id => go(a, id))}</div>;
}
