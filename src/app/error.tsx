"use client";

import Link from "next/link";
import { useTransition } from "react";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return <div className="container empty-state"><section className="panel">
    <h1>这一页没打开</h1>
    <p>可能是网络，也可能是我们的问题。再试一次。</p>
    <div className="account-actions">
      <button className="button" disabled={pending} onClick={() => startTransition(retry)}>{pending ? "正在试…" : "再试一次"}</button>
      <Link className="button secondary" href="/methods">看所有方法</Link>
    </div>
    <p role="status" aria-live="polite">{pending ? "正在重试。" : ""}</p>
  </section></div>;
}
