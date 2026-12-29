/**
 * 标题字：把思源黑体（Noto Sans SC，SIL OFL 1.1）的粗体裁成只含本站用字的小字库。
 * 新增标题里出现没收录的字时重新运行：
 *   npm i --no-save subset-font@2
 *   node --experimental-strip-types scripts/build-font.mjs <NotoSansSC-VF.ttf 的路径>
 * 装不了 npm 包时，也可以只导出用字，再用 fontTools 裁：
 *   node --experimental-strip-types scripts/build-font.mjs --chars .data/font-chars.txt
 *   python scripts/build-font.py <NotoSansSC-VF.ttf 的路径> .data/font-chars.txt
 * 没收录的字会自动退回系统字体，不会显示成方块。
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [source, toolRoot = process.cwd()] = process.argv.slice(2);
if (!source) throw new Error('请给出 NotoSansSC-VF.ttf 的路径');
const { CATALOG } = await import(pathToFileURL(join(process.cwd(), 'content/catalog.ts')).href);
const { PRACTICES } = await import(pathToFileURL(join(process.cwd(), 'content/practice.ts')).href);
const files = dir => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? files(path) : path.endsWith('.tsx') && !/admin|operations|revision/.test(path) ? [path] : []; });
let text = files('src').map(path => readFileSync(path, 'utf8')).join('') + readFileSync('content/routes.ts', 'utf8') + ['content/picks.ts', 'content/boards.ts', 'content/ways.ts', 'content/kits.ts', 'content/crew.ts', 'content/plans.ts', 'content/method-log.ts', 'src/lib/steady.ts', 'src/lib/tool-line.ts', 'src/lib/shelf-match.ts', 'content/oss.ts', 'src/lib/history.ts', 'src/lib/tools.ts', 'src/lib/makers.ts', 'src/lib/arena.ts', 'src/lib/arena-tests.ts', 'src/lib/words.ts', 'src/lib/notes.ts', 'src/lib/choose.ts', 'src/lib/metrics.ts', 'src/lib/find-index.ts', 'src/lib/blind.ts', 'src/lib/exports.ts', 'src/lib/oss.ts', 'src/lib/cross-check.ts', 'src/lib/things.ts', 'content/glossary.ts', ...readdirSync('content/picks').map(name => join('content/picks', name))].map(path => readFileSync(path, 'utf8')).join('');
for (const list of [CATALOG.scenarios, CATALOG.tasks, CATALOG.methods, CATALOG.updates, CATALOG.skills]) for (const item of list) text += item.title;
for (const product of CATALOG.products) text += product.name + product.category;
for (const method of CATALOG.methods) text += method.steps.map(step => step.title).join('') + method.stuck.map(item => item.problem).join('');
for (const suite of CATALOG.suites) text += suite.title + suite.cases.map(item => item.title).join('');
for (const practice of PRACTICES) text += practice.trap;
text += readFileSync('src/lib/feeling.ts', 'utf8');
for (let code = 32; code < 127; code++) text += String.fromCharCode(code);
const characters = [...new Set(text)].join('');
// 首页第一眼的大字：标题、十三件事、上榜的产品名、数字。
const { things } = await import(pathToFileURL(join(process.cwd(), 'src/lib/things.ts')).href);
const { SHEETS } = await import(pathToFileURL(join(process.cwd(), 'src/lib/arena.ts')).href);
const heroText = '寸有所长手上是什么事？我要，用哪个 AI？接着做完了，下一件全部收起先' + things().map(item => item.label).join('') + SHEETS.flatMap(sheet => sheet.entries.map(item => item.product)).join('') + Array.from({ length: 95 }, (_, code) => String.fromCharCode(code + 32)).join('');
const sets = { display: characters, hero: [...new Set(heroText)].join('') };
if (source === '--chars') { writeFileSync(toolRoot, JSON.stringify(sets)); console.log(JSON.stringify({ display: characters.length, hero: sets.hero.length, file: toolRoot })); process.exit(0); }
const subsetFont = createRequire(join(toolRoot, 'x.js'))('subset-font');
for (const [name, chars] of Object.entries(sets)) {
  const output = await subsetFont(readFileSync(source), chars, { targetFormat: 'woff2', variationAxes: { wght: 900 } });
  writeFileSync(`src/app/fonts/${name}.woff2`, output);
  console.log(JSON.stringify({ file: name, characters: chars.length, kilobytes: Math.round(output.length / 1024) }));
}
