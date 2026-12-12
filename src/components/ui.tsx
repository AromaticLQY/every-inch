import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, CircleDashed, FileCheck2, FileText, ShoppingBag, BookOpen, ListChecks } from "lucide-react";
import type { EvaluationSuite, Source, Task, Verification } from "@/lib/domain";
import { isStaleRecord } from "@/lib/presentation";

export function Badge({children, tone="neutral"}:{children:ReactNode;tone?:"good"|"warn"|"danger"|"neutral"}) { return <span className={`badge ${tone}`}>{children}</span>; }
export function VerificationBadge({value,testedAt}:{value:Verification;testedAt?:string|null}) { const stale=isStaleRecord(value,testedAt); return <Badge tone={stale?"warn":value==="tested"?"good":"neutral"}>{stale ? "待复测" : value==="tested" ? "有实测记录" : value==="vendor_claim" ? "厂商自述" : "待实测"}</Badge>; }
export function SourceBadges({ids,sources}:{ids:string[];sources:Source[]}) { const entries=ids.map(id=>sources.find(s=>s.id===id)).filter((s):s is Source=>Boolean(s)); return <span className="source-badges">{entries.map(s=><a key={s.id} className={`source-badge tier-${s.tier}`} href={`#source-${s.id}`} title={s.tier===4?"厂商自述，未独立验证":s.name}>T{s.tier} · {s.tier===0?"官方出处":s.tier===1?"编辑实测":s.tier===2?"外部评测":s.tier===3?"社区教程":"厂商自述"}</a>)}{!entries.length&&<span className="source-badge">未验证</span>}</span>; }
export function PageHeading({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:ReactNode}) { return <div className="page-head"><div>{eyebrow&&<span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{action&&<div className="page-head-action">{action}</div>}</div>; }
export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}) {return <div className="empty-state"><CircleDashed size={28}/><h2>{title}</h2>{description&&<p>{description}</p>}{action}</div>;}
export function TaskCard({task,index=0}:{task:Task;index?:number}) {
 const category = task.scenarioId === "marketing" ? {label:"营销内容",Icon:FileText,tone:0} : task.scenarioId === "ecommerce" ? {label:"电商运营",Icon:ShoppingBag,tone:1} : task.scenarioId === "education" ? {label:"教育学习",Icon:BookOpen,tone:2} : {label:"行政协作",Icon:ListChecks,tone:3};
 const Icon=category.Icon;
 return <Link className={`task-card task-tone-${category.tone} task-card-illustrated`} href={`/methods?task=${encodeURIComponent(task.id)}`}>
  <div className="task-card-heading"><span className="task-icon"><Icon size={20} aria-hidden="true"/></span><span>{category.label}</span></div>
  <h3>{task.title}</h3><p>{task.output}</p>
  <div className={`task-paper-art art-${(category.tone + index)%4}`} aria-hidden="true"><span/><span/><span/><i/><i/></div>
  <span className="task-card-bottom"><span>{task.difficulty==="beginner"?"入门可试":"进阶任务"} · 预计 {task.minutes} 分钟</span><span>找做法</span></span>
 </Link>;
}
export function EvaluationTeaser({suite}:{suite:EvaluationSuite}) {return <Link href={`/evaluations/${suite.slug}`} className="evaluation-teaser"><div className="evaluation-teaser-top"><span><FileCheck2 size={17}/> 固定任务对比</span><Badge>任务协议</Badge></div><h3>{suite.title}</h3><p>{suite.constraints.slice(0,2).join(" · ")}</p><div className="evaluation-candidates">{suite.candidates.slice(0,4).map(c=><span key={c.id}>{c.label}</span>)}</div><div className="evaluation-teaser-bottom"><span>协议 v{suite.version} · {suite.cases.length} 份测试材料</span><span>看条件与证据</span></div></Link>;}
export function CheckList({items}:{items:string[]}) {return <ul className="check-list">{items.map((item,i)=><li key={i}><CheckCircle2 size={16}/><span>{item}</span></li>)}</ul>;}
