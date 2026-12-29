"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { shapeStyle } from "@/components/block";
import { Going } from "@/components/going";
import { fetchFinds, Palette } from "@/components/palette";
import { inSite } from "@/lib/mode";

type Item = { href: string; label: string; /** 哪些地址也算在这一项里。 */ also?: string[] };
export type SceneLink = { slug: string; title: string };
/** 顶栏只放五个去处，其余的在“全部”里。 */
const BAR: Item[] = [{ href: "/", label: "比一比" }, { href: "/picks", label: "按事情选" }, { href: "/methods", label: "照着做", also: ["/scenarios", "/prompts", "/stacks"] }, { href: "/routes", label: "学会和赚钱" }, { href: "/learn", label: "看懂 AI" }];
const MAIN: Item[] = [{ href: "/", label: "比一比 AI" }, { href: "/choose", label: "帮我挑一个" }, { href: "/models", label: "型号库" }, { href: "/versus", label: "摆一起比", also: ["/compare"] }, { href: "/methods", label: "照着做", also: ["/scenarios"] }, { href: "/routes", label: "学会和赚钱" }, { href: "/learn", label: "看懂 AI" }];
const MORE: Item[] = [{ href: "/picks", label: "按事情选" }, { href: "/evaluations", label: "测评数据" }, { href: "/discover", label: "最近变化" }, { href: "/method", label: "分数怎么来的" }, { href: "/tools", label: "工具库" }, { href: "/stacks", label: "怎么搭配" }, { href: "/prompts", label: "提示词" }, { href: "/local", label: "自己电脑能跑哪款" }, { href: "/open-source", label: "开源工具" }, { href: "/me/trials", label: "我的记录", also: ["/me"] }];
const isHere = (pathname: string, item: Item) => item.href === "/" ? pathname === "/" : [item.href, ...(item.also ?? [])].some(root => pathname === root || pathname.startsWith(`${root}/`));
function subscribeTheme(update: () => void) { window.addEventListener("every-inch:theme", update); window.addEventListener("storage", update); return () => { window.removeEventListener("every-inch:theme", update); window.removeEventListener("storage", update); }; }
function themeSnapshot() { try { return localStorage.getItem("every-inch:theme") === "dark"; } catch { return false; } }

/** 顶上一条，右上角一个“全部”。点开是铺满一屏的目录：左边大字，右边十三块积木。 */
export function SiteNav({ scenes }: { scenes: SceneLink[] }) {
  const pathname = usePathname(), [open, setOpen] = useState(false), [asked, setAsked] = useState<string | null>(null), menu = useRef<HTMLDialogElement>(null);
  const dark = useSyncExternalStore(subscribeTheme, themeSnapshot, () => false);
  useEffect(() => { if (dark === themeSnapshot()) document.documentElement.dataset.theme = dark ? "dark" : "light"; }, [dark]);
  // 手机浏览器最上面那一条，跟着这一页的页头走：做 PPT 是红的，Kimi 是蓝的，清单页是白的。
  useEffect(() => { const top = document.querySelector("main :is(.page-top,.scene-top,.method-top)") ?? document.body, color = getComputedStyle(top).backgroundColor; document.querySelectorAll("meta[name=theme-color]").forEach(item => item.setAttribute("content", color)); }, [pathname, dark]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); menu.current?.close(); setAsked(""); } };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, []);
  function theme() { const next = !dark; document.documentElement.dataset.theme = next ? "dark" : "light"; try { localStorage.setItem("every-inch:theme", next ? "dark" : "light"); } catch { /* 存不下就只管这一次 */ } window.dispatchEvent(new Event("every-inch:theme")); }
  const show = () => { menu.current?.showModal(); setOpen(true); }, close = () => menu.current?.close();
  const search = () => { close(); setAsked(""); }, warm = () => { void fetchFinds().catch(() => {}); };
  const link = (item: Item) => <Link key={item.href} href={item.href} prefetch={false} aria-current={isHere(pathname, item) ? "page" : undefined} onClick={close}>{item.label}</Link>;
  return <>
    <header className="topbar"><Link href="/" className="brand">寸有所长</Link>
      <nav aria-label="常用">{BAR.map(item => <Link key={item.href} href={item.href} aria-current={isHere(pathname, item) ? "page" : undefined}>{item.label}</Link>)}</nav>
      <a href={inSite("/search")} onPointerEnter={warm} onFocus={warm} onClick={event => { if (event.ctrlKey || event.metaKey) return; event.preventDefault(); search(); }}>搜索</a></header>
    <button type="button" className="menu-open" aria-haspopup="dialog" aria-expanded={open} aria-controls="menu" onClick={show}>全部</button>
    <nav className="bottombar" aria-label="底部">{([["/", "比一比"], ["/methods", "照着做"]] as const).map(([href, label]) => <Link key={href} href={href} aria-current={isHere(pathname, { href, label }) ? "page" : undefined}>{label}</Link>)}<button type="button" onClick={search}>搜索</button><button type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="menu" onClick={show}>全部</button></nav>
    <dialog ref={menu} className="menu" id="menu" aria-label="全部" onClose={() => setOpen(false)}>
      <button type="button" className="menu-close" onClick={close}>收起</button>
      <div className="menu-in">
        <nav className="menu-main" aria-label="主要的去处"><ul>{MAIN.map(item => <li key={item.href}>{link(item)}</li>)}</ul></nav>
        <div className="menu-side">
          <nav aria-label="十三件事"><ul className="menu-things">{scenes.map(scene => <li key={scene.slug}><Link className="block" href={`/picks/${scene.slug}`} prefetch={false} data-scene={scene.slug} style={shapeStyle(scene.slug) as CSSProperties} aria-current={pathname === `/picks/${scene.slug}` ? "page" : undefined} onClick={close}>{scene.title}</Link></li>)}</ul></nav>
          <nav className="menu-more" aria-label="其余的去处">{MORE.map(link)}<button type="button" onClick={theme}>{dark ? "换成浅色" : "换成深色"}</button></nav>
        </div>
      </div>
    </dialog>
    <Going />
    {asked !== null && <Palette start={asked} onClose={() => setAsked(null)} />}
  </>;
}
