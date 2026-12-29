import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isStaleRecord } from "../src/lib/presentation.ts";
test("an untested method never acquires a tested date from presentation",()=>{assert.equal(isStaleRecord("unverified",null,0),false);assert.equal(isStaleRecord("tested","invalid",0),false);});
test("maintenance badge preserves explicit stale and crosses the 90-day boundary",()=>{const checked="2026-01-01T00:00:00.000Z";const start=Date.parse(checked);assert.equal(isStaleRecord("tested",checked,start+90*86400000),false);assert.equal(isStaleRecord("tested",checked,start+90*86400000+1),true);assert.equal(isStaleRecord("stale",null,start),true);});
test("按钮里不包播报的标记：包了，读屏会把按钮念成没有名字",()=>{
  const files=(dir:string):string[]=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?files(join(dir,item.name)):item.name.endsWith(".tsx")?[join(dir,item.name)]:[]);
  for(const file of files("src"))for(const [button] of readFileSync(file,"utf8").matchAll(/<button\b[\s\S]*?<\/button>/g))assert.ok(!/role="(status|alert)"|aria-live=/.test(button),`${file}：${button.slice(0,120)}`);
});
test("页头的颜色都有含义：清单页是白的，工具和型号按国内国外上色",()=>{
  const files=(dir:string):string[]=>readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?files(join(dir,item.name)):item.name.endsWith(".tsx")?[join(dir,item.name)]:[]);
  for(const file of files("src"))for(const [top] of readFileSync(file,"utf8").matchAll(/<header className="page-top[^>]*>/g))assert.ok(!/data-tone|data-scene|style=/.test(top)&&(!/data-from/.test(top)||/(tools|models).\[slug\]/.test(file)),`${file}：${top}`);
});
test("仓库首页的说明里，链到的文件都在，教人跑的命令也都有",()=>{
 const text=readFileSync("README.md","utf8"),scripts=JSON.parse(readFileSync("package.json","utf8")).scripts as Record<string,string>;
 const local=[...text.matchAll(/(?:\]\(|src=")([^)"#]+)/g)].map(match=>match[1]).filter(path=>!/^https?:/.test(path));
 assert.ok(local.length>=5);for(const path of local)assert.ok(existsSync(path),`README 里的 ${path} 不在`);
 for(const [,name] of text.matchAll(/npm run ([a-z:]+)/g))assert.ok(scripts[name],`package.json 里没有 ${name}`);
});
