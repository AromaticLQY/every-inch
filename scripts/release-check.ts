/** 上线前过一遍：npm run release:check。只看设置和日期，不联网，不改东西。有一项“挡住”就以非零退出。 */
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ARENA } from '../content/arena.data.ts';
import { CATALOG } from '../content/catalog.ts';
import { ageInDays, STALE_DAYS } from '../src/lib/arena.ts';
import { readSite } from '../src/lib/site.ts';

export type Level = 'ok' | 'warn' | 'stop';
export interface Line { level: Level; text: string }
type Env = Record<string, string | undefined>;
export interface Facts { now: Date; fetchedAt: string; prices: { name: string; checkedAt: string | null }[]; tracked: string[]; changed: number }

export function review(env: Env, facts: Facts): Line[] {
  const site = readSite(env), lines: Line[] = [], add = (level: Level, text: string) => lines.push({ level, text });
  const open = site.url?.startsWith('https://');
  if (open) add('ok', `网址：${site.url}`); else add('stop', 'SITE_URL 没填，或者不是 https。分享卡片、规范链接和站点地图都要靠它。');
  if (/\.vercel\.app$/.test(site.url ?? '')) add('warn', '用的是 vercel.app 自带的地址，在内地常常打不开。给内地的人看，要绑自己的域名。');
  if (site.contact) add('ok', `联系方式会公开显示：${site.contact.label}`); else add('stop', env.SITE_CONTACT ? 'SITE_CONTACT 认不出来。填邮箱，或者 https 开头的链接。' : 'SITE_CONTACT 没填。别人发现写错了，或者想删掉和自己有关的内容，得找得到你。');
  if (!site.operator) add('warn', 'SITE_OPERATOR 没填，“关于本站”里就不写是谁在做。');
  if (site.icp) add('ok', `备案号：${site.icp}`); else add('warn', 'SITE_ICP 没填。服务器放在中国内地，要先备案才能开；放在境外可以不填。');

  const readonly = env.EVERY_INCH_READONLY_DEMO === '1' || Boolean(env.VERCEL);
  if (readonly) add('ok', '只读公开站：不开账号，没有后台，访客的记录存在自己的浏览器里。'); else add('warn', '现在的设置会开放登录和后台。只想公开给人看，就设 EVERY_INCH_READONLY_DEMO=1。');
  if (env.EVERY_INCH_AI_ENABLE_LIVE === '1') add('warn', '开着会花钱的 AI 草稿功能。公开站用不上，建议关掉。');

  const age = ageInDays(facts.fetchedAt, facts.now);
  if (age > STALE_DAYS) add('stop', `榜单是 ${age} 天前取的，首页会自己挂出“数据旧了”。先跑 npm run data:arena。`); else if (age > 10) add('warn', `榜单是 ${age} 天前取的，上线前最好再跑一次 npm run data:arena。`); else add('ok', `榜单是 ${age} 天前取的。`);
  const old = facts.prices.filter(item => !item.checkedAt || ageInDays(item.checkedAt, facts.now) > 45);
  if (old.length) add('warn', `${old.length} 款的价格和条款超过 45 天没核：${old.slice(0, 8).map(item => item.name).join('、')}${old.length > 8 ? '……' : ''}`); else add('ok', `${facts.prices.length} 款的价格和条款都在 45 天内核过。`);

  const secret = facts.tracked.filter(path => /(^|\/)\.env(?!\.example$)|^\.data\/|\.sqlite|\.(key|pem)$/.test(path));
  if (secret.length) add('stop', `这些文件不该进仓库：${secret.join('、')}`); else add('ok', '仓库里没有密钥文件和数据库。');
  if (facts.changed) add('warn', `还有 ${facts.changed} 处改动没提交。`);
  return lines;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
  const lines = review(process.env, { now: new Date(), fetchedAt: ARENA.fetchedAt, prices: CATALOG.products.map(item => ({ name: item.name, checkedAt: item.pricingCheckedAt })), tracked: git('ls-files'), changed: git('status', '--porcelain').length });
  for (const level of ['stop', 'warn', 'ok'] as const) for (const line of lines.filter(item => item.level === level)) console.log(`${{ stop: '挡住', warn: '留意', ok: '  好' }[level]}  ${line.text}`);
  const stops = lines.filter(item => item.level === 'stop').length;
  console.log(stops ? `\n还有 ${stops} 项挡着，先别上线。` : '\n没有挡着的了。');
  process.exitCode = stops ? 1 : 0;
}
