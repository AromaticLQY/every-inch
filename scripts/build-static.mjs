// 静态版：整站打成一堆文件，放在 out 里，随便放哪儿都能开，不用装 Node，也不用数据库。
// 网站不在域名根上时，把前面那一截写在后面：node scripts/build-static.mjs /every-inch
// 内容只取自仓库里的文件，不碰本机的 .data。
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
const base = (process.argv[2] ?? '').replace(/\/+$/, '');
if (base && !/^\/[\w-]+$/.test(base)) { console.error('前面那一截要写成 /every-inch 这样'); process.exit(1); }
rmSync('out', { recursive: true, force: true });
const env = { ...process.env, EVERY_INCH_STATIC: '1', EVERY_INCH_BASE: base, EVERY_INCH_READONLY_DEMO: '1' };
spawn(process.execPath, ['node_modules/next/dist/bin/next', 'build'], { stdio: 'inherit', env }).on('close', code => {
  if (code || !existsSync('out/index.html')) { console.error('没打成'); process.exit(code || 1); }
  // Next 在 Windows 上把预取用的小文件放进了文件夹，浏览器要的是一整个文件名：__next.a/b.txt 改回 __next.a.b.txt。
  if (sep !== '/') {
    const names = readdirSync('out', { recursive: true }).map(String), folders = new Set();
    for (const name of names) { const cut = name.search(/(^|\\)__next\.[^\\]*\\/); if (cut < 0 || !name.endsWith('.txt')) continue; const from = name[cut] === '\\' ? cut + 1 : cut, tail = name.slice(from); folders.add(join('out', name.slice(0, from), tail.split('\\')[0])); renameSync(join('out', name), join('out', name.slice(0, from), tail.replaceAll('\\', '.'))); }
    for (const folder of folders) rmSync(folder, { recursive: true });
  }
  // GitHub 默认会丢掉下划线开头的文件夹，放一个空文件告诉它别动。
  writeFileSync('out/.nojekyll', '');
  console.log(`打好了，在 out 里${base ? `，网址前面要有 ${base}` : ''}`);
});
