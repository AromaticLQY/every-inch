/** 样例只做最基本的排版：表格、代码块、段落。 */
export function SamplePaper({ text, most }: { text: string; /** 缩略图用：只画前几行。 */ most?: number }) {
  const groups: { table: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n").filter(line => !/^\s*```/.test(line)).slice(0, most)) { const table = (line.match(/\|/g) ?? []).length >= 2, last = groups.at(-1); if (last && last.table === table && table) last.lines.push(line); else groups.push({ table, lines: [line] }); }
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());
  return <div className="redpen-text">{groups.map((group, index) => { if (!group.table) return <p key={index}>{group.lines[0]}</p>; const rows = group.lines.filter(line => !/^[\s|:-]+$/.test(line)).map(cells); return <div className="redpen-table" key={index}><table><thead><tr>{rows[0].map((cell, i) => <th scope="col" key={i}>{cell}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>; })}</div>;
}
