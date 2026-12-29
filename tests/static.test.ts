import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { CATALOG } from "../content/catalog.ts";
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
