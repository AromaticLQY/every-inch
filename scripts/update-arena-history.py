"""把每项盲测过去一年的往期取回来，每月一期，写成 content/arena.history.ts。

用法：npm run data:arena（先更新当期，再跑这个）
来源：LMArena 官方数据集的 full 分表，CC BY 4.0。往期不会再变，取过的不重取。
每期每家公司只留分最高的一款。只读公开接口，不需要密钥。
"""
import calendar, datetime, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from threading import Lock

sys.stdout.reconfigure(encoding='utf-8')
ROWS, DATASET, TARGET, EMPTY, MONTHS, PAGES = 'https://datasets-server.huggingface.co/filter', 'lmarena-ai/leaderboard-dataset', 'content/arena.history.ts', '.data/arena-empty.json', 12, 3


def read(config, where, order, length, offset=0):
    url = f"{ROWS}?{urllib.parse.urlencode({'dataset': DATASET, 'config': config, 'split': 'full', 'where': where, 'orderby': order, 'offset': offset, 'length': length})}"
    for turn in range(9):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'leaderboard-reader/1.0'}), timeout=90))
        except urllib.error.HTTPError as error:  # 503 是索引还在加载，429 是太快了，都等一等
            last = error
            if error.code not in (429, 500, 502, 503, 504):
                raise SystemExit(f'取不到 {url}\n{error} {error.read()[:300]}')
        except Exception as error:
            last = error
        time.sleep(min(60, 5 * (turn + 1)))
    raise SystemExit(f'取不到 {url}\n{last}')


js = lambda value: json.dumps(value, ensure_ascii=False)


def write(output):
    body = ',\n'.join(f'  {js(id_)}: [\n' + ',\n'.join(f'    {{ "date": {js(item["date"])}, "rows": {js(item["rows"])} }}' for item in items) + '\n  ]' for id_, items in output.items())
    open(TARGET, 'w', encoding='utf-8', newline='\n').write(f'''// 由 npm run data:arena 生成，别手改。
// 每项盲测过去一年、每月最后一期，每家公司只留分最高的一款。当期在 arena.data.ts。
// 来自 LMArena 的公开数据集（CC BY 4.0，https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset），分数四舍五入到一位小数。
export type HistoryRow = [model: string, org: string, score: number, low: number, high: number];
export const HISTORY: Record<string, {{ date: string; rows: HistoryRow[] }}[]> = {{
{body}
}};
''')


makers = re.findall(r'^  "?([a-z0-9-]+)"?: \{ name:', open('src/lib/makers.ts', encoding='utf-8').read(), re.M)
tests = re.findall(r'\{ id: "(\w+)".*?config: "(\w+)", category: "(\w+)"', open('src/lib/arena-tests.ts', encoding='utf-8').read())
now = dict(re.findall(r'\{ id: "(\w+)", date: "(\d{4}-\d\d-\d\d)"', open('content/arena.data.ts', encoding='utf-8').read()))
tests = [item for item in tests if item[0] in now]  # 只给最常用的几项存往期
if len(makers) < 20 or len(tests) < 8 or len(tests) != len(now):
    raise SystemExit('没读出公司、榜单或当期日期，先跑 update-arena.py')
saved = {}
if os.path.exists(TARGET):
    text = open(TARGET, encoding='utf-8').read()
    saved = json.loads(text[text.index('= {') + 2:text.rindex('}') + 1])

empty = set(json.load(open(EMPTY, encoding='utf-8'))) if os.path.exists(EMPTY) else set()  # 过去的月份没有就是没有，不重问
output, lock = {}, Lock()


def fill(test):
    id_, config, category = test
    latest, kept = now[id_], {item['date']: item for item in saved.get(id_, [])}
    year, month, result = int(latest[:4]), int(latest[5:7]), []
    for _ in range(MONTHS):
        month, year = (month - 1, year) if month > 1 else (12, year - 1)
        first, last = f'{year}-{month:02d}-01', f'{year}-{month:02d}-{calendar.monthrange(year, month)[1]}'
        have = next((item for item in kept.values() if first <= item['date'] <= last), None)
        if have:
            result.append(have)
            continue
        if f'{id_} {first[:7]}' in empty:
            continue
        scope, score = f"\"category\"='{category}' AND \"leaderboard_publish_date\">='{first}' AND \"leaderboard_publish_date\"<='{last}'", 'index_score' if config == 'agent_capability' else 'rating'
        found = read(config, scope, '"leaderboard_publish_date" DESC', 1)['rows']
        if not found:
            print(id_, first[:7], '没有')
            empty.add(f'{id_} {first[:7]}')
            continue
        date, best = str(found[0]['row']['leaderboard_publish_date'])[:10], {}
        for page in range(PAGES):
            rows = [item['row'] for item in read(config, f"\"category\"='{category}' AND \"leaderboard_publish_date\"='{date}'", f'"{score}" DESC', 100, page * 100)['rows']]
            for row in rows:
                org = row['organization']
                if org in makers and org not in best:
                    pick = lambda a, b: round(row[a] if row.get(a) is not None else row[b], 1)
                    best[org] = [row['model_name'], org, pick('rating', 'index_score'), pick('rating_lower', 'index_score_ci_lower'), pick('rating_upper', 'index_score_ci_upper')]
            if len(rows) < 100:
                break
            time.sleep(.4)
        if len(best) < 4:
            print(id_, date, f'只认出 {len(best)} 家，跳过')
            empty.add(f'{id_} {first[:7]}')
            continue
        result.append({'date': date, 'rows': list(best.values())})
        print(id_, date, f'{len(best)} 家', flush=True)
        time.sleep(.4)
    with lock:  # 取完一项就存，中途断了下次接着来
        output[id_] = sorted(result, key=lambda item: item['date'])
        write({**saved, **output})
        json.dump(sorted(empty), open(EMPTY, 'w', encoding='utf-8'))


with ThreadPoolExecutor(4) as pool:
    list(pool.map(fill, tests))
output = {test[0]: output[test[0]] for test in tests}
write(output)
print('写好了：', '，'.join(f'{id_} {len(items)} 期' for id_, items in output.items()))
