import Link from "next/link";
import type { Catalog, Method } from "@/lib/domain";
import { countPlaceholders } from "@/lib/redpen";
import { methodDetailPath, safeMethodReturn } from "@/lib/method-paths";
import { PRACTICE_BY_METHOD } from "../../content/practice";
import { FavoriteButton } from "./actions";
import { MethodRows } from "./cards";
import { Workbench, type Exam } from "./workbench";

const CHAT_TOOLS = ["chatgpt", "claude", "kimi", "gemini", "notebooklm"];

export function MethodDetail({ method, catalog, currentVersion, returnTo, exam }: { method: Method; catalog: Catalog; currentVersion?: number; returnTo?: string; exam?: Exam | null }) {
  const task = catalog.tasks.find(item => item.id === method.taskId), scenario = catalog.scenarios.find(item => item.id === task?.scenarioId), suite = catalog.suites.find(item => item.taskId === method.taskId);
  const saved = PRACTICE_BY_METHOD.get(method.id), practice = saved && countPlaceholders(method.prompt) === saved.fields.length ? saved : null;
  const products = method.productIds.flatMap(id => catalog.products.find(item => item.id === id) ?? []);
  const chat = products.filter(item => CHAT_TOOLS.includes(item.id)).slice(0, 2);
  const tools = (chat.length ? chat : catalog.products.filter(item => item.id === "chatgpt")).map(item => ({ name: item.name, url: item.url }));
  const sources = [...new Set([...method.sourceIds, ...method.steps.flatMap(item => item.sourceIds), ...method.claims.flatMap(item => item.sourceIds)])].flatMap(id => catalog.sources.find(item => item.id === id) ?? []);
  const backTo = safeMethodReturn(returnTo);
  const near = (item: Method) => catalog.tasks.find(entry => entry.id === item.taskId)?.scenarioId === scenario?.id ? 0 : 1;
  const next = catalog.methods.filter(item => item.id !== method.id).sort((a, b) => near(a) - near(b)).slice(0, 3);
  return <div className="container method-page">
    <header className="method-top"><div>
      <nav className="crumbs" aria-label="当前位置"><Link href={backTo}>{backTo === "/methods" ? "照着做" : "返回筛选结果"}</Link>{scenario && <Link href={`/scenarios/${scenario.slug}`}>{scenario.title}</Link>}</nav>
      <h1>{method.title}</h1><p className="page-lead">{method.summary}</p>
      <p className="method-facts">大约 {task?.minutes ?? 20} 分钟，{method.budget === "paid" ? "可能要付费" : "免费版能试"}，{method.testedAt ? `${method.testedAt.slice(0, 10)} 实测过` : "还没拿产品实测过"}。</p>
      <div className="method-actions"><a className="button" href="#steps">开始做</a><FavoriteButton id={method.id} version={method.version} label={method.title} /></div>
    </div><figure className="sheet"><SamplePaper text={method.sample.output} /><figcaption>做完大概长这样。{method.sample.label}</figcaption></figure></header>
    {currentVersion !== undefined && currentVersion !== method.version && <p className="notice warning">你在看旧版 v{method.version}，现在是 v{currentVersion}。<Link className="text-link" href={methodDetailPath(method.slug, backTo)}>看新版</Link></p>}
    <section id="steps" className="bench-section" aria-labelledby="steps-title"><header><h2 id="steps-title">{exam ? "拿这道题考考它" : "跟着做一遍"}</h2>{practice && <p>最容易翻车的地方：{practice.trap}</p>}</header><Workbench key={`${method.id}:${method.version}:${exam?.id ?? ""}`} method={method} practice={practice} tools={tools} exam={exam} /></section>

    {method.steps.length !== 4 && <section className="part"><header><h2>每一步怎么做</h2></header><ol className="plain-steps">{method.steps.map(step => <li key={step.id}><h3>{step.title}</h3><p>{step.action}</p><p>做对了吗：{step.check}</p><p>卡住了：{step.recovery}</p></li>)}</ol></section>}

    <section className="part" aria-labelledby="fit-title"><header><h2 id="fit-title">动手之前</h2></header><dl className="facts"><div><dt>适合</dt><dd>{method.fit}</dd></div><div><dt>别用在</dt><dd>{method.notFit}</dd></div><div><dt>先备好</dt><dd>{method.prerequisites.join("；")}</dd></div></dl></section>

    <section className="part" aria-labelledby="good-title"><header><h2 id="good-title">怎样算做好了</h2></header><div className="good"><p>{method.why}</p><ul>{method.checks.map(item => <li key={item}>{item}</li>)}</ul></div></section>

    <section className="part" aria-labelledby="stuck-title"><header><h2 id="stuck-title">别人卡在这</h2></header><dl className="facts is-long">{method.stuck.map(item => <div key={item.problem}><dt>{item.problem}</dt><dd>{item.solution}</dd></div>)}</dl></section>

    {method.alternatives.length > 0 && <section className="part" aria-labelledby="swap-title"><header><h2 id="swap-title">换个工具也行</h2></header><ul className="rows">{method.alternatives.map(item => { const product = catalog.products.find(entry => entry.id === item.productId); return product ? <li key={item.productId}><Link href={`/tools/${product.slug}`}><h3>{product.name}</h3><p>{item.difference}</p></Link></li> : null; })}</ul></section>}

    <section className="part" aria-labelledby="next-title"><header><h2 id="next-title">接着做</h2>{suite && <Link className="go" href={`/evaluations/${suite.slug}`}>拿这件事考考 AI</Link>}</header><MethodRows methods={next} catalog={catalog} /></section>

    <details className="method-more"><summary>出处和没验证的部分</summary><div>{method.claims.map(item => <p key={item.text}>{item.text}{item.note ? ` ${item.note}` : ""}</p>)}<ul>{sources.map(source => <li key={source.id} id={`source-${source.id}`}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a><span>{source.checkedAt ? `${source.checkedAt.slice(0, 10)} 看过` : "还没核对"}</span></li>)}</ul><p><Link className="text-link" href={`/me/trials?method=${encodeURIComponent(method.slug)}&version=${method.version}`}>不用跟做台，直接手写一条记录</Link></p></div></details>
  </div>;
}

/** 样例只做最基本的排版：表格、代码块、段落。 */
export function SamplePaper({ text }: { text: string }) {
  const groups: { table: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) { if (/^\s*```/.test(line)) continue; const table = (line.match(/\|/g) ?? []).length >= 2, last = groups.at(-1); if (last && last.table === table && table) last.lines.push(line); else groups.push({ table, lines: [line] }); }
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());
  return <div className="redpen-text">{groups.map((group, index) => { if (!group.table) return <p key={index}>{group.lines[0]}</p>; const rows = group.lines.filter(line => !/^[\s|:-]+$/.test(line)).map(cells); return <div className="redpen-table" key={index}><table><thead><tr>{rows[0].map((cell, i) => <th scope="col" key={i}>{cell}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>; })}</div>;
}
