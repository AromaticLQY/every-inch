import type { Metadata } from "next";
import "./globals.css";
import { ConnectionStatus } from "@/components/connection-status";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
export const metadata:Metadata={title:{default:"树莓派 · 按任务找到 AI 方法",template:"%s · 树莓派"},description:"按具体任务查看 AI 方法、产品适用条件与评测证据，照着做并保存自己的试用记录。"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN" suppressHydrationWarning><body><a className="skip-link" href="#main">跳到主要内容</a><SiteHeader/><ConnectionStatus/><main id="main">{children}</main><SiteFooter/></body></html>;}
