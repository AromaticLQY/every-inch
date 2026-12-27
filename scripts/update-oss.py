"""更新开源工具的收藏数、最近一版和是否停更，写成 content/oss.data.ts。

用法：npm run data:oss
收哪些项目，看 content/oss.ts 里的 repo。只读 GitHub 公开的搜索接口和发版订阅，不登录，不需要密钥。
公开接口每分钟只让查几次，查得慢一点，碰到上限就等它说的时间。
"""
import concurrent.futures as cf, datetime, json, re, sys, time, urllib.error, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding='utf-8')
HEADERS = {'User-Agent': 'open-source-list-reader/1.0', 'Accept': 'application/vnd.github+json'}
REPOS = re.findall(r'repo: "([^"]+)"', open('content/oss.ts', encoding='utf-8').read())


def get(url):
    for turn in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=40) as reply:
                return reply.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as error:
            if error.code not in (403, 429) or turn == 3: raise
            until = int(error.headers.get('X-RateLimit-Reset') or 0) - time.time()
            time.sleep(min(75, max(int(error.headers.get('Retry-After') or 0), until, 8) + 1))
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if turn == 3: raise
            time.sleep(2 + turn * 2)


def release(repo):
    """发版订阅里最新一条：版本号和日期。没发过版的返回 None；读不到就停下，不当成没发过。"""
    for entry in re.findall(r'<entry>(.*?)</entry>', get(f'https://github.com/{repo}/releases.atom'), re.S):
        tag = urllib.parse.unquote(re.search(r'/releases/tag/([^"]+)"', entry).group(1)) if '/releases/tag/' in entry else ''
        number = re.search(r'\d+(?:\.\d+)+', tag) or re.fullmatch(r'\d{8}\w*', tag)
        if not number or re.search(r'(?i)nightly|canary|alpha|rc\d*$|^dev|-dev|preview', tag): continue
        return repo, [number.group(0) + (' 测试版' if 'beta' in tag.lower() else ''), re.search(r'<updated>(\d{4}-\d\d-\d\d)', entry).group(1)]
    return repo, None


def main():
    pool = cf.ThreadPoolExecutor(8); releases = pool.map(release, REPOS); found = {}
    for start in range(0, len(REPOS), 6):
        batch = REPOS[start:start + 6]
        for item in json.loads(get('https://api.github.com/search/repositories?per_page=20&q=' + urllib.parse.quote(' '.join(f'repo:{repo}' for repo in batch) + ' fork:true')))['items']: found[item['full_name'].lower()] = item
        time.sleep(2)
    missing = [repo for repo in REPOS if repo.lower() not in found]
    forks = [repo for repo in REPOS if repo.lower() in found and found[repo.lower()]['fork']]
    if forks: raise SystemExit(f'这几个是别人的分叉，原项目可能搬家了，先核对再改 content/oss.ts：{forks}')
    if missing: raise SystemExit(f'查不到这几个，可能改名了，先改 content/oss.ts：{missing}')
    latest = dict(releases); rows = []
    for repo in REPOS:
        item = found[repo.lower()]
        rows.append(f'  {json.dumps(repo)}: {json.dumps({"stars": item["stargazers_count"], "pushed": item["pushed_at"][:10], "release": latest[repo], "licence": (item.get("license") or {}).get("spdx_id"), "archived": item["archived"]}, ensure_ascii=False)},')
        if item['archived']: print('已经停更：', repo)
    open('content/oss.data.ts', 'w', encoding='utf-8', newline='\n').write('// 由 scripts/update-oss.py 生成，不要手改。来自 GitHub 公开接口。\n'
        f'export const OSS_FETCHED = "{datetime.date.today().isoformat()}";\n'
        'export interface OssFact { /** 收藏数。 */ stars: number; /** 最近一次改代码。 */ pushed: string; /** 最近一版：版本号和日期。 */ release: [string, string] | null; /** GitHub 认出来的许可证，认不出写 NOASSERTION。 */ licence: string | null; archived: boolean }\n'
        'export const OSS_FACTS: Record<string, OssFact> = {\n' + '\n'.join(rows) + '\n};\n')
    print(f'{len(rows)} 个项目，写好了')


main()
