import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { CATALOG } from "../content/catalog.ts";
import { askedScript, READERS, REDRAWN } from "../src/lib/early-text.ts";
import { filterMethods } from "../src/lib/method-filter.ts";

const walk = (dir: string): string[] => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? walk(path) : [path.replaceAll("\\", "/")]; });
const files = walk("src"), read = (path: string) => readFileSync(path, "utf8");

test("后台、登录和接口只进带服务器的版本", () => {
  const app = files.filter(path => /^src\/app\/(admin|login|api|compare)\//.test(path) && /(page|route)\./.test(path));
  assert.ok(app.length >= 4); for (const path of app) assert.match(path, /\.server\.tsx?$/, `${path} 会被打进公开的静态版`);
});

test("静态版用得到的数据，两种版本都备了", () => {
  const both = files.filter(path => /route\.(server|static)\.ts$/.test(path)).map(path => path.replace(/route\.(server|static)\.ts$/, ""));
  for (const dir of ["src/app/find.json/", "src/app/things/[file]/", "src/app/feed.xml/", "src/app/sitemap.xml/"]) assert.equal(both.filter(one => one === dir).length, 2, `${dir} 少了一种`);
});

// candidate-picker 是“同题对比”用的，那一页只在带服务器的版本里。
test("手写的站内地址都补了前缀，挂在子目录下才打得开", () => {
  const bare = files.filter(path => /\.tsx$/.test(path) && !/\.server\.tsx$|candidate-picker/.test(path)).flatMap(path => [...read(path).matchAll(/<(a|img|form|source)\b[^>]*?\s(href|src|action)="(\/[^"]*)"/g)].map(match => `${path}: ${match[3]}`));
  assert.deepEqual(bare, [], "用 inSite() 包一下，或者换成 Link");
  const asked = files.filter(path => /^src\/(components|views)\//.test(path)).flatMap(path => [...read(path).matchAll(/\bfetch\((["`]\/[^"`]*)/g)].map(match => `${path}: ${match[1]}`));
  assert.deepEqual(asked.filter(line => !line.includes("/api/")), [], "取数的地址也要过 inSite()");
});

test("筛方法只看给它的那份目录，浏览器里和服务器上结果一样", () => {
  const all = filterMethods(CATALOG, {}), quick = filterMethods(CATALOG, { maxMinutes: 15 });
  assert.ok(all.length > quick.length && quick.length > 0); assert.ok(quick.every(method => all.some(one => one.id === method.id)));
});

test("会看地址的页都先藏着，等摆好再亮；不看地址的不藏", () => {
  const uses = (path: string, seen = new Set<string>()): boolean => {
    if (seen.has(path) || !files.includes(path)) return false; seen.add(path); const text = read(path);
    if (/\buse(Address|Asked)\(/.test(text)) return true;
    return [...text.matchAll(/from "(@\/(?:components|views)\/|\.\/)([\w-]+)"/g)].some(([, from, name]) => { const dir = from === "./" ? path.slice(0, path.lastIndexOf("/") + 1) : `src/${from.slice(2)}`; return [".tsx", ".ts"].some(end => uses(dir + name + end, seen)); });
  };
  const listed = new RegExp(`^(${[...REDRAWN, ...READERS].join("|")})$`);
  for (const path of files.filter(one => /^src\/app\/.*page\.tsx$/.test(one))) { const where = path.replace(/^src\/app\/|\/?page\.tsx$/g, "").replace("[slug]", "deck"); assert.equal(listed.test(where), uses(path), `/${where} ${uses(path) ? "会看地址，要加进名单" : "不看地址，别藏"}`); }
  const run = (pathname: string, search: string, base = "") => { const root = { dataset: {} as Record<string, string> }, added: { href?: string }[] = []; new Function("location", "document", "setTimeout", askedScript(base))({ pathname, search }, { documentElement: root, createElement: () => ({}), head: { append: (one: { href?: string }) => added.push(one) } }, () => {}); return ["asked" in root.dataset, added[0]?.href]; };
  for (const base of ["", "/every-inch"]) {
    assert.deepEqual(run(`${base}/versus`, "?t=kimi,claude", base), [true, `${base}/catalog.json`]);
    for (const [path, search] of [["/", "?do=deck"], ["/picks/deck", "?for=wps"], ["/me/trials", "?method=x"]]) assert.deepEqual(run(base + path, search, base), [true, undefined], base + path);
    assert.deepEqual(run(`${base}/versus`, "", base), [false, undefined]); assert.deepEqual(run(`${base}/about`, "?from=x", base), [false, undefined]);
  }
  assert.deepEqual(run("/every-inch", "?do=deck", "/every-inch"), [true, undefined], "末尾没有斜杠的首页");
});
