import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { review, type Facts } from '../scripts/release-check.ts';
import { ageNote } from '../src/lib/arena.ts';
import { readSite } from '../src/lib/site.ts';

const now = new Date('2026-12-18T12:00:00+08:00');
const facts: Facts = { now, fetchedAt: '2026-12-18', prices: [{ name: '甲', checkedAt: '2026-12-13' }], tracked: ['.env.example', 'src/app/page.tsx'], changed: 0 };
const ready = { SITE_URL: 'https://example.com', SITE_CONTACT: 'hello@example.com', SITE_OPERATOR: '某某', SITE_ICP: '京ICP备00000000号-1', EVERY_INCH_READONLY_DEMO: '1' };
const stops = (env: Record<string, string>, more: Partial<Facts> = {}) => review(env, { ...facts, ...more }).filter(item => item.level === 'stop').map(item => item.text);

test('网址只认 https，去掉后面的路径；认不出的当没填', () => {
  assert.equal(readSite({ SITE_URL: 'https://example.com/a?b=1' }).url, 'https://example.com');
  assert.equal(readSite({ SITE_URL: 'example.com' }).url, 'https://example.com');
  assert.equal(readSite({ SITE_URL: 'http://example.com' }).url, undefined);
  assert.equal(readSite({ SITE_URL: 'http://localhost:3000' }).url, 'http://localhost:3000');
  assert.equal(readSite({ VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }).url, 'https://x.vercel.app');
  assert.equal(readSite({}).url, undefined);
});
test('联系方式只认邮箱和 https 链接，别的写法不会变成能点的链接', () => {
  assert.deepEqual(readSite({ SITE_CONTACT: 'hello@example.com' }).contact, { href: 'mailto:hello@example.com', label: 'hello@example.com' });
  assert.deepEqual(readSite({ SITE_CONTACT: 'https://example.com/form' }).contact, { href: 'https://example.com/form', label: 'example.com/form' });
  for (const bad of ['', '  ', 'javascript:alert(1)', 'http://example.com', 'a b@example.com', 'x@y', 'a@b.cc?subject=1']) assert.equal(readSite({ SITE_CONTACT: bad }).contact, undefined, bad);
});
test('四项都填好、数据新鲜，就没有挡着的', () => { assert.deepEqual(stops(ready), []); assert.ok(review(ready, facts).every(item => item.level === 'ok')); });
test('缺网址、缺联系方式、数据太旧、密钥进了仓库，都会挡住', () => {
  assert.equal(stops({}).length, 2);
  assert.match(stops({ ...ready, SITE_URL: 'http://localhost:3000' })[0], /SITE_URL/);
  assert.match(stops(ready, { fetchedAt: '2026-11-01' })[0], /数据旧了/);
  for (const path of ['.env.local', '.data/lab/bailian.key', 'x/y.pem', 'a.sqlite']) assert.match(stops(ready, { tracked: [path] })[0], /不该进仓库/, path);
});
test('用平台自带的地址会提醒，不会挡住', () => {
  const url = 'https://every-inch.vercel.app'; assert.deepEqual(stops({ ...ready, SITE_URL: url }), []);
  assert.ok(review({ ...ready, SITE_URL: url }, facts).some(item => item.level === 'warn' && /内地常常打不开/.test(item.text)));
});
test('密钥、数据库和内部测试脚本不在上传名单里', () => {
  const skipped = readFileSync('.vercelignore', 'utf8').split(/\r?\n/);
  for (const line of ['.data/', '.env*', '*.key', '*.sqlite*', 'scripts/lab/', 'evidence/']) assert.ok(skipped.includes(line), line);
});
test('榜单旧了页面自己会说，没旧就不吭声', () => {
  assert.equal(ageNote('2026-12-18', now), null); assert.equal(ageNote('2026-11-18', now), null);
  assert.match(ageNote('2026-11-01', now)!, /11 月 1 日取的，过去 47 天了/);
});
test('隐私说明和代码对得上：没有统计脚本，也不从别家载入东西', () => {
  const layout = readFileSync('src/app/layout.tsx', 'utf8'), config = readFileSync('next.config.ts', 'utf8'), policy = readFileSync('src/lib/policy.ts', 'utf8');
  assert.match(config, /import \{ POLICY \}/); assert.match(layout, /Content-Security-Policy/);
  assert.ok(!/next\/script|googletagmanager|hm\.baidu|analytics|<script[^>]+src=/.test(layout)); assert.match(policy, /connect-src 'self'/); assert.match(policy, /script-src 'self' 'unsafe-inline'[";]/);
  assert.match(readFileSync('src/components/workbench.tsx', 'utf8'), /sessionStorage/);
});
