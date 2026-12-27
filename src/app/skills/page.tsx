import Link from "next/link";
import { getCatalog } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "小工序", description: "一次只解决一个小问题的现成做法：让每句话指回原文，表格导入导出不丢数据。" };
const KINDS = { guide: "操作指南", prompt: "提示词", script: "脚本", integration: "外部集成" };
const USES: Record<string, [string, string]> = { "claim-to-source": ["cited-brief", "在简报里用"], "csv-verified-export": ["csv-clean", "在清表格时用"] };
export default async function SkillsPage() {
  const catalog = await getCatalog();
  return <div className="container list-page">
    <header className="page-top"><h1>反复用得上的小工序</h1><p className="page-lead">一次只解决一个小问题，可以插进任何一篇方法里。</p></header>
    <div>{catalog.skills.map(skill => <section className="part" id={skill.id} key={skill.id}>
      <header><h2>{skill.title}</h2><p>{KINDS[skill.kind]}</p><Link className="go" href={USES[skill.id] ? `/methods/${USES[skill.id][0]}#steps` : "/methods"}>{USES[skill.id]?.[1] ?? "看所有方法"}</Link></header>
      <dl className="facts"><div><dt>给它</dt><dd>{skill.input}</dd></div><div><dt>拿到</dt><dd>{skill.output}</dd></div><div><dt>要有</dt><dd>{skill.dependencies.join("；")}</dd></div><div><dt>当心</dt><dd>{skill.risk}</dd></div><div><dt>坏了怎么办</dt><dd>{skill.recovery}</dd></div></dl>
    </section>)}</div>
  </div>;
}
