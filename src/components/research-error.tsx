"use client";
import Link from "next/link";
export default function ResearchError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container research-page">
      <div className="empty-state" role="alert">
        <h1>这部分暂时没读到</h1>
        <p>你的筛选条件仍在地址里。可以重试，或先回到任务入口继续浏览。</p>
        <div className="research-actions">
          <button type="button" onClick={reset} className="button">
            重新读取
          </button>
          <Link href="/methods" className="button secondary">
            按任务找方法
          </Link>
        </div>
      </div>
    </div>
  );
}
