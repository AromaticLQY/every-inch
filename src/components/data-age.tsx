import { ageNote, FETCHED } from "@/lib/arena";

/** 榜单太久没更新时自己说出来。平时什么都不显示。 */
export function DataAge() {
  const note = ageNote(FETCHED, new Date());
  return note ? <p className="notice warning data-age" role="status">{note}</p> : null;
}
