"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { Method } from "@/lib/domain";
import type { Practice } from "@/lib/practice";
import { countPlaceholders, fillPrompt, numberLines, redpen, type RedpenRule } from "@/lib/redpen";
import { CopyButton } from "./actions";
import { RedpenText } from "./redpen-text";
import { keepTrial } from "./trial-store";

export type Exam = { id: string; title: string; input: string; expected: string };
type Draft = { values: Record<string, string>; output: string; demo: boolean };
const TABS = ["放材料", "拿提示词", "红笔检查", "收个尾"];
const BASIC: RedpenRule[] = [{ type: "numbers" }, { type: "links" }, { type: "quotes" }];
const VERDICTS = [["good", "拿来就能用"], ["edited", "改改能用"], ["bad", "这次不行"]] as const;

/** 考题常把几段话写在一行里，按编号或句号拆开，红笔才能逐段对。 */
function examLines(input: string, prefix?: string) {
  if (!prefix) return input;
  const split = input.replace(/\s*(?=(?<![A-Za-z0-9])[A-Z]\d{2}(?=[\s:：(（]))/g, "\n").trim();
  return numberLines(split.includes("\n") ? split : split.replace(/[。；]\s*(?=\S)/g, "$&\n"), prefix);
}

export function Workbench({ method, practice, tools, exam }: { method: Method; practice: Practice | null; tools: { name: string; url: string }[]; exam?: Exam | null }) {
  const fields = useMemo(() => practice?.fields ?? [{ id: "material", label: "你的材料", hint: "一段一行，去掉真名和联系方式", rows: 9, sample: "" }], [practice]);
  const rules = practice?.rules ?? BASIC;
  const samples = useMemo(() => Object.fromEntries(fields.map((field, index) => [field.id, !exam ? field.sample : index === fields.length - 1 ? examLines(exam.input, field.prefix) : field.exam ?? "见下面的材料"])), [exam, fields]);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>(samples);
  const [output, setOutput] = useState("");
  const [demo, setDemo] = useState(false);
  const [editing, setEditing] = useState(true);
  const [picked, setPicked] = useState<number | null>(null);
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const [verdict, setVerdict] = useState("");
  const [minutes, setMinutes] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<"cloud" | "local" | null>(null);
  const [problem, setProblem] = useState("");
  const bench = useRef<HTMLDivElement>(null), heading = useRef<HTMLHeadingElement>(null), loaded = useRef(false), receipt = useRef("");
  const storageKey = `raspberry:bench:${method.id}:${method.version}:${exam?.id ?? ""}`;

  // 去 AI 那边再回来，材料和答案还在；只存在这个标签页里，关掉就没了。
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { const draft = JSON.parse(sessionStorage.getItem(storageKey) || "null") as Draft | null; if (draft) { setValues(current => ({ ...current, ...draft.values })); setOutput(draft.output); setDemo(draft.demo); setEditing(!draft.output); } } catch {}
      loaded.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey]);
  useEffect(() => { if (loaded.current) try { sessionStorage.setItem(storageKey, JSON.stringify({ values, output, demo })); } catch {} }, [demo, output, storageKey, values]);

  const isSample = fields.every(field => values[field.id] === samples[field.id]);
  const numbered = useMemo(() => Object.fromEntries(fields.map(field => [field.id, field.prefix ? numberLines(values[field.id] ?? "", field.prefix) : values[field.id] ?? ""])), [fields, values]);
  const prompt = useMemo(() => countPlaceholders(method.prompt) ? fillPrompt(method.prompt, fields.map(field => numbered[field.id])) : `${method.prompt}\n\n材料：\n${numbered[fields[0].id] || "（把材料贴在这里）"}`, [fields, method.prompt, numbered]);
  const slowOutput = useDeferredValue(output);
  const sourceInputs = useMemo(() => demo ? Object.fromEntries(fields.map(field => [field.id, field.sample])) : numbered, [demo, fields, numbered]);
  const report = useMemo(() => redpen(rules, sourceInputs, slowOutput), [rules, slowOutput, sourceInputs]);
  const guide = method.steps.length === TABS.length ? method.steps[step] : null;
  const toFix = report.findings.filter(item => item.level !== "info");
  const feedback = `下面几处请改，其他地方一个字都不要动：\n\n${toFix.map((item, index) => `${index + 1}. ${item.excerpt ? `“${item.excerpt.length > 60 ? item.excerpt.slice(0, 60) + "…" : item.excerpt}”：` : ""}${item.title}。${item.detail}`).join("\n")}\n\n原文没有的，一律写“待确认”，不要猜。改完把全文重新给我。`;

  function go(next: number) {
    setStep(next); setPicked(null);
    if (next > 0) setValues(numbered);
    requestAnimationFrame(() => { const top = bench.current?.getBoundingClientRect().top ?? 0; if (top < 0 || top > 260) bench.current?.scrollIntoView({ block: "start" }); heading.current?.focus({ preventScroll: true }); });
  }
  function pick(finding: number, scroll = false) {
    setPicked(finding);
    if (scroll) bench.current?.querySelector(`[data-finding="${finding}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function startOwn() { setValues(Object.fromEntries(fields.map(field => [field.id, ""]))); setOutput(""); setDemo(false); setEditing(true); }
  function loadDemo() { if (!practice) return; setOutput(practice.flawed); setDemo(true); setEditing(false); setPicked(null); }
  function clearOutput() { setOutput(""); setDemo(false); setEditing(true); setPicked(null); }
  async function save() {
    if (!verdict || saving) return;
    const spent = minutes.trim() ? Number(minutes) : null;
    if (spent !== null && (!Number.isFinite(spent) || spent < 0)) { setProblem("用时请填分钟数，不记得就空着。"); return; }
    setSaving(true); setProblem("");
    receipt.current ||= crypto.randomUUID();
    try {
      const result = [`结论：${VERDICTS.find(([id]) => id === verdict)?.[1]}`, output.trim() && !demo ? `红笔：对不上 ${report.counts.wrong} 处，要再看 ${report.counts.check} 处` : "", note.trim() ? `记一笔：${note.trim()}` : ""].filter(Boolean).join("\n");
      setSaved(await keepTrial(method, { status: verdict === "bad" ? "unsuccessful" : "completed", minutes: spent, result, conditions: exam ? `考题：${exam.title}` : isSample ? "用的是练手材料" : "用的是自己的材料", steps: Object.fromEntries(method.steps.map(item => [item.id, true])) }, receipt.current));
    } catch (error) { setProblem(error instanceof Error ? error.message : "没存上，内容还在，再点一次试试。"); }
    finally { setSaving(false); }
  }

  return <div className="bench" ref={bench}>
    <ol className="bench-tabs" aria-label="四步">{TABS.map((label, index) => <li key={label}><button type="button" onClick={() => go(index)} aria-current={step === index ? "step" : undefined} className={index < step ? "is-done" : undefined}>{label}</button></li>)}</ol>
    <div className="bench-body">
      <div className="bench-main">
        <h3 ref={heading} tabIndex={-1}>{exam && step === 0 ? `考题：${exam.title}` : guide?.title ?? TABS[step]}</h3>

        {step === 0 && <>
          <div className="bench-switch" role="group" aria-label="用哪份材料"><button type="button" aria-pressed={isSample} onClick={() => { setValues(samples); clearOutput(); }}>{exam ? "用这道题" : "先用练手材料"}</button><button type="button" aria-pressed={!isSample} onClick={() => { if (isSample) startOwn(); }}>换成我的</button></div>
          <div className="bench-fields">{fields.map(field => <div className="bench-field" key={field.id}>
            <div className="bench-field-head"><label htmlFor={`bench-${field.id}`}>{field.label}</label>{field.prefix && <button type="button" className="mini" onClick={() => setValues(current => ({ ...current, [field.id]: numberLines(current[field.id] ?? "", field.prefix!) }))}>补上编号</button>}</div>
            <textarea id={`bench-${field.id}`} rows={field.rows} value={values[field.id] ?? ""} placeholder={field.hint} spellCheck={false} maxLength={40000} onChange={event => { const text = event.target.value; setValues(current => ({ ...current, [field.id]: text })); }} />
          </div>)}</div>
          <p className="bench-privacy"><LockKeyhole size={14} aria-hidden="true" />材料只留在这个标签页，不上传。贴给 AI 之前，先把真名和电话换掉。</p>
          <div className="bench-next"><button type="button" className="button" disabled={!values[fields[fields.length - 1].id]?.trim()} onClick={() => go(1)}>拿提示词</button></div>
        </>}

        {step === 1 && <>
          <pre className="bench-prompt" tabIndex={0} aria-label="拼好的提示词">{prompt}</pre>
          <div className="bench-actions"><CopyButton text={prompt} label="复制整段" />{tools.map(tool => <a key={tool.name} className="button secondary" href={tool.url} target="_blank" rel="noopener noreferrer">打开 {tool.name}</a>)}</div>
          <div className="bench-next"><button type="button" className="button ghost" onClick={() => go(0)}>改材料</button><button type="button" className="button" onClick={() => go(2)}>拿到回答了</button></div>
        </>}

        {step === 2 && <>
          {editing || !output.trim() ? <>
            <label className="sr-only" htmlFor="bench-output">AI 的回答</label>
            <textarea id="bench-output" className="bench-answer" rows={11} value={output} placeholder="把 AI 的回答整段贴进来" spellCheck={false} maxLength={60000} onChange={event => { setOutput(event.target.value); setDemo(false); }} />
            <div className="bench-actions"><button type="button" className="button" disabled={!output.trim()} onClick={() => setEditing(false)}>用红笔查一遍</button>{practice && !exam && <button type="button" className="button secondary" onClick={loadDemo}>还没有？拿一份写错的试试</button>}</div>
          </> : <>
            {demo && <p className="bench-demo">演示：这份是我们故意写错的，不是哪个产品的回答。</p>}
            <div className="bench-verdict" role="status"><strong className={report.counts.wrong ? "is-wrong" : report.counts.check ? "is-check" : report.passed.length ? "is-ok" : "is-none"}>{report.counts.wrong ? `${report.counts.wrong} 处对不上` : report.counts.check ? "先看这几处" : report.passed.length ? "没找到对不上的" : "没有能对的东西"}</strong>{report.counts.check > 0 && <span>{report.counts.check} 处要你看一眼</span>}<button type="button" className="mini" onClick={() => setEditing(true)}>改文字</button><button type="button" className="mini" onClick={clearOutput}>换一份</button></div>
            <div className="bench-review">
              <div className="paper"><RedpenText output={slowOutput} marks={report.marks} findings={report.findings} active={picked} onPick={pick} /></div>
              <ol className="bench-findings">{report.findings.map((item, index) => <li key={item.id} className={`finding finding-${item.level}${picked === item.id ? " is-active" : ""}`}><button type="button" onClick={() => pick(item.id, true)}><i aria-hidden="true">{index + 1}</i><span><strong>{item.title}</strong><small>{item.detail}</small></span></button></li>)}{report.passed.length > 0 ? <li className="finding-pass"><strong>对上了</strong>{report.passed.map(item => <span key={item}>{item}</span>)}</li> : !report.findings.length && <li className="finding-none">这份回答里没有编号、数字或人名，红笔帮不上忙，得你自己读一遍。</li>}</ol>
            </div>
            {report.ledger.length > 0 && <div className="bench-ledger"><table><caption>对账单</caption><thead><tr><th scope="col">核对项</th><th scope="col">应该是</th><th scope="col">它给的</th><th scope="col">对不对</th></tr></thead><tbody>{report.ledger.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.before}</td><td>{row.after}</td><td className={row.ok ? "ok" : "bad"}>{row.ok ? "对" : "不对"}</td></tr>)}</tbody></table></div>}
            {toFix.length > 0 && <div className="bench-actions"><CopyButton key={feedback} text={feedback} label="复制修改意见，发回给 AI" /></div>}
            {exam && <details className="bench-key"><summary>看标准答案</summary><pre>{exam.expected}</pre></details>}
            {practice && <fieldset className="bench-human"><legend>机器查不出，得你来看</legend>{(exam ? method.checks : practice.human).map(item => <label key={item}><input type="checkbox" checked={Boolean(ticked[item])} onChange={event => setTicked(current => ({ ...current, [item]: event.target.checked }))} /><span>{item}</span></label>)}</fieldset>}
            <p className="bench-limit">红笔只会找“和材料对不上”的地方。没圈出来，不等于写对了。</p>
          </>}
          <div className="bench-next"><button type="button" className="button ghost" onClick={() => go(1)}>回到提示词</button><button type="button" className="button" disabled={!output.trim()} onClick={() => go(3)}>查完了</button></div>
        </>}

        {step === 3 && (saved ? <div className="bench-saved" role="status"><h4>记下了</h4><p>{saved === "cloud" ? "存在你的账号里。" : "存在这个浏览器里，换电脑就看不到了。"}</p><div className="bench-actions"><Link className="button" href="/me/trials">看我的试用</Link><Link className="button secondary" href="/methods">再做一件</Link></div></div> : <>
          <div className="bench-verdicts" role="radiogroup" aria-label="这次的结果能用吗">{VERDICTS.map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={verdict === id} onClick={() => setVerdict(id)}>{label}</button>)}</div>
          <div className="bench-note"><div><label htmlFor="bench-minutes">用了几分钟</label><input id="bench-minutes" inputMode="numeric" value={minutes} onChange={event => setMinutes(event.target.value)} placeholder="不记得就空着" /></div><div><label htmlFor="bench-note">下次要注意什么</label><textarea id="bench-note" rows={3} maxLength={2000} value={note} onChange={event => setNote(event.target.value)} placeholder="例如：没说负责人时，它还是会编一个" /></div></div>
          {problem && <p className="notice error" role="alert">{problem}</p>}
          <div className="bench-next"><button type="button" className="button ghost" onClick={() => go(2)}>再查一遍</button><button type="button" className="button" disabled={!verdict || saving} onClick={() => void save()}>{saving ? "正在存…" : "记下来"}</button></div>
        </>)}
      </div>
      {guide && <aside className="bench-tip" aria-label="这一步的提示"><p>{guide.action}</p><dl><div><dt>做对了吗</dt><dd>{guide.check}</dd></div><div><dt>卡住了</dt><dd>{guide.recovery}</dd></div></dl></aside>}
    </div>
  </div>;
}
