"use client";

import { useState } from "react";
import { chance } from "@/lib/arena";
import { useEarly } from "./early";

/** 分差看着抽象，拖一下就知道意思：一百次里，大约有几次选分高的。 */
export function GapMeter() {
  const [gap, setGap] = useState(60), wins = chance(gap, 0);
  const slider = useEarly<HTMLInputElement>(field => setGap(Number(field.value)));
  return <div className="gap-meter">
    <div><label htmlFor="gap">两款差 <b>{gap}</b> 分</label><input ref={slider} id="gap" type="range" min={0} max={400} step={5} value={gap} onChange={event => setGap(Number(event.target.value))} /><output htmlFor="gap">一百次里，大约 {wins} 次选分高的</output><p className="quiet">{gap < 15 ? "基本是抛硬币。" : gap < 70 ? "有差别，但拿你自己的材料试，很可能感觉不出来。" : gap < 150 ? "多用几次就能感觉到。" : "差得很明显。"}</p></div>
    <div className="gap-dots" aria-hidden="true">{Array.from({ length: 100 }, (_, index) => <i key={index} data-on={index < wins || undefined} />)}</div>
  </div>;
}
