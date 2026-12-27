// 跑测试。测试会建很多临时数据库，统一放进一个文件夹，跑完整个删掉。
// 放在项目自己的 .data 里，不占系统盘。
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const parent = resolve('.data');
mkdirSync(parent, { recursive: true });
const temporary = mkdtempSync(join(parent, 'test-'));
const files = process.argv.slice(2);
const child = spawn(process.execPath, ['--experimental-strip-types', '--test', `--test-concurrency=${Math.max(2, Math.min(8, Math.floor(availableParallelism() / 2)))}`, ...(files.length ? files : ['tests/*.test.ts'])], {
  stdio: 'inherit',
  env: { ...process.env, TEMP: temporary, TMP: temporary, TMPDIR: temporary },
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('close', (code, signal) => {
  rmSync(temporary, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  process.exit(signal ? 1 : code ?? 1);
});
