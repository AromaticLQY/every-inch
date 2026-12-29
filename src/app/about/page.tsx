import type { Metadata } from "next";
import Link from "next/link";
import { NAME, readSite } from "@/lib/site";
import { previewMode } from "@/server/db";
import { live } from "@/lib/live";

export const metadata: Metadata = { title: "关于", description: "怎么用，分数是谁打的，收没收钱，会留下你的哪些信息，写错了找谁。" };
const REVISED = "2026 年 12 月 18 日";

export default async function AboutPage() {
  await live();
  const { contact, operator } = readSite(), accounts = !previewMode();
  return <div className="container list-page">
    <header className="page-top"><h1>关于</h1><p className="page-lead">专业榜单看了不少，轮到自己要做 PPT，还是不知道该开哪个。所以做了{NAME}。</p></header>

    <section className="part" aria-labelledby="use-title"><header><h2 id="use-title">怎么用</h2></header><dl className="facts">
      <div><dt>急着用</dt><dd>在<Link href="/">首页</Link>点一下手上的事，比如做 PPT。蓝色那边国内直接能用，橙色那边是国外的。按“复制提示词，打开”，过去粘贴就能开始。</dd></div>
      <div><dt>在两三款里犹豫</dt><dd>去<Link href="/versus">摆一起比</Link>，把它们放到一把尺子上，差多少看得见。</dd></div>
      <div><dt>有硬条件</dt><dd>比如国内能开、免费、能商用，去<Link href="/tools">工具库</Link>勾上，剩下的就是能用的。</dd></div>
      <div><dt>想把一件事做完</dt><dd><Link href="/methods">照着做</Link>里有准备什么、每一步怎么说、做完该长什么样。</dd></div>
    </dl></section>

    <section className="part" aria-labelledby="trust-title"><header><h2 id="trust-title">分数是谁打的</h2></header><dl className="facts">
      <div><dt>排名</dt><dd>大多来自 Arena 的盲测：真人看两份不写名字的答案，挑更好的那份。我自己还没实测过任何一款，页面上也没有我打的分。<Link href="/method">分数怎么来的</Link></dd></div>
      <div><dt>单篇测评</dt><dd>别人写的，标着谁写的、哪天写的。只有一个人说好，就写只有一个人说好。</dd></div>
      <div><dt>价格和条款</dt><dd>抄自各家官网，写着哪天看的。付钱之前再看一眼官网。</dd></div>
      <div><dt>别人的收入</dt><dd>都是本人公开说的，没有人核实过。别照着这个数做打算。</dd></div>
      <div><dt>合同、钱、健康</dt><dd>先问懂行的人。AI 会说错，这里也会。</dd></div>
    </dl></section>

    <section className="part" aria-labelledby="ties-title"><header><h2 id="ties-title">收没收钱</h2></header><dl className="facts">
      <div><dt>广告和推广</dt><dd>都没有。点去各家官网的链接也不带推广码。</dd></div>
      <div><dt>和这些公司的关系</dt><dd>没有关系。产品名和商标归它们各自所有。</dd></div>
      <div><dt>为什么叫{NAME}</dt><dd>老话说“尺有所短，寸有所长”。做 PPT 拿手的那款，看合同未必行，所以这里不排总名次。</dd></div>
      {operator && <div><dt>谁在做</dt><dd>{operator === "AromaticLQY" ? <a href="https://github.com/AromaticLQY" target="_blank" rel="noopener noreferrer">{operator}</a> : operator}</dd></div>}
    </dl></section>

    <section className="part" id="privacy" aria-labelledby="privacy-title"><header><h2 id="privacy-title">会留下你的哪些信息</h2><p>{REVISED}起按这份来。改了会换日期。</p></header><dl className="facts">
      {accounts
        ? <div><dt>账号</dt><dd>不登录也能用全部内容。登录以后，会存你的邮箱、加密过的密码、收藏和试用记录，并用一个 Cookie 记住你登录了。别人看不到这些记录，你可以<Link href="/me/trials">随时导出或删除</Link>。</dd></div>
        : <div><dt>账号</dt><dd>没有账号，不用注册，也不会问你的名字和手机号。</dd></div>}
      <div><dt>收藏和记录</dt><dd>{accounts ? "没登录的时候，" : ""}收藏、试用记录、每件事做到哪一步、感觉卡和深浅色，都只存在你自己的浏览器里，我看不到。收藏、试用记录和做到哪一步，可以在<Link href="/me/trials">我的记录</Link>里导出、删除，清掉浏览器数据就全没了。</dd></div>
      <div><dt>你贴进来的材料</dt><dd>“跟着做一遍”里贴的材料和回答，只在你打开的这个标签页里处理，不会上传。关掉标签页就没了。</dd></div>
      <div><dt>统计和追踪</dt><dd>没装统计工具，也没有别家的脚本。</dd></div>
      <div><dt>服务器日志</dt><dd>和别的网站一样，放网站的服务器会记下访问时间、IP、浏览器型号和打开的网址，用来排错和挡攻击。搜索的词会出现在网址里，所以别搜人名和电话。</dd></div>
      <div><dt>去了别家网站</dt><dd>点开官网，或者把材料交给哪家 AI，就按那一家的规矩来。<Link href="/tools">工具页</Link>里写着各家会不会拿去训练。</dd></div>
    </dl></section>

    {contact && <section className="part" id="contact" aria-labelledby="contact-title"><header><h2 id="contact-title">写错了，告诉我</h2></header><dl className="facts">
      <div><dt>联系</dt><dd><a href={contact.href}>{contact.label}</a></dd></div>
      <div><dt>说清楚哪里错了</dt><dd>带上那一页的网址和正确的出处，改起来最快。想删掉和你有关的内容，也写到这里。</dd></div>
    </dl></section>}
  </div>;
}
