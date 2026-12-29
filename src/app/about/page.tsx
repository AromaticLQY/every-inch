import type { Metadata } from "next";
import Link from "next/link";
import { NAME, readSite } from "@/lib/site";
import { previewMode } from "@/server/db";
import { live } from "@/lib/live";

export const metadata: Metadata = { title: "关于本站", description: "这个网站做什么，和它提到的公司有没有关系，会留下你的哪些信息，写错了找谁。" };
const REVISED = "2026 年 12 月 18 日";

export default async function AboutPage() {
  await live();
  const { contact, operator } = readSite(), accounts = !previewMode();
  return <div className="container list-page">
    <header className="page-top"><h1>关于本站</h1><p className="page-lead">说出你要做的事，{NAME}告诉你先试哪个 AI、怎么搭配、怎么做。每个结论都写着证据和日期。</p></header>

    <section className="part" aria-labelledby="name-title"><header><h2 id="name-title">为什么叫这个名字</h2></header><dl className="facts">
      <div><dt>尺有所短，寸有所长</dt><dd>没有一款 AI 样样都好。做 PPT 拿手的，看合同未必。所以这里不排总名次，先问你手上是什么事，再看谁在这件事上拿手。</dd></div>
    </dl></section>

    <section className="part" aria-labelledby="ties-title"><header><h2 id="ties-title">和提到的公司有没有关系</h2></header><dl className="facts">
      <div><dt>广告和推广</dt><dd>页面里没有广告，连到各家官网的链接也不带推广码。谁排在前面，只看测评。</dd></div>
      <div><dt>产品名和商标</dt><dd>都归各自的公司。写在这里，只为说清楚讲的是哪一款。</dd></div>
      {operator && <div><dt>谁在做</dt><dd>{operator}</dd></div>}
    </dl></section>

    <section className="part" aria-labelledby="trust-title"><header><h2 id="trust-title">内容能信到什么程度</h2></header><dl className="facts">
      <div><dt>排名</dt><dd>来自公开的真人盲测，不是我们打的分。<Link href="/method">分数怎么来的</Link></dd></div>
      <div><dt>价格和条款</dt><dd>抄自各家官网，每条写着哪天看的。付钱之前，以官网当天的为准。</dd></div>
      <div><dt>别人的收入</dt><dd>都是本人公开说的，没有人核实过，也不代表你会赚到。</dd></div>
      <div><dt>要紧的事</dt><dd>合同、钱、健康这类事，先问懂行的人。AI 的回答和这里的建议都不能代替他们。</dd></div>
    </dl></section>

    <section className="part" id="privacy" aria-labelledby="privacy-title"><header><h2 id="privacy-title">会留下你的哪些信息</h2><p>{REVISED}起按这份来。改了会换日期。</p></header><dl className="facts">
      {accounts
        ? <div><dt>账号</dt><dd>不登录也能用全部内容。登录以后，我们存你的邮箱、加密过的密码、收藏和试用记录，并用一个 Cookie 记住你登录了。别人看不到这些记录，你可以<Link href="/me/trials">随时导出或删除</Link>。</dd></div>
        : <div><dt>账号</dt><dd>没有账号，不用注册，也不会问你的名字和手机号。</dd></div>}
      <div><dt>收藏和记录</dt><dd>{accounts ? "没登录的时候，" : ""}收藏、试用记录、每件事做到哪一步、感觉卡和深浅色，都只存在你自己的浏览器里，我们看不到。收藏、试用记录和做到哪一步，可以在<Link href="/me/trials">我的记录</Link>里导出、删除，清掉浏览器数据就全没了。</dd></div>
      <div><dt>你贴进来的材料</dt><dd>“跟着做一遍”里贴的材料和回答，只在你打开的这个标签页里处理，不会上传。关掉标签页就没了。</dd></div>
      <div><dt>统计和追踪</dt><dd>没装统计工具，也没有别家的脚本。</dd></div>
      <div><dt>服务器日志</dt><dd>和别的网站一样，放网站的服务器会记下访问时间、IP、浏览器型号和打开的网址，用来排错和挡攻击。搜索的词会出现在网址里，所以别搜人名和电话。</dd></div>
      <div><dt>去了别家网站</dt><dd>点开官网，或者把材料交给哪家 AI，就按那一家的规矩来。<Link href="/tools">工具页</Link>里写着各家会不会拿去训练。</dd></div>
    </dl></section>

    {contact && <section className="part" id="contact" aria-labelledby="contact-title"><header><h2 id="contact-title">写错了，找我们</h2></header><dl className="facts">
      <div><dt>联系</dt><dd><a href={contact.href}>{contact.label}</a></dd></div>
      <div><dt>说清楚哪里错了</dt><dd>带上页面的网址和正确的出处，我们改起来最快。要求删掉和你有关的内容，也写到这里。</dd></div>
    </dl></section>}
  </div>;
}
