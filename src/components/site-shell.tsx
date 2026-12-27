"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, Crosshair, ListChecks, Menu, Moon, Search, Sun, Table2, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fetchFinds, Palette } from "@/components/palette";

type Item = { href: string; label: string; /** 哪些地址也算在这一项里。 */ also?: string[]; scene?: string };
export type SceneLink = { slug: string; title: string };
const GROUPS: { title?: string; items: Item[] }[] = [
  { items: [{ href: "/", label: "比一比 AI" }, { href: "/picks", label: "按事情选" }] },
  { items: [{ href: "/choose", label: "帮我挑" }, { href: "/models", label: "型号库" }, { href: "/versus", label: "摆一起比", also: ["/compare"] }, { href: "/evaluations", label: "测评数据" }, { href: "/discover", label: "最近变化" }] },
  { title: "选好以后", items: [{ href: "/methods", label: "照着做", also: ["/scenarios", "/skills"] }, { href: "/stacks", label: "怎么搭配" }, { href: "/open-source", label: "开源工具" }, { href: "/routes", label: "学会和赚钱" }] },
  { title: "弄明白", items: [{ href: "/learn", label: "看懂 AI" }, { href: "/method", label: "分数怎么来的" }, { href: "/tools", label: "工具库" }, { href: "/me/trials", label: "我的记录", also: ["/me"] }] },
];
// 单件事在下面的小目录里自己会亮，“按事情选”只管总的那一页。
const isHere = (pathname: string, item: Item) => item.href === "/" || item.href === "/picks" ? pathname === item.href : [item.href, ...(item.also ?? [])].some(root => pathname === root || pathname.startsWith(`${root}/`));
function subscribeTheme(update: () => void) { window.addEventListener("raspberry:theme", update); window.addEventListener("storage", update); return () => { window.removeEventListener("raspberry:theme", update); window.removeEventListener("storage", update); }; }
function themeSnapshot() { try { return localStorage.getItem("raspberry:theme") === "dark"; } catch { return false; } }

/** 名字和硬件没有关系，图形就用“派”：一横两竖。 */
export function Mark() { return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" /><path d="M7 11.2h18M12.6 11.2v11.6M19.6 11.2v8.4q0 3.2 3.4 3.2" fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }

/** 左边一直在的目录。每一项写的是能做什么，不写栏目名。手机上收进抽屉，底下留四个最常用的。 */
export function SiteNav({ scenes }: { scenes: SceneLink[] }) {
  const pathname = usePathname(), [open, setOpen] = useState(false), [asked, setAsked] = useState<string | null>(null), opener = useRef<HTMLElement | null>(null), closer = useRef<HTMLButtonElement>(null);
  const dark = useSyncExternalStore(subscribeTheme, themeSnapshot, () => false);
  useEffect(() => { if (dark === themeSnapshot()) document.documentElement.dataset.theme = dark ? "dark" : "light"; }, [dark]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(false); setAsked(""); }
      if (event.key === "Escape" && document.querySelector(".side[data-open=true]")) { setOpen(false); opener.current?.focus(); }
    };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, []);
  function theme() { const next = !dark; document.documentElement.dataset.theme = next ? "dark" : "light"; try { localStorage.setItem("raspberry:theme", next ? "dark" : "light"); } catch { /* 存不下就只管这一次 */ } window.dispatchEvent(new Event("raspberry:theme")); }
  function show(event: { currentTarget: HTMLElement }) { opener.current = event.currentTarget; setOpen(true); requestAnimationFrame(() => closer.current?.focus()); }
  const close = () => setOpen(false);
  const link = (item: Item) => <li key={item.href}><Link href={item.href} aria-current={isHere(pathname, item) ? "page" : undefined} onClick={close}>{item.label}</Link></li>;
  const bottom: [string, string, typeof Menu, string[]][] = [["/", "比一比", ChartColumn, ["/picks", "/versus", "/evaluations"]], ["/choose", "帮我挑", Crosshair, []], ["/models", "型号库", Table2, []], ["/methods", "照着做", ListChecks, ["/stacks"]]];
  // 还没接手时，搜索框照样能打字、回车就去整站搜；接手以后一点就换成即时搜索。
  const search = (value: string) => { close(); setAsked(value); };
  return <>
    <header className="topbar"><Link href="/" className="brand"><Mark />AI 树莓派</Link><button type="button" className="icon-button" aria-label="搜索" onPointerEnter={() => { void fetchFinds().catch(() => {}); }} onClick={() => search("")}><Search size={20} /></button></header>
    <div className="side-shade" data-open={open} onClick={close} />
    <aside className="side" id="side" data-open={open} aria-label="目录">
      <div className="side-head"><Link href="/" className="brand" onClick={close}><Mark />AI 树莓派</Link><button ref={closer} type="button" className="icon-button side-close" aria-label="收起目录" onClick={() => { close(); opener.current?.focus(); }}><X size={20} /></button></div>
      <form action="/search" role="search" className="side-search"><Search size={16} aria-hidden="true" /><label className="sr-only" htmlFor="site-search">搜想做的事，或者工具名</label><input id="site-search" name="q" placeholder="型号、工具、要做的事" maxLength={200} required autoComplete="off" onPointerEnter={() => { void fetchFinds().catch(() => {}); }} onClick={event => { const value = event.currentTarget.value; event.currentTarget.value = ""; search(value); }} onChange={event => { const value = event.currentTarget.value; event.currentTarget.value = ""; search(value); }} /><kbd aria-hidden="true">Ctrl K</kbd></form>
      <nav aria-label="主导航">{GROUPS.map((group, index) => <div key={group.title ?? index}>{group.title && <h2>{group.title}</h2>}<ul>{group.items.map(link)}</ul>
        {index === 0 && <ul className="side-scenes">{scenes.map(scene => <li key={scene.slug}><Link href={`/picks/${scene.slug}`} data-scene={scene.slug} aria-current={pathname === `/picks/${scene.slug}` ? "page" : undefined} onClick={close}><i aria-hidden="true" />{scene.title}</Link></li>)}</ul>}</div>)}</nav>
      <button type="button" className="side-theme" onClick={theme}>{dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}{dark ? "换成浅色" : "换成深色"}</button>
    </aside>
    <nav className="bottombar" aria-label="常用">{bottom.map(([href, label, Icon, also]) => <Link key={href} href={href} aria-current={isHere(pathname, { href, label }) || also.some(root => pathname.startsWith(root)) ? "page" : undefined}><Icon size={21} aria-hidden="true" />{label}</Link>)}<button type="button" onClick={show} aria-expanded={open} aria-controls="side"><Menu size={21} aria-hidden="true" />全部</button></nav>
    {asked !== null && <Palette start={asked} onClose={() => setAsked(null)} />}
  </>;
}
