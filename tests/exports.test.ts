import assert from "node:assert/strict";
import test from "node:test";
import { csv, FILES, fileOf, savedAs } from "../src/lib/exports.ts";
import { atom, entries } from "../src/lib/feed.ts";

/** 按表格软件的规矩读回来，看每行格数对不对。 */
function parse(text: string): string[][] {
  const rows: string[][] = [[]]; let quoted = false, now = "";
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { now += '"'; i++; } else if (c === '"') quoted = false; else now += c; }
    else if (c === '"') quoted = true; else if (c === ",") { rows.at(-1)!.push(now); now = ""; } else if (c === "\r") { rows.at(-1)!.push(now); now = ""; rows.push([]); i++; } else now += c;
  }
  return rows.slice(0, -1);
}
test("下载：每份表格每行格数一样，行数和页面上写的一致，出处写明许可证", () => {
  assert.equal(csv(["a", "b"], [['说"好"', "一,二"], [null, true]]), '\uFEFFa,b\r\n"说""好""","一,二"\r\n,是\r\n');
  for (const file of FILES) {
    assert.match(file.date, /^2026-\d\d-\d\d$/); assert.ok(file.credit.length > 10); assert.ok(savedAs(file).includes(file.date)); assert.equal(fileOf(file.name), file);
    if (file.name.endsWith(".json")) { assert.equal(JSON.parse(file.make()).models.length, file.rows); continue; }
    const [head, ...rows] = parse(file.make()); assert.equal(rows.length, file.rows, file.name); assert.ok(rows.every(row => row.length === head.length), file.name); assert.ok(rows.every(row => row[0]), file.name);
  }
  assert.equal(fileOf("../.env"), undefined);
});
test("订阅：条目按日期倒着排，记号不重复也不变，特殊字符不会把文件弄坏", () => {
  const news = [{ slug: "x", title: "A < B & \"C\"", summary: "一句话", publishedAt: "2026-12-27T08:00:00Z" }], list = entries(news), text = atom(list, "https://example.com");
  assert.ok(list.length > 12 && list.length <= 40); assert.equal(new Set(list.map(item => item.key)).size, list.length); assert.deepEqual(list.map(item => item.date), list.map(item => item.date).sort().reverse());
  const ids = [...text.matchAll(/<id>([^<]+)<\/id>/g)].map(hit => hit[1]); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.every(id => /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/.test(id)));
  assert.equal(atom(entries(news), "https://example.com"), text); assert.match(text, /A &lt; B &amp; &quot;C&quot;/); assert.doesNotMatch(text, /&(?!amp;|lt;|gt;|quot;)/);
});
