// 静态版打好以后逐页对一遍：站内的每个链接、图片、脚本都要真有那个文件，手写的地址不能漏掉前面那一截。
// 用法：node scripts/check-static.mjs [前面那一截] [文件夹]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const base = (process.argv[2] ?? '').replace(/\/+$/, ''), root = process.argv[3] ?? 'out';
const files = readdirSync(root, { recursive: true }).map(name => join(root, String(name))).filter(path => path.endsWith('.html'));
const plain = text => text.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
const target = path => { const full = join(root, decodeURIComponent(path)); return path === '' || path === '/' ? join(root, 'index.html') : [full, `${full}.html`].find(one => existsSync(one) && statSync(one).isFile()); };
const kept = new Map(), read = path => { if (!kept.has(path)) { const html = readFileSync(path, 'utf8').replace(/<script\b(?![^>]*\bsrc=)[^>]*>.*?<\/script>/gs, ''); kept.set(path, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => plain(match[1]))) }); } return kept.get(path); };
const wrong = new Map(), say = (what, page) => wrong.set(what, [...(wrong.get(what) ?? []), page]);
let seen = 0;
for (const path of files) {
  const { html, ids } = read(path), page = relative(root, path).replaceAll('\\', '/');
  for (const [, raw] of html.matchAll(/\s(?:href|src|action)="([^"]*)"/g)) {
    const url = plain(raw); seen++;
    if (!url || url.startsWith('?') || /^(https?|mailto|data|blob):/.test(url)) continue;
    const [where, spot] = url.split('#'), name = where.split('?')[0], anchor = spot && decodeURIComponent(spot);
    if (!where) { if (anchor && !ids.has(anchor)) say(`这一页没有 #${anchor}`, page); continue; }
    if (base && name !== base && !name.startsWith(`${base}/`)) { say(`漏了 ${base}：${url}`, page); continue; }
    const file = target(name.slice(base.length));
    if (!file) say(`没有这个文件：${name}`, page);
    // 带条件的那几页要到浏览器里才拼，锚点这里看不到。
    else if (anchor && file.endsWith('.html') && !where.includes('?') && !read(file).ids.has(anchor)) say(`${name} 里没有 #${anchor}`, page);
  }
}
for (const [what, pages] of wrong) console.error(`${what}（${pages.length} 处，比如 ${pages[0]}）`);
console.log(`${files.length} 页，${seen} 个地址，${wrong.size} 个不对`);
process.exit(wrong.size || files.length < 200 ? 1 : 0);
