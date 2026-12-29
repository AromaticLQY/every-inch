"use client";

import { useEffect, useRef, useState } from "react";
import { ANGLES, FEELING_KEY, imagePrompt, inkOn, lines, readFeeling, SAMPLE_FEELING, seriesPrompt, vagueWords, type Feeling } from "@/lib/feeling";
import { earlyTexts } from "@/lib/early-text";
import { useEarly } from "./early";
import { SceneArt } from "./scene-art";
import { PromptSlip } from "./prompt-slip";

const COLORS = ["铺底", "光", "点缀"];
const SETS: { name: string; colors: Feeling["colors"] }[] = [{ name: "深夜", colors: ["#1c2b4a", "#e8b04b", "#d9e2dc"] }, { name: "午后", colors: ["#f3e3d3", "#c8553d", "#3a3335"] }, { name: "雨后", colors: ["#20332b", "#f2c6a0", "#e9efe6"] }, { name: "清早", colors: ["#d8d3e8", "#5a3e85", "#f7f4ea"] }];

export function FeelingCard() {
  const [feeling, setFeeling] = useState<Feeling>(SAMPLE_FEELING), [tab, setTab] = useState<"image" | "series">("image"), loaded = useRef(false);
  useEffect(() => { const saved = readFeeling(); loaded.current = true; if (saved) queueMicrotask(() => setFeeling(saved)); }, []);
  useEffect(() => { if (!loaded.current || feeling === SAMPLE_FEELING) return; try { localStorage.setItem(FEELING_KEY, JSON.stringify(feeling)); } catch { /* 存不下就只留在这一页 */ } }, [feeling]);
  const set = (patch: Partial<Feeling>) => setFeeling(current => ({ ...current, ...patch }));
  const maker = useEarly<HTMLDivElement>(area => {
    const wrote = earlyTexts(area), avoid = area.querySelector<HTMLInputElement>("#feeling-avoid")!.value, patch: Partial<Feeling> = avoid === feeling.avoid ? {} : { avoid };
    for (const key of ["moment", "details", "places"] as const) if (wrote[`feeling-${key}`] !== undefined) patch[key] = wrote[`feeling-${key}`];
    if (Object.keys(patch).length) queueMicrotask(() => set(patch));
  });
  const reset = () => { try { localStorage.removeItem(FEELING_KEY); } catch { /* 没有存储也能重来 */ } setFeeling(SAMPLE_FEELING); };
  const vague = vagueWords(feeling), places = lines(feeling.places).slice(0, 3), style = { color: inkOn(feeling.colors[0]), background: feeling.colors[0] }, prompt = tab === "image" ? imagePrompt(feeling) : seriesPrompt(feeling);
  return <div className="card-maker" id="card" ref={maker}>
    <div className="card-pair"><div className="card-view">
      <figure className="poster" style={style}><SceneArt angle={feeling.angle} place={0} colors={feeling.colors} /><figcaption>{feeling.moment || "写下那一刻"}</figcaption></figure>
      <p>换三个地方，还认得出是你吗？</p>
      <div className="poster-series">{(places.length ? places : ["写一个地点"]).map((place, index) => <figure className="poster" key={`${place}${index}`} style={style}><SceneArt angle={feeling.angle} place={(index + 1) as 1 | 2 | 3} colors={feeling.colors} /><figcaption>{place}</figcaption></figure>)}</div>
      <p className="quiet">这几张是拿你的颜色和视角拼的示意图，只用来看感觉对不对。真正的画面，拿下面的提示词去出。</p>
    </div>
    <div className="card-form">
      <h3>做一张你的感觉卡</h3>
      <label htmlFor="feeling-moment">那一刻，发生了什么</label>
      <textarea id="feeling-moment" rows={2} maxLength={80} value={feeling.moment} onChange={event => set({ moment: event.target.value })} />
      <label htmlFor="feeling-details">看见、听见、摸到什么，一行写一样</label>
      <textarea id="feeling-details" rows={3} maxLength={200} value={feeling.details} onChange={event => set({ details: event.target.value })} />
      {vague.length > 0 && <p className="card-hint" role="status">“{vague.join("、")}”还是形容词。当时你看见了什么，才会这么觉得？</p>}
      <fieldset><legend>三种颜色</legend><div className="card-sets" role="group" aria-label="现成的颜色">{SETS.map(item => <button key={item.name} type="button" aria-pressed={item.colors.join() === feeling.colors.join()} onClick={() => set({ colors: item.colors })}><i aria-hidden="true">{item.colors.map(color => <b key={color} style={{ background: color }} />)}</i>{item.name}</button>)}</div><div className="card-colors">{feeling.colors.map((color, index) => <label key={COLORS[index]}><input type="color" value={color} onChange={event => set({ colors: feeling.colors.map((item, i) => i === index ? event.target.value : item) as Feeling["colors"] })} />{COLORS[index]}</label>)}</div></fieldset>
      <fieldset><legend>固定一个视角</legend><div className="card-choices">{ANGLES.map(item => <button key={item.id} type="button" aria-pressed={feeling.angle === item.id} onClick={() => set({ angle: item.id })}>{item.label}</button>)}</div></fieldset>
      <label htmlFor="feeling-places">每次只换地点，先想三个，一行一个</label>
      <textarea id="feeling-places" rows={3} maxLength={160} value={feeling.places} onChange={event => set({ places: event.target.value })} />
      <label htmlFor="feeling-avoid">绝对不要出现什么</label>
      <input id="feeling-avoid" autoComplete="off" maxLength={60} value={feeling.avoid} onChange={event => set({ avoid: event.target.value })} />
      <fieldset><legend>它给人什么</legend><div className="card-choices"><button type="button" aria-pressed={feeling.gives === "alone"} onClick={() => set({ gives: "alone" })}>一个人待着也舒服</button><button type="button" aria-pressed={feeling.gives === "together"} onClick={() => set({ gives: "together" })}>还有人跟我一样</button></div><p className="quiet">{feeling.gives === "alone" ? "先想能带走的：壁纸、明信片、小画册。" : "先想能一起参加的：来信、共读、散步局。"}</p></fieldset>
      <p className="quiet">填的内容只存在这台设备上。<button type="button" onClick={reset}>换回示例</button></p>
    </div>
    </div>
    <div className="card-prompt"><div className="card-choices" role="group" aria-label="选提示词"><button type="button" aria-pressed={tab === "image"} onClick={() => setTab("image")}>先出一张</button><button type="button" aria-pressed={tab === "series"} onClick={() => setTab("series")}>再出一个系列</button></div><PromptSlip key={prompt} text={prompt} /></div>
  </div>;
}
