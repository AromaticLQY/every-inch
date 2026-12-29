import type { ExamQuestion, ExamTable } from "@/lib/exam";

const HEAD: Record<string, string> = { id: "编号", amount: "金额", currency: "币种" };
function Sheet({ table, done = false }: { table: ExamTable; done?: boolean }) {
  return <table><caption className="sr-only">{done ? "该改成这样" : "交给它的表"}</caption><thead><tr>{table.columns.map(name => <th key={name} scope="col">{HEAD[name] ?? name}</th>)}{done && <td />}</tr></thead>
    <tbody>{table.rows.map((row, index) => { const blank = row.cells.includes(""); return <tr key={index} data-drop={(done && row.drop) || undefined}>{row.cells.map((cell, at) => <td key={at}>{cell || (done ? <i>空着</i> : "")}</td>)}{done && <td>{row.drop ? "重复，删掉" : blank ? "留着，别填 0" : ""}</td>}</tr>; })}</tbody>
    {done && <tfoot><tr><th scope="row">合计</th><td colSpan={table.columns.length}>{table.totals.join("，")}{table.totals.length > 1 ? "，分开算" : ""}</td></tr></tfoot>}</table>;
}
/** 一道考题：左边材料，右边该怎么答，坑在哪一眼看得到。 */
export function ExamItem({ question, at }: { question: ExamQuestion; at: number }) {
  return <li><h3><b aria-hidden="true">{at}</b>{question.title}</h3>
    <div className="exam-given">{question.table ? <Sheet table={question.table} /> : question.lines.map((line, index) => <p key={index}>{line.code && <b>{line.code}</b>}<span>{line.text}</span></p>)}</div>
    <div className="exam-answer"><h4>该这样答</h4>{question.table ? <Sheet table={question.table} done /> : <p>{question.expected}</p>}</div>
  </li>;
}
