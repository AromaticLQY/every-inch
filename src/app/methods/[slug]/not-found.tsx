import Link from "next/link";
export default function MethodNotFound(){return <div className="container empty-state"><h1>这个方法或版本暂时不可用</h1><p>没有用新版内容替换原版本。你已保存的试用记录仍保留，可以从记录中导出内容。</p><div className="method-actions"><Link className="button" href="/methods">看所有方法</Link><Link className="button secondary" href="/me/trials">查看我的试用</Link></div></div>;}
