"use client";

import Link from "next/link";
import { useTransition } from "react";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return <div className="container empty-state"><section className="panel">
    <h1>这次没能读取完整内容</h1>
    <p>重新读取当前页面，或回到任务入口继续浏览。</p>
    <div className="account-actions">
      <button className="button" disabled={pending} onClick={() => startTransition(retry)}>{pending ? "正在重新读取…" : "重新读取"}</button>
      <Link className="button secondary" href="/methods">回到找方法</Link>
    </div>
    <p role="status" aria-live="polite">{pending ? "正在重试，请稍候。" : ""}</p>
  </section></div>;
}
