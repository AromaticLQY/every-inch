import Link from "next/link";
import { bestOfEach, place, sheetOf } from "@/lib/arena";
import type { Kit, Role } from "../../content/kits";
import { ToolMark } from "./tool-mark";

/** 动手之前的四句话：适合谁、不适合谁、备什么、做完有什么。 */
export function KitCard({ kit }: { kit: Kit }) {
  return <dl className="kit">{([["适合", kit.fit], ["不适合", kit.skip], ["先备好", kit.ready], ["做完你手上有", kit.result]] as const).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>;
}

const front = (id: string, home: boolean) => { const sheet = sheetOf(id)!; return place(bestOfEach(home ? sheet.entries.filter(item => item.home) : sheet.entries)).filter(row => row.top && (home || !row.home)).slice(0, 3); };
const Names = ({ role, home }: { role: Role; home: boolean }) => <span className="combo-names">{front(role.ability!, home).map(row => <span key={row.org} title={row.model}><ToolMark name={row.product} size={22} />{row.product}</span>)}</span>;
/** 每个角色找谁。名字按当天的盲测算，第一梯队里分不出高下的都列出来。 */
export function Combo({ roles }: { roles: Role[] }) {
  return <div className="sheet-scroll combo"><table className="sheet"><thead><tr><th scope="col">这一步要的本事</th><th scope="col">国内先试</th><th scope="col">能用国外的话</th><th scope="col">依据</th></tr></thead>
    <tbody>{roles.map(role => <tr key={role.job}><th scope="row">{role.job}<small>{role.needs}</small></th>{role.ability ? <><td data-name="国内先试"><Names role={role} home /></td><td data-name="能用国外的话"><Names role={role} home={false} /></td><td data-name="依据"><Link href={`/?test=${role.ability}`}>{sheetOf(role.ability)!.test.label}盲测</Link></td></> : <td colSpan={3} data-name="找谁">{role.who}。</td>}</tr>)}</tbody></table></div>;
}
