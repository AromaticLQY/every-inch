import type { Body, Constraint } from "matter-js";
import { outline, SHAPES } from "@/lib/shapes";

export interface Pile { /** 抽掉地板：留下选中的那块，别的全掉下去。 */ release: (keep: string) => void; stop: () => void; }
const STEP = 1000 / 60, WALL = 240;
/**
 * 积木有重量。版面先由样式排好，物理引擎从那个位置接手，所以没有脚本、关了动效，也是一墙能点的积木。
 * 每块还是原来的链接，这里只改它的位置和角度；字始终是正的。
 */
export async function startPile(field: HTMLElement): Promise<Pile> {
  const { Bodies, Body: Move, Composite, Constraint: Rope, Engine, Sleeping, Vertices } = (await import("matter-js")).default;
  const wide = field.clientWidth, tall = field.clientHeight, engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: .0017 } });
  const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .6 }), floor = wall(wide / 2, tall + WALL / 2, wide * 3, WALL);
  Composite.add(engine.world, [floor, wall(-WALL / 2, tall / 2 - 1000, WALL, tall + 3000), wall(wide + WALL / 2, tall / 2 - 1000, WALL, tall + 3000)]);
  const items = [...field.querySelectorAll<HTMLElement>("[data-block]")].map((node, index) => {
    const points = outline(SHAPES[node.dataset.block!], node.offsetWidth), middle = Vertices.centre(points as never), left = node.offsetLeft, top = node.offsetTop;
    const body = Bodies.fromVertices(left + middle.x, top + middle.y, [points as never], { restitution: .24, friction: .55, frictionAir: .008, density: .001 });
    Move.setAngularVelocity(body, (index % 2 ? 1 : -1) * (.012 + index % 5 * .006)); node.style.transformOrigin = `${middle.x}px ${middle.y}px`;
    return { node, body, home: { x: left + middle.x, y: top + middle.y } };
  });
  Composite.add(engine.world, items.map(item => item.body));
  const draw = () => { for (const { node, body, home } of items) { node.style.transform = `translate(${(body.position.x - home.x).toFixed(1)}px,${(body.position.y - home.y).toFixed(1)}px) rotate(${body.angle.toFixed(4)}rad)`; node.style.setProperty("--back", `${(-body.angle).toFixed(4)}rad`); } };
  let frame = 0, last = 0, owed = 0, seen = true, rope: Constraint | null = null, held: { x: number; y: number } | null = null, moved = false;
  const tick = (now: number) => {
    frame = 0; owed = Math.min(owed + (last ? now - last : STEP), STEP * 3); last = now;
    while (owed >= STEP) { Engine.update(engine, STEP); owed -= STEP; }
    draw(); if (seen && (rope || items.some(item => !item.body.isSleeping))) frame = requestAnimationFrame(tick); else last = 0;
  };
  const wake = () => { if (!frame && seen) frame = requestAnimationFrame(tick); };
  const bodyOf = (target: EventTarget | null) => { const node = (target as Element | null)?.closest?.("[data-block]"); return items.find(item => item.node === node)?.body; };
  const point = (event: PointerEvent) => { const box = field.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  // 鼠标划过，它跳一下。
  const hop = (event: PointerEvent) => { const body = bodyOf(event.target); if (!body || rope || event.pointerType !== "mouse" || bodyOf(event.relatedTarget) === body) return; Sleeping.set(body, false); Move.setVelocity(body, { x: body.velocity.x, y: -5.5 }); Move.setAngularVelocity(body, (point(event).x < body.position.x ? 1 : -1) * .035); wake(); };
  // 鼠标能拎起来扔；手指要留给上下滑，所以手机上只点。
  const grab = (event: PointerEvent) => { const body: Body | undefined = bodyOf(event.target); moved = false; if (!body || event.pointerType !== "mouse" || event.button) return; held = point(event); Sleeping.set(body, false); rope = Rope.create({ pointA: { ...held }, bodyB: body, pointB: { x: held.x - body.position.x, y: held.y - body.position.y }, length: 0, stiffness: .16, damping: .12 }); Composite.add(engine.world, rope); wake(); };
  const drag = (event: PointerEvent) => { if (!rope || !held) return; const at = point(event); if (Math.hypot(at.x - held.x, at.y - held.y) > 6) moved = true; rope.pointA = at; };
  const drop = () => { if (rope) Composite.remove(engine.world, rope); rope = null; held = null; };
  const click = (event: MouseEvent) => { if (moved) { event.preventDefault(); event.stopPropagation(); moved = false; } };
  field.addEventListener("pointerover", hop); field.addEventListener("pointerdown", grab); addEventListener("pointermove", drag); addEventListener("pointerup", drop); field.addEventListener("click", click, true);
  const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); }); watch.observe(field);
  wake();
  return {
    release(keep) { drop(); Composite.remove(engine.world, floor); engine.gravity.scale = .005; for (const { node, body } of items) { if (node.dataset.block === keep) Move.setStatic(body, true); else Sleeping.set(body, false); } wake(); },
    stop() { cancelAnimationFrame(frame); seen = false; watch.disconnect(); field.removeEventListener("pointerover", hop); field.removeEventListener("pointerdown", grab); removeEventListener("pointermove", drag); removeEventListener("pointerup", drop); field.removeEventListener("click", click, true); Engine.clear(engine); for (const { node } of items) { node.style.transform = ""; node.style.transformOrigin = ""; node.style.removeProperty("--back"); } },
  };
}
