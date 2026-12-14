import { useId, type ReactNode } from "react";
import type { Angle, Feeling } from "@/lib/feeling";

/** 每种视角从哪截起，东西才不会贴边。 */
const TOP: Record<Angle, number> = { window: 4, level: 38, top: 10, close: 34 };
/**
 * 感觉卡的小样：只用三种颜色拼出来的画面。铺底、光、点缀各管各的，
 * 换颜色、换视角、换地点都当场重画，不用图片，也不调用 AI。
 */
export function SceneArt({ angle, place, colors }: { angle: Angle; place: 0 | 1 | 2 | 3; colors: Feeling["colors"] }) {
  const id = useId().replace(/[^a-z0-9]/gi, ""), [base, light, dot] = colors;
  const mix = (part: number, other = light) => `color-mix(in srgb, ${base} ${part}%, ${other})`;
  const deep = `color-mix(in srgb, ${base} 72%, #000)`, glow = `url(#${id}g)`, fall = `url(#${id}f)`;
  const art: Record<Angle, [ReactNode, ReactNode, ReactNode, ReactNode]> = {
    window: [
      <g key="0"><rect x="44" y="46" width="212" height="214" fill={glow} /><path d="M146 46h8v214h-8zM44 138h212v8H44z" fill={deep} />
        <rect x="150" y="162" width="92" height="98" fill={mix(84)} /><circle cx="196" cy="214" r="34" fill={deep} /><circle cx="196" cy="214" r="25" fill={mix(46)} /><path d="M176 224c10-12 18 6 40-8a25 25 0 0 1-40 8z" fill={dot} /><rect x="160" y="170" width="30" height="5" fill={dot} />
        <rect x="44" y="240" width="92" height="9" fill={deep} /><path d="M84 218h20l-3 22H87z" fill={dot} /></g>,
      <g key="1"><path d="M30 96q0-26 26-26h188q26 0 26 26v140H30z" fill={glow} /><path d="M146 70h8v166h-8z" fill={deep} /><path d="M30 236h240v26H30z" fill={mix(86)} /><circle cx="90" cy="120" r="13" fill={mix(28, dot)} /><circle cx="214" cy="106" r="8" fill={mix(28, dot)} /><circle cx="232" cy="140" r="17" fill={mix(34, dot)} />
        <path d="M52 262v-62q0-16 16-16h38q16 0 16 16v62zM178 262v-62q0-16 16-16h38q16 0 16 16v62z" fill={deep} /><path d="M86 184v-14h30v14z" fill={dot} /><path d="M150 40v46" stroke={deep} strokeWidth="5" /><circle cx="150" cy="98" r="13" fill="none" stroke={dot} strokeWidth="5" /></g>,
      <g key="2"><rect x="38" y="60" width="224" height="200" fill={glow} /><rect x="38" y="60" width="224" height="22" fill={dot} /><path d="M38 132h130v6H38zM38 180h130v6H38zM38 228h130v6H38z" fill={mix(70)} />
        {[0, 1, 2].flatMap(row => [0, 1, 2, 3, 4].map(column => <rect key={`${row}${column}`} x={46 + column * 24} y={104 + row * 48 + (column + row) % 3 * 5} width="15" height={28 - (column + row) % 3 * 5} fill={(column * 2 + row) % 4 === 1 ? dot : mix(62)} />))}
        <rect x="184" y="82" width="78" height="178" fill={mix(38)} /><rect x="184" y="82" width="6" height="178" fill={deep} /><rect x="200" y="164" width="5" height="26" fill={deep} /></g>,
      <g key="3"><rect x="38" y="48" width="224" height="212" fill={glow} /><path d="M38 108q112 26 224-4" fill="none" stroke={deep} strokeWidth="4" /><path d="M66 114q32 8 62 8l3 92q-34 6-68-2z" fill={dot} /><path d="M142 121q32-1 60-6l5 88q-32 8-62 6z" fill={mix(30, dot)} /><path d="M38 226h224v34H38z" fill={mix(82)} /><path d="M214 182h34v44h-34z" fill={mix(70)} /><path d="M146 48h8v212h-8z" fill={deep} /></g>,
    ],
    level: [
      <g key="0"><rect y="248" width="300" height="152" fill={mix(82)} /><path d="M188 40h70v130h-70z" fill={glow} /><path d="M188 170h70l46 178h-160z" fill={fall} /><path d="M72 168h10v66h58v10h-6l8 72h-10l-7-72H92l-8 72H74z" fill={deep} /><path d="M82 222h54v12H82z" fill={dot} /></g>,
      <g key="1"><rect y="266" width="300" height="134" fill={mix(84)} /><circle cx="196" cy="112" r="104" fill={fall} /><path d="M192 112h8v196h-8z" fill={deep} /><path d="M176 92h40l10 26h-60z" fill={glow} /><ellipse cx="196" cy="310" rx="72" ry="12" fill={mix(54)} /><path d="M56 292h84v8H56zM62 300h6v30h-6zM128 300h6v30h-6zM56 262h84v7H56z" fill={deep} /><path d="M90 276h14v16H90z" fill={dot} /></g>,
      <g key="2"><circle cx="84" cy="96" r="38" fill={glow} /><path d="M0 138q150 26 300-8" fill="none" stroke={deep} strokeWidth="4" /><path d="M58 146q44 8 88 5l5 138q-48 10-96-4z" fill={dot} /><path d="M166 151q40-2 78-9l8 108q-42 10-82 8z" fill={mix(52, dot)} /><path d="M0 312h300v88H0z" fill={deep} /><path d="M0 312h300v5H0z" fill={mix(60)} /></g>,
      <g key="3"><rect y="286" width="300" height="114" fill={mix(84)} /><rect x="34" y="112" width="232" height="174" fill={mix(70)} /><path d="M50 158h118v128H50z" fill={glow} /><path d="M188 158h60v128h-60z" fill={mix(30)} /><path d="M26 112h248l10 34H16z" fill={dot} /><path d="M58 236h102v6H58zM58 198h102v6H58z" fill={mix(60)} /><path d="M50 286h118l30 64H26z" fill={fall} /></g>,
    ],
    top: [
      <g key="0"><circle cx="156" cy="190" r="118" fill={mix(76)} /><path d="M20 20l190 60 40 200-150-40z" fill={fall} /><circle cx="122" cy="168" r="42" fill={dot} /><circle cx="122" cy="168" r="31" fill={deep} /><path d="M98 160a27 27 0 0 1 34-18" fill="none" stroke={light} strokeWidth="4" strokeLinecap="round" /><rect x="186" y="186" width="40" height="66" rx="3" transform="rotate(16 206 219)" fill={glow} /></g>,
      <g key="1">{[0, 1, 2, 3].flatMap(row => [0, 1, 2].map(column => <rect key={`${row}${column}`} x={6 + column * 98} y={6 + row * 98} width="92" height="92" fill={mix((row + column) % 2 ? 84 : 74)} />))}<path d="M110 0h120L180 400H20z" fill={fall} /><rect x="104" y="172" width="36" height="92" rx="18" fill={dot} /><rect x="154" y="154" width="36" height="92" rx="18" fill={dot} /><path d="M112 192h20v22h-20zM162 174h20v22h-20z" fill={deep} /></g>,
      <g key="2"><rect x="30" y="60" width="240" height="250" fill={mix(80)} /><path d="M66 110q44-16 84 4v142q-40-20-84-4z" fill={glow} /><path d="M234 110q-44-16-84 4v142q40-20 84-4z" fill={mix(20)} /><path d="M84 138h46M84 154h46M84 170h34M170 138h46M170 154h46" stroke={mix(58)} strokeWidth="4" /><circle cx="236" cy="286" r="19" fill={dot} /></g>,
      <g key="3">{[0, 1, 2, 3, 4].map(row => <rect key={row} x="0" y={24 + row * 62} width="300" height="32" fill={mix(66)} />)}<path d="M150 0h150v250z" fill={fall} /><circle cx="138" cy="170" r="82" fill={dot} /><path d="M138 170V88M138 170l71-41M138 170l71 41M138 170v82M138 170l-71 41M138 170l-71-41" stroke={deep} strokeWidth="4" /><circle cx="138" cy="170" r="7" fill={deep} /></g>,
    ],
    close: [
      <g key="0"><path d="M0 254h300v146H0z" fill={mix(80)} /><circle cx="214" cy="90" r="92" fill={fall} /><path d="M74 152h136l-14 158q-2 18-20 18h-68q-18 0-20-18z" fill={dot} /><path d="M74 152h136l-3 34H77z" fill={glow} /><path d="M206 190q50-4 44 42t-54 42" fill="none" stroke={dot} strokeWidth="14" /><path d="M118 122q-14-22 4-40t0-40M162 126q-14-22 4-40t0-40" fill="none" stroke={mix(48)} strokeWidth="6" strokeLinecap="round" /></g>,
      <g key="1"><path d="M0 0h300L60 400H0z" fill={fall} /><g transform="rotate(34 150 200)"><circle cx="150" cy="126" r="54" fill="none" stroke={dot} strokeWidth="22" /><rect x="139" y="178" width="22" height="170" fill={dot} /><rect x="161" y="290" width="34" height="18" fill={dot} /><rect x="161" y="322" width="24" height="18" fill={dot} /></g><circle cx="244" cy="70" r="30" fill={glow} /></g>,
      <g key="2"><circle cx="150" cy="176" r="136" fill={fall} /><path d="M146 0h8v86h-8z" fill={deep} /><path d="M126 86h48v34h-48z" fill={deep} /><path d="M122 120h56q44 34 44 78a72 72 0 0 1-144 0q0-44 44-78z" fill={glow} /><path d="M128 196q10-34 22 0t22 0" fill="none" stroke={dot} strokeWidth="5" strokeLinecap="round" /></g>,
      <g key="3"><path d="M0 0h300L90 400H0z" fill={fall} /><g transform="rotate(-14 150 186)"><rect x="46" y="122" width="208" height="122" rx="8" fill={dot} /><circle cx="192" cy="122" r="11" fill={base} /><circle cx="192" cy="244" r="11" fill={base} /><path d="M192 140v88" stroke={deep} strokeWidth="3" strokeDasharray="6 7" /><path d="M68 150h84M68 170h100M68 190h62" stroke={mix(62, dot)} strokeWidth="7" /><path d="M68 212h44v14H68z" fill={deep} /><path d="M214 152h22v62h-22z" fill={glow} /></g></g>,
    ],
  };
  return <svg className="scene-art" viewBox={`0 ${TOP[angle]} 300 300`} aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id={`${id}g`} x1="0" y1="0" x2=".4" y2="1"><stop stopColor={light} /><stop offset="1" stopColor={mix(22)} /></linearGradient>
    <linearGradient id={`${id}f`} x1=".3" y1="0" x2=".5" y2="1"><stop stopColor={light} stopOpacity=".42" /><stop offset="1" stopColor={light} stopOpacity=".03" /></linearGradient>
  </defs><rect width="300" height="400" fill={base} />{art[angle][place]}</svg>;
}
