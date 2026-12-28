import Link from "next/link";
import { readSite } from "@/lib/site";

/** 备案号按规定放在页面底部的正中间，连到工信部的查询站。没有备案号就整行不出。 */
export function SiteFooter() {
  const { contact, icp } = readSite();
  return <footer className="site-footer"><p className="vow">没人测过的，<br /><em>就说没人测过。</em></p>
    <div><p>排名来自 Arena 公开的真人盲测，考试分来自 Epoch AI 和 Vectara，单篇测评写明谁测的、哪天测的。练习材料都是虚构的。</p>
      <nav aria-label="页脚"><Link href="/evaluations#sources">全部出处</Link><Link href="/method">分数怎么来的</Link><Link href="/about">关于本站</Link><Link href="/about#privacy">隐私</Link>{contact && <a href={contact.href}>写错了告诉我们</a>}</nav></div>
    {icp && <p className="site-icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">{icp}</a></p>}
  </footer>;
}
