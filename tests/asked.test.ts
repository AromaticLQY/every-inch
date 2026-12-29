import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { askIn, askOf } from "../src/lib/ask.ts";
import { boardFor, opening } from "../src/lib/boards.ts";
import { MOST_TASKS, PRESETS, readNeeds } from "../src/lib/choose.ts";
import { crews } from "../src/lib/crew-data.ts";
import { readCrew } from "../src/lib/crew.ts";
import { readPc } from "../src/lib/local-fit.ts";
import { MOST_PINS, readLook } from "../src/lib/look.ts";
import { ALL } from "../src/lib/models.ts";
import { readOssQuery } from "../src/lib/oss-match.ts";
import { readPrompts } from "../src/lib/prompt-search.ts";
import { toScene } from "../src/lib/scenes.ts";
import { readWish } from "../src/lib/tool-line.ts";
import { CATALOG } from "../content/catalog.ts";
import { PICKS } from "../content/picks.ts";

const from = (text: string) => askIn(new URLSearchParams(text)), JOBS = crews(CATALOG.products), THINGS = JOBS.map(({ slug }) => ({ slug }));

test("服务器给的对象和浏览器里的地址，读出来是一回事", () => {
  for (const [raw, text] of [[{ need: ["home", "free"], for: "deck" }, "need=home&need=free&for=deck"], [{ q: "a" }, "q=a"], [{}, ""]] as [Record<string, string | string[]>, string][])
    for (const key of ["need", "for", "q", "constructor", "__proto__", "toString"]) assert.deepEqual(askOf(raw)(key), from(text)(key), `${text} 里的 ${key}`);
});

test("地址里写错的条件一律当没写", () => {
  const junk = from("for=nope&star=x&way=__proto__&cap=9&home=yes&x=bad&y=toString&sort=&test=video&org=constructor&pin=a,b&do=nope&from=mars&need=x&use=toString&level=toString&card=9&pc=constructor&gb=NaN");
  assert.deepEqual(readNeeds(junk), readNeeds(from(""))); assert.deepEqual(readNeeds(junk).tasks, PRESETS[0].tasks);
  assert.deepEqual(readLook(junk, ALL), readLook(from(""), ALL));
  assert.deepEqual(readCrew(junk, JOBS), readCrew(from(""), JOBS));
  assert.deepEqual(readWish(junk, THINGS), { needs: [], thing: null, q: "" });
  assert.equal(readPrompts(junk).use, null); assert.equal(readPc(junk).pc, null);
  assert.equal(readOssQuery(junk).level, undefined);
});

test("条件写对了，一个不丢", () => {
  const needs = readNeeds(from("for=webdev,coding,webdev,video,image&star=coding&way=api&home=1&cap=0.3")); assert.equal(needs.tasks.length, MOST_TASKS); assert.equal(needs.star, "coding"); assert.equal(needs.way, "api"); assert.equal(needs.cap, .3); assert.ok(needs.home && !needs.free);
  const pins = ALL.slice(0, MOST_PINS + 2).map(item => item.slug), look = readLook(from(`x=eci&y=eci&up=1&test=webdev&pin=${[pins[0], ...pins].join(",")}`), ALL);
  assert.notEqual(look.x, look.y); assert.equal(look.down, false); assert.equal(look.test, "webdev"); assert.deepEqual(look.pins, pins.slice(0, MOST_PINS));
  assert.deepEqual(readWish(from(`need=sell&need=home&for=${THINGS[1].slug}&find=%20ppt%20`), THINGS), { needs: ["home", "sell"], thing: THINGS[1].slug, q: "ppt" });
  assert.deepEqual(readWish(from("need=home,sell"), THINGS).needs, ["home", "sell"]);
  const crew = readCrew(from(`do=${JOBS[2].slug}&from=away&swap=Claude`), JOBS); assert.equal(crew.slug, JOBS[2].slug); assert.equal(crew.side, "away"); assert.equal(crew.choice.swap, "Claude");
});

test("场景页：点过的情况和测评，写进地址再读回来一个不差", () => {
  for (const pick of PICKS) {
    const scene = toScene(pick, CATALOG.products), plain = opening(scene, from("")); assert.equal(plain.condition, scene.first);
    assert.deepEqual(opening(scene, from("for=constructor&by=toString")), plain);
    for (const { id } of scene.conditions) assert.deepEqual(opening(scene, from(`for=${id}`)), { condition: id, board: boardFor(scene.boards, id)?.id ?? null });
    for (const board of scene.boards) { const got = opening(scene, from(`by=${board.id}`)); assert.equal(got.board, board.id); assert.equal(got.condition, board.on[0] ?? null); }
  }
});

// versus-board 只在静态版里自己改：没有服务器可以重拼，换一款就换地址，页面跟着地址走。
test("改地址只有一条路，退回来才不会丢条件", () => {
  const writers = readdirSync("src/components").filter(name => /history\.(replace|push)State/.test(readFileSync(`src/components/${name}`, "utf8"))).sort();
  assert.deepEqual(writers, ["asked.ts", "do-it.tsx", "opening.tsx", "versus-board.tsx"], "别的块要改地址，用 useAsked");
});
