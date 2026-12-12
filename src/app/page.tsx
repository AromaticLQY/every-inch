import Link from "next/link";
import { BookOpen, ClipboardCheck, FlaskConical, Search } from "lucide-react";
import { getCatalog } from "@/lib/content";
import { EvaluationTeaser, TaskCard, VerificationBadge } from "@/components/ui";
import { MethodCard, OutcomePreview } from "@/components/method-cards";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalog();
  const primaryTasks = catalog.scenarios
    .map((scenario) => catalog.tasks.find((task) => task.scenarioId === scenario.id))
    .filter((task): task is typeof catalog.tasks[number] => Boolean(task));
  const example = catalog.methods.find((method) => method.taskId === "meeting-actions") ?? catalog.methods[0];
  const featured = catalog.methods.filter((method) => method.id !== example?.id).slice(0, 3);
  const suites = catalog.scenarios
    .map((scenario) => catalog.suites.find((suite) => catalog.tasks.find((task) => task.id === suite.taskId)?.scenarioId === scenario.id))
    .filter((suite): suite is typeof catalog.suites[number] => Boolean(suite)).slice(0, 2);
  const updates = catalog.updates.filter((update) => update.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);

  return <div className="container home-page practice-home">
    <section className="practice-opening" aria-labelledby="home-title">
      <div className="practice-intro">
        <span className="eyebrow">树莓派 · AI 实践指南</span>
        <h1 id="home-title">把手头的事，<br/>做出一个<span>好结果。</span></h1>
        <p>按任务找方法，对照证据选工具。</p>
        <form className="practice-search" action="/search" role="search" aria-label="按任务寻找方法">
          <Search size={20} aria-hidden="true"/>
          <label htmlFor="home-query" className="sr-only">你想用 AI 完成什么</label>
          <input id="home-query" name="q" placeholder="整理会议、商品上架、做学习卡片…" maxLength={200} required/>
          <button type="submit" className="button">找方法</button>
        </form>
        <div className="practice-quick-links" aria-label="试试这些任务">
          <span>试试</span>
          {[["会议纪要", "会议纪要"], ["商品文案", "商品文案"], ["整理表格", "整理表格"]].map(([label, query]) =>
            <Link href={`/search?q=${encodeURIComponent(query)}`} key={label}>{label}</Link>)}
        </div>
        <div className="practice-route" aria-label="使用顺序">
          <Link href="/methods"><BookOpen size={16} aria-hidden="true"/>找一份方法</Link><i aria-hidden="true"/>
          <Link href="/evaluations"><FlaskConical size={16} aria-hidden="true"/>核对适用条件</Link><i aria-hidden="true"/>
          <Link href="/me/trials"><ClipboardCheck size={16} aria-hidden="true"/>留下试用结果</Link>
        </div>
      </div>
      {example && <article className="practice-exhibit">
        <div className="exhibit-top"><span>一份方法，一件交付物</span><span>成果示意</span></div>
        <div className="exhibit-stage"><span className="exhibit-tab" aria-hidden="true">MEETING NOTES</span><OutcomePreview method={example}/></div>
        <div className="exhibit-caption"><div><VerificationBadge value={example.verification} testedAt={example.testedAt}/><h2>{example.title}</h2></div><Link href={`/methods/${example.slug}`} className="button">看看怎么做</Link></div>
      </article>}
    </section>

    <section className="practice-tasks" aria-labelledby="task-title">
      <div className="section-head"><h2 id="task-title">今天，先做哪件事？</h2><Link className="text-link" href="/methods">浏览全部任务</Link></div>
      <div className="grid-4">{primaryTasks.map((task, index) => <TaskCard key={task.id} task={task} index={index}/>)}</div>
    </section>

    <section className="practice-methods section-block" aria-labelledby="methods-title">
      <div className="section-head"><div><span className="eyebrow">准备好材料，就能开始</span><h2 id="methods-title">从一份小样做起</h2></div><Link className="text-link" href="/methods">所有方法</Link></div>
      <div className="grid-3">{featured.map((method) => <MethodCard method={method} catalog={catalog} key={method.id}/>)}</div>
    </section>

    <section className="practice-evaluations section-block" aria-labelledby="evaluations-title">
      <div className="section-head"><div><span className="eyebrow">场景评测</span><h2 id="evaluations-title">同一件事，放在一起看</h2></div><Link className="text-link" href="/evaluations">查看全部评测</Link></div>
      <div className="grid-2">{suites.map((suite) => <EvaluationTeaser suite={suite} key={suite.id}/>)}</div>
      <div className="practice-evidence-note"><FlaskConical size={18} aria-hidden="true"/><p>协议、条件和证据一起看。没有真实运行的对象标为待测，不给分数和名次。</p></div>
    </section>

    {updates.length > 0 && <section className="practice-discover section-block" aria-labelledby="updates-title">
      <div className="section-head"><div><span className="eyebrow">发现新用法</span><h2 id="updates-title">新能力，能用在哪件事上</h2></div><Link className="text-link" href="/discover">全部新用法</Link></div>
      <div className="practice-updates">{updates.map((update) => <Link href={`/discover/${update.slug}`} key={update.id}><span className="update-category">能力与用法</span><h3>{update.title}</h3><time dateTime={update.publishedAt}>{update.publishedAt.slice(0,10)}</time></Link>)}</div>
    </section>}
  </div>;
}
