"use client";

import { CornerDownLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ToolMark } from "@/components/tool-mark";
import { find, FIND_NAME, type Find } from "@/lib/find";
import { inSite } from "@/lib/mode";

let kept: Promise<Find[]> | null = null;
/** 目录一份到底只取一次。取坏了下次再取。 */
export const fetchFinds = () => kept ??= fetch(inSite("/find.json")).then(async reply => { if (!reply.ok) throw new Error(String(reply.status)); return await reply.json() as Find[]; }).catch(error => { kept = null; throw error; });
const PAST = "every-inch:found";
const readPast = (): Find[] => { try { const list = JSON.parse(localStorage.getItem(PAST) ?? "[]"); return Array.isArray(list) ? list.filter(item => typeof item?.t === "string" && typeof item?.u === "string" && item.u.startsWith("/") && Object.hasOwn(FIND_NAME, item.k)).slice(0, 5) : []; } catch { return []; } };
const EXAMPLES = ["Kimi 和豆包", "做 PPT", "编造率", "Claude Haiku", "token"];

/** 边打边出结果。方向键挑，回车走；搜不到就去整站搜。 */
export function Palette({ start, onClose }: { start: string; onClose: () => void }) {
  const router = useRouter(), box = useRef<HTMLDialogElement>(null), [typed, setTyped] = useState(start), [items, setItems] = useState<Find[] | null>(null), [failed, setFailed] = useState(false), [spot, setSpot] = useState(0), [past] = useState(readPast);
  useEffect(() => {
    const dialog = box.current!; dialog.showModal();
    const field = dialog.querySelector("input")!; field.focus(); field.setSelectionRange(field.value.length, field.value.length);
    let live = true; fetchFinds().then(list => { if (live) setItems(list); }, () => { if (live) setFailed(true); });
    return () => { live = false; dialog.close(); };
  }, []);
  const word = typed.trim(), found = word && items ? find(items, word) : [], resting = [...past, ...(items ?? []).filter(item => item.k === "page" && !past.some(seen => seen.u === item.u))].slice(0, 12);
  // 一类最多先出五条，免得型号把别的都挤下去；顺序还是按对得多准。
  const groups = word ? [...new Set(found.map(item => item.k))].map(kind => ({ title: FIND_NAME[kind], list: found.filter(item => item.k === kind).slice(0, found.every(item => item.k === kind) ? 12 : 5) })) : [{ title: "刚去过的", list: resting.filter(item => past.includes(item)) }, { title: "去哪", list: resting.filter(item => !past.includes(item)) }].filter(group => group.list.length);
  const all: Find = { k: "page", t: `在整站里搜“${word}”`, s: "方法、考题、最近变化也一起找", u: `/search?q=${encodeURIComponent(word)}` };
  const flat = [...groups.flatMap(group => group.list), ...(word ? [all] : [])], here = Math.min(spot, flat.length - 1);
  function go(item: Find | undefined) {
    if (!item) return;
    if (item !== all) try { localStorage.setItem(PAST, JSON.stringify([item, ...readPast().filter(seen => seen.u !== item.u)].slice(0, 5))); } catch { /* 存不下就不记 */ }
    onClose();
    // 就在这一页里跳：让浏览器自己跳，页面才知道要打开哪一条。
    const [path, spot] = item.u.split("#"); if (spot && inSite(path) === window.location.pathname) window.location.assign(inSite(item.u)); else router.push(item.u);
  }
  function keys(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const next = (here + (event.key === "ArrowDown" ? 1 : -1) + flat.length) % Math.max(1, flat.length); setSpot(next); document.getElementById(`find-${next}`)?.scrollIntoView({ block: "nearest" }); }
    if (event.key === "Enter") { event.preventDefault(); go(flat[here]); }
  }
  let count = -1;
  const row = (item: Find) => { count++; const at = count; return <li key={`${item.u}${at}`} id={`find-${at}`} role="option" aria-selected={at === here} onPointerMove={() => setSpot(at)} onClick={() => go(item)}>{item.m ? <ToolMark name={item.m} size={28} /> : <i className="find-dot" aria-hidden="true" />}<span><b>{item.t}</b><small>{item.s}</small></span>{at === here && <CornerDownLeft size={16} aria-hidden="true" />}</li>; };
  return <dialog ref={box} className="palette" aria-label="搜索" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === box.current) onClose(); }}>
    <div className="palette-box">
      <div className="palette-ask"><Search size={19} aria-hidden="true" /><input role="combobox" aria-expanded="true" aria-controls="find-list" aria-activedescendant={flat.length ? `find-${here}` : undefined} aria-label="搜型号、工具、要做的事" value={typed} placeholder="型号、工具、要做的事，或者“Kimi 和豆包”" maxLength={120} autoComplete="off" spellCheck={false} onChange={event => { setTyped(event.target.value); setSpot(0); }} onKeyDown={keys} /><button type="button" className="icon-button" aria-label="关上搜索" onClick={onClose}><X size={19} /></button></div>
      <ul id="find-list" role="listbox" aria-label="结果">{groups.map(group => <li key={group.title} role="group" aria-label={group.title}><h3 role="presentation">{group.title}</h3><ul role="presentation">{group.list.map(row)}</ul></li>)}
        {word && <li role="group" aria-label="整站"><ul role="presentation">{row(all)}</ul></li>}</ul>
      {!word && <p className="palette-try">试试 {EXAMPLES.map(example => <button key={example} type="button" onClick={() => { setTyped(example); setSpot(0); box.current?.querySelector("input")?.focus(); }}>{example}</button>)}</p>}
      <p className="sr-only" role="status">{word && items ? found.length ? `${found.length} 条结果` : "没有直接对上的，可以在整站里搜" : ""}</p>
      {word && !items && !failed && <p className="palette-none">正在取目录，也可以直接回车去整站搜。</p>}
      {word && items && !found.length && <p className="palette-none">没有直接对上的。回车去整站搜。</p>}
      {failed && <p className="palette-none">目录没取到，回车去整站搜。</p>}
    </div>
  </dialog>;
}
