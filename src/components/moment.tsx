"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FEELING_KEY, inkOn, readFeeling, SAMPLE_FEELING } from "@/lib/feeling";
import { useEarly } from "./early";
import { SceneArt } from "./scene-art";

/** 第二条主线的入口：写下一个瞬间，右边的画马上换成它的标题。内容只存在这台设备上，不进网址。 */
export function Moment() {
  const [text, setText] = useState(""), router = useRouter(), { colors, angle } = SAMPLE_FEELING;
  const field = useEarly<HTMLInputElement>(input => setText(input.value));
  function start(event: FormEvent) {
    event.preventDefault();
    if (text.trim()) try { localStorage.setItem(FEELING_KEY, JSON.stringify({ ...(readFeeling() ?? SAMPLE_FEELING), moment: text.trim() })); } catch { /* 存不下也能去填 */ }
    router.push("/picks/feeling#card");
  }
  return <section className="moment" data-scene="feeling" aria-labelledby="moment-title">
    <div className="moment-copy">
      <h2 id="moment-title">有种感觉，说不清，但想做出来</h2>
      <p>先写下一个具体的瞬间。接着定下颜色和视角，做成一个系列，再去找会为它停下来的人。</p>
      <form onSubmit={start}><label htmlFor="moment">最近哪个瞬间，你一直没跟人说？</label><div><input ref={field} id="moment" value={text} maxLength={40} autoComplete="off" placeholder={SAMPLE_FEELING.moment} onChange={event => setText(event.target.value)} /><button type="submit" className="button">把它做成作品</button></div></form>
    </div>
    <div className="moment-series" aria-hidden="true">{([0, 1, 2] as const).map(place => <figure key={place} style={{ background: colors[0], color: inkOn(colors[0]) }}><SceneArt angle={angle} place={place} colors={colors} /><figcaption>{place === 0 ? text || SAMPLE_FEELING.moment : SAMPLE_FEELING.places.split("\n")[place - 1]}</figcaption></figure>)}</div>
  </section>;
}
