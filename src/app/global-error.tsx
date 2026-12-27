"use client";

/** 连外壳都没出来时的最后一页。它拿不到全站样式，所以自带一份最小的。 */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <html lang="zh-CN"><head><title>这一页没打开 · AI 树莓派</title><style>{`body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f5f2;color:#1b1b19;font:16px/1.75 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}main{max-width:26em;padding:24px}h1{margin:0 0 8px;font-size:28px}button,a{display:inline-flex;align-items:center;min-height:44px;margin:16px 16px 0 0;font:inherit;font-weight:650}button{padding:0 20px;border:0;border-radius:12px;background:#1b1b19;color:#fff;cursor:pointer}a{color:inherit}@media(prefers-color-scheme:dark){body{background:#171715;color:#f0eee8}button{background:#f0eee8;color:#171715}}`}</style></head>
    <body><main><h1>这一页没打开</h1><p>是我们这边出了问题，你存的记录还在。再试一次，或者先回首页。</p><button type="button" onClick={() => retry()}>再试一次</button>
      {/* 外壳已经坏了，整页重新载入才稳。 */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">回首页</a></main></body></html>;
}
