"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";

function activeNavigation(pathname:string,href:string){const roots=href==="/methods"?["/methods","/scenarios","/stacks","/skills"]:href==="/evaluations"?["/evaluations","/compare"]:href==="/me/trials"?["/me"]:[href];return roots.some(root=>pathname===root||pathname.startsWith(root+"/"));}
const navigation = [["/methods", "找方法", "照着做"], ["/evaluations", "场景评测", "看证据"], ["/discover", "发现新用法", "看变化"], ["/tools", "工具库", "查资料"], ["/me/trials", "我的试用", "记结果"]] as const;
function subscribeTheme(update:()=>void){window.addEventListener("raspberry:theme",update);window.addEventListener("storage",update);return()=>{window.removeEventListener("raspberry:theme",update);window.removeEventListener("storage",update);};}
function themeSnapshot(){try{return localStorage.getItem("raspberry:theme")==="dark";}catch{return false;}}
function serverTheme(){return false;}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton=useRef<HTMLButtonElement>(null);
  const search=useRef<HTMLDetailsElement>(null);
  const searchTrigger=useRef<HTMLElement>(null);
  const dark=useSyncExternalStore(subscribeTheme,themeSnapshot,serverTheme);
  useEffect(() => {document.documentElement.dataset.theme = dark ? "dark" : "light";},[dark]);
  function theme() { const next = !dark; document.documentElement.dataset.theme = next ? "dark" : "light"; try{localStorage.setItem("raspberry:theme", next ? "dark" : "light");}catch{} window.dispatchEvent(new Event("raspberry:theme")); }
  function escape(event:KeyboardEvent<HTMLElement>){if(event.key!=="Escape")return;if(search.current?.open){event.preventDefault();search.current.open=false;searchTrigger.current?.focus();}else if(open){event.preventDefault();setOpen(false);menuButton.current?.focus();}}
  return <header className="site-header" onKeyDown={escape}><div className="site-header-inner">
    <Link href="/" className="brand" onClick={() => setOpen(false)} aria-label="树莓派，返回首页"><span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span><span>树莓派<small>AI PRACTICE</small></span></Link>
    <nav id="primary-navigation" className={"primary-nav" + (open ? " is-open" : "")} aria-label="主导航">{navigation.map(([href,label,hint]) => <Link key={href} href={href} aria-label={label} title={`${label} · ${hint}`} aria-current={activeNavigation(pathname,href) ? "page" : undefined} onClick={() => setOpen(false)}><span>{label}</span><small>{hint}</small></Link>)}</nav>
    <div className="header-utilities"><details ref={search} className="header-search"><summary ref={searchTrigger} aria-label="全局搜索"><Search size={19} /><span>搜索</span></summary><form action="/search"><label htmlFor="site-search">搜索任务、方法或产品</label><div><input id="site-search" name="q" placeholder="例如：会议行动项" maxLength={200} required /><button className="button" type="submit">搜索</button></div></form></details><button type="button" className="icon-button theme-button" onClick={theme} aria-label={dark ? "切换浅色" : "切换深色"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button ref={menuButton} type="button" className="icon-button mobile-menu" aria-label={open ? "关闭导航" : "打开导航"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button></div>
  </div></header>;
}

export function SiteFooter() { return <footer className="site-footer"><div className="container footer-inner"><div><strong>树莓派</strong><p>方法有出处，选择看证据。</p></div><nav aria-label="页脚"><Link href="/me/saved">我的收藏</Link><Link href="/skills">操作单元</Link><Link href="/admin">内容维护</Link></nav><span>未测的内容，如实标注。</span></div></footer>; }
