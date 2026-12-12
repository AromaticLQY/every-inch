import Link from "next/link";
export default function NotFound(){return <div className="container empty-state"><span className="eyebrow">404</span><h1>这条内容暂时找不到</h1><p>它可能已改名，或尚未发布。</p><Link className="button" href="/methods">按任务找方法</Link></div>;}
