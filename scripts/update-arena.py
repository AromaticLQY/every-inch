"""把公开榜单和官方报价取回来，写成 content/arena.data.ts（最常用的十一项）和 content/arena-more.data.ts（其余）。
完整的榜另存一份在 .data/boards.json，给 update-models.py 拼型号库用，不进仓库。

用法：npm run data:arena
榜单：LMArena 官方数据集（CC BY 4.0，要署名，也要写明我们改过什么）。
报价：models.dev（MIT），它收的是各家官网的接口价。
只读公开接口，不登录，不需要密钥。取不全就报错退出，不会写一半；取到的页先存在 .data/arena-pages，六小时内重跑接着取。
用 Python 是因为它会自动走系统代理，Node 22 的 fetch 不会。
"""
import datetime, hashlib, json, os, re, shutil, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding='utf-8')
ROWS, DATASET, PRICES = 'https://datasets-server.huggingface.co/filter', 'lmarena-ai/leaderboard-dataset', 'https://models.dev/api.json'
OFFICIAL = {'openai': ['openai'], 'anthropic': ['anthropic'], 'google': ['google'], 'xai': ['xai'], 'meta': ['meta'], 'mistral': ['mistral'], 'perplexity': ['perplexity'], 'moonshot': ['moonshotai'], 'alibaba': ['alibaba', 'alibaba-cn'], 'deepseek': ['deepseek'], 'zai': ['zai'], 'minimax': ['minimax'], 'xiaomi': ['xiaomi'], 'stepfun': ['stepfun'], 'bytedance': ['volcengine'], 'tencent': ['tencent-tokenhub'], 'amazon': ['amazon-bedrock']}


PAGES = '.data/arena-pages'


def read(url):
    page = f'{PAGES}/{hashlib.sha1(url.encode()).hexdigest()}.json'
    if os.path.exists(page) and time.time() - os.path.getmtime(page) < 6 * 3600:
        return json.load(open(page, encoding='utf-8'))
    for turn in range(10):
        try:
            data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'leaderboard-reader/1.0'}), timeout=60))
            os.makedirs(PAGES, exist_ok=True)
            json.dump(data, open(f'{page}.part', 'w', encoding='utf-8'), ensure_ascii=False)
            os.replace(f'{page}.part', page)
            return data
        except Exception as error:  # 公开接口偶尔会忙，隔一会儿再试
            last = error
            time.sleep(min(15, 2 * (turn + 1)))
    raise SystemExit(f'取不到 {url}\n{last}')


def board(config, category):
    score, rows = ('index_score' if config == 'agent_capability' else 'rating'), []
    while True:
        query = urllib.parse.urlencode({'dataset': DATASET, 'config': config, 'split': 'latest', 'where': f"\"category\"='{category}'", 'orderby': f'"{score}" DESC', 'offset': len(rows), 'length': 100})
        page = read(f'{ROWS}?{query}')
        rows += [item['row'] for item in page['rows']]
        if len(rows) >= page['num_rows_total'] or not page['rows']:
            return rows


def key(text):
    """去掉括号里的档位、末尾的日期和 preview，两边的型号名才对得上。字节的模型在榜上叫 Dola Seed。"""
    text = re.sub(r'\([^)]*\)', '', text.lower()).strip()
    return re.sub(r'[^a-z0-9]', '', re.sub(r'[ -]?preview$|[ -]\d{4}$|-20\d{6}$|^dola |^doubao-', '', text))


def swapped(item, id_):
    """接口名没变，后面已经换成新一版：腾讯的 hy4-flash 现在给的是 Hy4.1 Flash。这种的日期和价钱都不是老款的。"""
    real = key((item.get('canonical_model_id') or '').rpartition('/')[2])
    return bool(real) and id_ not in (real, key(item['name']))


makers = re.findall(r'^  "?([a-z0-9-]+)"?: \{ name:', open('src/lib/makers.ts', encoding='utf-8').read(), re.M)
tests = re.findall(r'\{ id: "(\w+)".*?config: "(\w+)", category: "(\w+)", medium: "(\w+)"', open('src/lib/arena-tests.ts', encoding='utf-8').read())
if len(makers) < 20 or len(tests) < 8:
    raise SystemExit('没读出公司或榜单的清单，先看看两个 ts 文件的写法是不是变了')
core = len(re.findall(r'config: "', open('src/lib/arena-tests.ts', encoding='utf-8').read().split('MORE_TESTS: ArenaTest[]')[0]))
catalog, prices, missing, output, full = read(PRICES), {}, [], [], {}
with ThreadPoolExecutor(3) as pool:  # 同时取三项。再多，网络不稳时连接会被掐断
    boards = dict(zip([test[0] for test in tests], pool.map(lambda test: board(test[1], test[2]), tests)))
# 前四十名里有没收的公司，排出来的名次就不对。先停下，把它补进 src/lib/makers.ts
unknown = {row['organization']: f"{id_} 第 {index + 1} {row['model_name']}" for id_, rows in boards.items() for index, row in reversed(list(enumerate(rows[:40]))) if row['organization'] not in makers}
if unknown:
    raise SystemExit(f'前四十名里有没收的公司：{unknown}')
for id_, config, category, medium in tests:
    rows = [row for row in boards[id_] if row['organization'] in makers]
    dates = {str(row['leaderboard_publish_date'])[:10] for row in rows}
    if len(rows) < 5 or len(dates) != 1:
        raise SystemExit(f'{id_}：{len(rows)} 行，日期 {dates}，不对劲，先不写')
    full[id_] = {'date': min(dates), 'rows': [[row['model_name'], row['organization'], row.get('rating') or row.get('index_score'), row.get('rating_lower') or row.get('index_score_ci_lower'), row.get('rating_upper') or row.get('index_score_ci_upper'), int(row.get('vote_count') or row.get('session_count'))] for row in rows]}
    count, kept = {}, []
    for index, row in enumerate(rows):  # 每家留最好的四款，再加总榜前四十
        count[row['organization']] = count.get(row['organization'], 0) + 1
        if count[row['organization']] > 4 and index >= 40:
            continue
        name, pick = row['model_name'], lambda a, b: round(row[a] if row.get(a) is not None else row[b], 1)
        kept.append([name, row['organization'], pick('rating', 'index_score'), pick('rating_lower', 'index_score_ci_lower'), pick('rating_upper', 'index_score_ci_upper'), int(row.get('vote_count') or row.get('session_count'))])
        if medium == 'text' and name not in prices and name not in missing:
            hit = next((model for provider in OFFICIAL.get(row['organization'], []) for model in catalog.get(provider, {}).get('models', {}).values() if key(name) in (key(model['id']), key(model['name'])) and not swapped(model, key(name)) and (model.get('cost') or {}).get('input')), None)
            if hit:
                prices[name] = {'input': hit['cost']['input'], 'output': hit['cost']['output'], 'context': (hit.get('limit') or {}).get('context') or 0}
            else:
                missing.append(name)
    output.append((id_, dates.pop(), len(rows), kept))
    print(id_, output[-1][1], f'{len(rows)} 款，留下 {len(kept)}')

js = lambda value: json.dumps(value, ensure_ascii=False)
def lines(part):
    return '\n'.join(f'    {{ id: {js(id_)}, date: {js(date)}, total: {total}, rows: [\n' + '\n'.join(f'      {js(row)},' for row in rows) + '\n    ] },' for id_, date, total, rows in part)


cost = '\n'.join(f'    {js(name)}: {js(price)},' for name, price in sorted(prices.items()))
HEAD = '''// 由 npm run data:arena 生成，别手改。
// 榜单来自 LMArena 的公开数据集（CC BY 4.0，https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset），
// 只挑了用得上的项目和公司，分数四舍五入到一位小数，别的没有改。
'''
open('content/arena.data.ts', 'w', encoding='utf-8', newline='\n').write(f'''{HEAD}// 报价来自 models.dev（MIT），是各家官网的接口价，单位是美元每百万 token。
export type ArenaRow = [model: string, org: string, score: number, low: number, high: number, votes: number];
export interface ArenaPart {{ id: string; date: string; /** 榜上属于这些公司的一共多少款。 */ total: number; rows: ArenaRow[] }}
export const ARENA: {{ fetchedAt: string; tests: ArenaPart[]; prices: Record<string, {{ input: number; output: number; context: number }}> }} = {{
  fetchedAt: {js(datetime.date.today().isoformat())},
  tests: [
{lines(output[:core])}
  ],
  prices: {{
{cost}
  }},
}};
''')
open('content/arena-more.data.ts', 'w', encoding='utf-8', newline='\n').write(f'''{HEAD}import type {{ ArenaPart }} from "./arena.data.ts";
export const ARENA_MORE: ArenaPart[] = [
{lines(output[core:])}
];
''')
os.makedirs('.data', exist_ok=True)
json.dump(full, open('.data/boards.json', 'w', encoding='utf-8'), ensure_ascii=False)
shutil.rmtree(PAGES, ignore_errors=True)
print('常用', core, '项，其余', len(output) - core, '项')
print('有报价', len(prices), '款；没对上：', '、'.join(missing))
