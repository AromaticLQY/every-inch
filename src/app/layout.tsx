import type { Metadata } from "next";
import "./globals.css";
import "./styles/shell.css";
import "./styles/arena.css";
import "./styles/ways.css";
import "./styles/compare.css";
import "./styles/profile.css";
import "./styles/blind.css";
import "./styles/pages.css";
import "./styles/bench.css";
import "./styles/narrow.css";
import { ConnectionStatus } from "@/components/connection-status";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { PICKS } from "../../content/picks";

export const metadata: Metadata = { title: { default: "树莓派 · 这件事，用哪个 AI", template: "%s · 树莓派" }, description: "说出你要做的事，看几个 AI 谁更合适、怎么搭配、怎么做。每个分数都写着谁测的、哪天测的。" };
// 在画第一帧之前定好深浅色，深色用户刷新时不会先闪一下白屏。
const THEME = `try{if(localStorage.getItem("raspberry:theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" data-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head><body>
    <a className="skip-link" href="#main">跳到主要内容</a>
    <SiteNav scenes={PICKS.map(({ slug, title }) => ({ slug, title }))} />
    <div className="page"><ConnectionStatus /><main id="main">{children}</main><SiteFooter /></div>
  </body></html>;
}
