import type { RedpenFinding, RedpenMark } from "@/lib/redpen";
import { segments } from "@/lib/redpen";

type Range = { start: number; end: number };
type Block = { type: "line" | "code"; range: Range } | { type: "table"; rows: Range[][] };
/** 把 AI 的回答排成人能读的样子，同时保留每个字在原文里的位置。 */
function layout(output: string): Block[] {
  const blocks: Block[] = []; let offset = 0, code = false;
  for (const line of output.split("\n")) {
    const start = offset, end = offset + line.length; offset = end + 1;
    if (/^\s*```/.test(line)) { code = !code; continue; }
    if (code) { blocks.push({ type: "code", range: { start, end } }); continue; }
    if ((line.match(/\|/g) ?? []).length >= 2) {
      if (/^[\s|:-]+$/.test(line)) continue;
      const row: Range[] = []; let cursor = start;
      const parts = line.split("|");
      parts.forEach((part, index) => { const lead = part.length - part.trimStart().length; if (!((index === 0 || index === parts.length - 1) && !part.trim())) row.push({ start: cursor + lead, end: cursor + lead + part.trim().length }); cursor += part.length + 1; });
      const last = blocks.at(-1);
      if (last?.type === "table") last.rows.push(row); else blocks.push({ type: "table", rows: [row] });
    } else blocks.push({ type: "line", range: { start, end } });
  }
  return blocks;
}

export function RedpenText({ output, marks, findings, active, onPick }: { output: string; marks: RedpenMark[]; findings: RedpenFinding[]; active?: number | null; onPick?: (finding: number) => void }) {
  const numbers = new Map(findings.map((finding, index) => [finding.id, index + 1]));
  const pieces: { start: number; end: number; mark?: RedpenMark }[] = [];
  for (const part of segments(output, marks)) { const start = pieces.at(-1)?.end ?? 0; pieces.push({ start, end: start + part.text.length, mark: part.mark }); }
  const render = ({ start, end }: Range) => pieces.filter(piece => piece.end > start && piece.start < end).map(piece => {
    const text = output.slice(Math.max(start, piece.start), Math.min(end, piece.end));
    if (!piece.mark) return <span key={piece.start}>{text}</span>;
    const { finding, level } = piece.mark, title = findings.find(item => item.id === finding)?.title;
    return <button key={piece.start} type="button" className={`pen pen-${level}${active === finding ? " is-active" : ""}`} data-finding={finding} aria-label={`${text}。批注 ${numbers.get(finding)}：${title}`} onClick={() => onPick?.(finding)}>{text}<sup aria-hidden="true">{numbers.get(finding)}</sup></button>;
  });
  return <div className="redpen-text">{layout(output).map((block, index) => block.type === "table"
    ? <div className="redpen-table" key={index}><table><thead><tr>{block.rows[0].map((cell, i) => <th scope="col" key={i}>{render(cell)}</th>)}</tr></thead><tbody>{block.rows.slice(1).map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i}>{render(cell)}</td>)}</tr>)}</tbody></table></div>
    : <p key={index} className={block.type === "code" ? "redpen-code" : undefined}>{render(block.range)}</p>)}</div>;
}
