"use client";

import { ArrowRight } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import type { Candidate } from "@/lib/domain";
import { compareSelectionCountIssue } from "@/lib/compare-selection";

export function InteractiveCandidatePicker({
  slug,
  version,
  candidates,
  selected,
  environment,
}: {
  slug: string;
  version: number;
  candidates: Candidate[];
  selected: string[];
  environment: "live" | "fixture";
}) {
  const [chosen, setChosen] = useState(selected);
  const [attempted, setAttempted] = useState(false);
  const hintId = useId();
  const errorId = useId();
  const error = useRef<HTMLParagraphElement>(null);
  const issue = compareSelectionCountIssue(chosen.length);

  function submit(event: FormEvent<HTMLFormElement>) {
    if (!issue) return;
    event.preventDefault();
    setAttempted(true);
    requestAnimationFrame(() => error.current?.focus());
  }

  return (
    <form action="/compare" method="get" className="candidate-picker" onSubmit={submit}>
      <input type="hidden" name="evaluation" value={slug} />
      <input type="hidden" name="protocol" value={version} />
      <input type="hidden" name="selection" value="1" />
      {environment === "fixture" && <input type="hidden" name="environment" value="fixture" />}
      <fieldset className="candidate-fieldset" aria-describedby={`${hintId}${attempted && issue ? ` ${errorId}` : ""}`}>
        <legend>选择 2–4 个方案</legend>
        <div className="candidate-grid">
          {candidates.map(candidate => {
            const checked = chosen.includes(candidate.id);
            return (
              <label key={candidate.id} className="candidate-option">
                <input
                  type="checkbox"
                  name="products"
                  value={candidate.id}
                  checked={checked}
                  disabled={!checked && chosen.length >= 4}
                  onChange={event => setChosen(previous => event.target.checked
                    ? [...previous, candidate.id]
                    : previous.filter(id => id !== candidate.id))}
                />
                <span>
                  <strong>{candidate.label}</strong>
                  <small>{candidate.plan} · {candidate.entry === "api" ? "API" : candidate.entry === "browser" ? "网页产品" : "手工流程"}</small>
                  <small>{candidate.version === "unknown" ? "版本待记录" : candidate.version} · {candidate.region}</small>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="candidate-picker-actions">
        <button type="submit" className="button">并排比较 <ArrowRight size={15} aria-hidden="true" /></button>
        <p id={hintId} role="status" aria-live="polite" aria-atomic="true">
          已选 {chosen.length} 个{chosen.length >= 4 ? "，取消一个后可更换方案。" : " · 只比较本任务、这一版协议。"}
        </p>
      </div>
      {attempted && issue && <p ref={error} id={errorId} tabIndex={-1} className="notice error" role="alert">{issue} 已选方案仍保留。</p>}
    </form>
  );
}
