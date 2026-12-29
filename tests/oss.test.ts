import { askOf } from "../src/lib/ask.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { OSS, OSS_FIRST, OSS_GROUPS } from "../content/oss.ts";
import { OSS_FACTS } from "../content/oss.data.ts";
import { PICKS } from "../content/picks.ts";
import { ossFor, ossHref, ossMatch, ossRows, readOssQuery, starsText } from "../src/lib/oss.ts";

test("开源工具：每一条都有取回来的数据，分组、场景和推荐都对得上", () => {
  assert.equal(new Set(OSS.map(item => item.id)).size, OSS.length);
  assert.deepEqual(Object.keys(OSS_FACTS).sort(), OSS.map(item => item.repo).sort(), "改了 content/oss.ts 要重跑 npm run data:oss");
  for (const item of OSS) {
    assert.ok(OSS_GROUPS.some(group => group.id === item.group), item.id);
    for (const slug of item.scenes) assert.ok(PICKS.some(pick => pick.slug === slug), `${item.id} 指向没有的场景 ${slug}`);
    assert.equal(OSS_FACTS[item.repo].archived, false, `${item.name} 已经停更，换一个或者拿掉`);
  }
  for (const item of OSS_FIRST) assert.ok(OSS.some(tool => tool.id === item.tool), item.tool);
});
test("开源工具：自己写的许可证和 GitHub 认出来的一致；认不出的要写条件或者读过原文", () => {
  for (const item of OSS) { const seen = OSS_FACTS[item.repo].licence; if (seen && seen !== "NOASSERTION") assert.equal(item.licence, seen, item.name); }
  for (const item of ossRows) { assert.ok(item.rights.length > 6, item.name); if (/自定|条件/.test(item.licence)) assert.ok(item.terms, `${item.name} 的附加条件要写出来`); }
});
test("开源工具：筛选认得地址里的条件，乱写的当没写", () => {
  assert.deepEqual(readOssQuery(askOf({ level: "easy", card: "no", data: "either" })), { level: "easy", card: "no" });
  assert.deepEqual(readOssQuery(askOf({ level: "toString", card: ["no"] })), { card: "no" });
  assert.equal(ossHref({ level: "easy", card: undefined }), "/open-source?level=easy"); assert.equal(ossHref({}), "/open-source");
  assert.ok(OSS.filter(item => ossMatch(item, { level: "easy", card: "no", data: "stay" })).length >= 4);
  assert.ok(ossFor("meeting").some(item => item.id === "buzz")); assert.equal(starsText(162175), "16.2 万"); assert.equal(starsText(9870), "9,870"); assert.equal(starsText(150000), "15 万");
});
test("会装 Docker 的人，也看得到下载就能用的；非连网不可的不算材料不出门", () => {
  const has = (query: Parameters<typeof ossMatch>[1]) => OSS.filter(item => ossMatch(item, query)).map(item => item.level);
  assert.ok(has({ level: "docker" }).includes("easy") && has({ level: "docker" }).includes("docker") && !has({ level: "docker" }).includes("command")); assert.equal(has({ level: "command" }).length, OSS.length);
  assert.ok(OSS.filter(item => ossMatch(item, { data: "stay" })).every(item => item.data !== "out"));
  assert.deepEqual(readOssQuery(askOf({ for: "code" })), { for: "code" }); assert.deepEqual(readOssQuery(askOf({ for: "<b>" })), {});
});
