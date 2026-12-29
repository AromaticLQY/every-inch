import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./styles/shell.css";
import "./styles/open.css";
import "./styles/arena.css";
import "./styles/ways.css";
import "./styles/compare.css";
import "./styles/profile.css";
import "./styles/pages.css";
import "./styles/bench.css";
import "./styles/palette.css";
import "./styles/narrow.css";
import { ConnectionStatus } from "@/components/connection-status";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-shell";
import { askedScript, EARLY_SCRIPT } from "@/lib/early-text";
import { NAME, PITCH, readSite, shareCard, TAGLINE } from "@/lib/site";
import { PICK_GROUPS, PICKS } from "../../content/picks";
import { STATIC } from "@/lib/mode";
import { AddressProvider } from "@/components/address";
import { POLICY } from "@/lib/policy";
import { Fragment } from "react";

// 标题字跟着构建走：文件名带指纹，浏览器可以一直存着，换了字库也不会用到旧的。
/** 不抢先下载：两百 KB 的字库会把正文挤到后面，慢手机上要多等一秒。标题先用系统黑体，到了再换。 */
const display = localFont({ src: "./fonts/display.woff2", weight: "400 900", display: "swap", preload: false, variable: "--font-display", adjustFontFallback: false });
/** 首页第一眼那几个大字单独裁一份，十几 KB，抢在前面下载，不会先糙后细地跳一下。 */
const hero = localFont({ src: "./fonts/hero.woff2", weight: "900", display: "swap", preload: true, variable: "--font-hero", adjustFontFallback: false });
const { url } = readSite();
export const metadata: Metadata = {
  title: { default: `${NAME} · ${TAGLINE}`, template: `%s · ${NAME}` }, description: PITCH, applicationName: NAME,
  // 没填网址就不写这几样：写错了域名，比不写还糟。
  ...(url ? { metadataBase: new URL(url), alternates: { canonical: "./", types: { "application/atom+xml": [{ url: "/feed.xml", title: `${NAME} · 最近变化` }] } } } : {}),
  openGraph: shareCard(),
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};
// 在画第一帧之前定好深浅色，深色用户刷新时不会先闪一下白屏。
const THEME = `try{if(localStorage.getItem("every-inch:theme")==="dark")document.documentElement.dataset.theme="dark"}catch{};${EARLY_SCRIPT}${STATIC ? `;${askedScript()}` : ""}`;
/** 静态版没有服务器告诉页面地址里带了什么，要自己盯着。 */
const Shell = STATIC ? AddressProvider : Fragment;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" className={`${hero.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME }} />{/* 手机浏览器最上面那一条的底色，每页由 SiteNav 按页头改。放在这里而不用 viewport，是因为那边每换一页都会重写一遍。 */}{STATIC && <meta httpEquiv="Content-Security-Policy" content={POLICY} />}<meta name="theme-color" content="#ffffff" suppressHydrationWarning /></head><body><Shell>
    <a className="skip-link" href="#main">跳到主要内容</a>
    <SiteNav scenes={PICK_GROUPS.flatMap(group => group.slugs).map(slug => ({ slug, title: PICKS.find(item => item.slug === slug)!.short }))} />
    <div className="page"><ConnectionStatus /><main id="main">{children}</main><SiteFooter /></div>
  </Shell></body></html>;
}
