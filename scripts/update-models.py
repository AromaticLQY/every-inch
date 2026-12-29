"""把各处的成绩按型号拼到一起，写成 content/models.data.ts。

用法：先跑 npm run data:arena，再跑 npm run data:models。
盲测：.data/boards.json，是上一步存下来的完整榜单（LMArena，CC BY 4.0）。
考试：Epoch AI 的数据包（CC BY 4.0）。只用它自己跑的那几套（理科、难数学、冷知识、MirrorCode 写程序、看照片挑装错的家具）和综合指数，转引别家的不用。
编造率：Vectara 的公开表（Apache 2.0）。
规格和报价：models.dev（MIT）。
名字对不上就空着，不猜。只读公开接口，不登录，不需要密钥。
"""
import csv, datetime, io, json, re, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding='utf-8')
EPOCH, VECTARA, SPECS = 'https://epoch.ai/data/benchmark_data.zip', 'https://raw.githubusercontent.com/vectara/hallucination-leaderboard/main/README.md', 'https://models.dev/api.json'
OFFICIAL = {'openai': ['openai'], 'anthropic': ['anthropic'], 'google': ['google'], 'xai': ['xai'], 'meta': ['meta'], 'mistral': ['mistral'], 'moonshot': ['moonshotai'], 'alibaba': ['alibaba', 'alibaba-cn'], 'deepseek': ['deepseek', 'tencent-tokenhub', 'alibaba-cn'], 'zai': ['zai'], 'minimax': ['minimax'], 'xiaomi': ['xiaomi'], 'stepfun': ['stepfun'], 'bytedance': ['volcengine'], 'tencent': ['tencent-tokenhub'], 'amazon': ['amazon-bedrock']}
FROM_EPOCH = {'OpenAI': 'openai', 'Anthropic': 'anthropic', 'Google DeepMind': 'google', 'Google': 'google', 'Google DeepMind,Google': 'google', 'xAI': 'xai', 'Meta AI': 'meta', 'Mistral AI': 'mistral', 'Moonshot': 'moonshot', 'Alibaba': 'alibaba', 'DeepSeek': 'deepseek', 'Z.ai (Zhipu AI)': 'zai', 'MiniMax': 'minimax', 'Xiaomi': 'xiaomi', 'StepFun': 'stepfun', 'ByteDance': 'bytedance', 'Tencent': 'tencent', 'Amazon': 'amazon', 'Baidu': 'baidu', 'Microsoft': 'microsoft-ai'}
FROM_VECTARA = {'openai': 'openai', 'anthropic': 'anthropic', 'google': 'google', 'xai-org': 'xai', 'meta-llama': 'meta', 'mistralai': 'mistral', 'moonshotai': 'moonshot', 'qwen': 'alibaba', 'deepseek-ai': 'deepseek', 'zai-org': 'zai', 'MiniMaxAI': 'minimax', 'amazon': 'amazon'}
EXAMS = [('science', 'gpqa_diamond.csv'), ('maths', 'frontiermath_tiers_1_3_v2.csv'), ('facts', 'simpleqa_verified.csv'), ('code', 'mirrorcode.csv'), ('look', 'furniture_assembly.csv')]
LADDER = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
SINCE = '2025-11-01'  # 再早的，多半已经被同一家的新型号换掉了


def get(url):
    for turn in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'leaderboard-reader/1.0'}), timeout=120).read()
        except Exception as error:
            last = error
            time.sleep(3 * (turn + 1))
    raise SystemExit(f'取不到 {url}\n{last}')


def key(text):
    """同一款型号在各处写法不同：去掉档位、发布日期和服务商的尾巴。0813、1017 这种是另一版，要留着。"""
    text = re.sub(r'\([^)]*\)', lambda hit: ' ' + hit.group(0)[1:-1] if re.fullmatch(r'\(\d{4}\)', hit.group(0)) else '', text.lower()).strip()
    text = re.sub(r'[ _]', '-', re.sub(r'_[a-z0-9]+$', '', text))
    text = re.sub(r'-20\d{2}-?\d{2}-?\d{2}(?=$|-)', '', text)
    text = re.sub(r'-(together|fp8-modal|fp8|pre-release|oss|it|beta)(?=$|-)', '', text)
    text = text if re.match(r'(mistral-large|step)', text) else re.sub(r'-preview(?=$|-)', '', text)  # 这两家的预览版和正式版是两款
    text = re.sub(r'^dola-|^doubao-|^tencent-|^amazon-', '', text)
    text = re.sub(r'^mistral-(\d)-large', r'mistral-large-\1', text)
    text = re.sub(r'(?<=[m-])(\d)p(\d)', r'\1.\2', text)
    text = re.sub(r'-(\d)-0(?=$|-)', r'-\1', text)
    return re.sub(r'[^a-z0-9]', '', re.sub(r'(?<=\d)\.0(?=$|-)', '', text))


effort = lambda version: (version.rpartition('_')[2] if '_' in version else '').lower()
boards = json.load(open('.data/boards.json', encoding='utf-8'))
medium = dict(re.findall(r'\{ id: "(\w+)".*?medium: "(\w+)"', open('src/lib/arena-tests.ts', encoding='utf-8').read()))
makers = re.findall(r'^  "?([a-z0-9-]+)"?: \{ name:', open('src/lib/makers.ts', encoding='utf-8').read(), re.M)
with ThreadPoolExecutor(3) as pool:
    epoch, vectara, prices = pool.map(get, (EPOCH, VECTARA, SPECS))
pack = zipfile.ZipFile(io.BytesIO(epoch))
table = lambda name: list(csv.DictReader(io.TextIOWrapper(pack.open(name), 'utf-8')))
specs, models, stray = json.loads(prices), {}, []


def swapped(item, id_):
    """接口名没变，后面已经换成新一版：腾讯的 hy4-flash 现在给的是 Hy4.1 Flash。这种的日期和价钱都不是老款的。"""
    real = key((item.get('canonical_model_id') or '').rpartition('/')[2])
    return bool(real) and id_ not in (real, key(item['name']))


def spec_of(org, id_):
    """返回规格，和报价取自哪个平台。深度求索官网只挂最新的一版，老版本的价取自还在卖它的国内云。"""
    for provider in OFFICIAL.get(org, []):
        for item in specs.get(provider, {}).get('models', {}).values():
            if id_ in (key(item['id']), key(item['name'])) and not swapped(item, id_) or provider == 'deepseek' and id_ == key(f"{item['name']} {(item.get('release_date') or '')[5:].replace('-', '')}"):
                return item, provider
    return None, None


def known_elsewhere(id_):
    """官网没有列的，从别的平台查发布日期和规格。那边的价不是官网价，不取。"""
    for provider in specs.values():
        for item in provider.get('models', {}).values():
            if len(item.get('release_date') or '') == 10 and not re.search(r'20\d\d|0709', id_) and id_ in (key(item['id'].rpartition('/')[2]), key(item['name'])) and not swapped(item, id_):
                return {**item, 'cost': None}


def tidy(name):
    """名字统一成官方的写法，去掉括号里的档位。"""
    name = re.sub(r'\s*\((?!\d{4}\))[^)]*\)', '', name).strip()
    return re.sub(r' IT$', '', re.sub(r'^Dola |^Tencent |^Amazon (?=Ergo)', '', re.sub(r'^(?:Doubao[- ])?Seed[- ]?(?=\d)', '豆包 Seed ', re.sub(r'^DeepSeek-V(\d[\d.]*)-?', r'DeepSeek V\1 ', re.sub(r'^Qwen (?=\d)', 'Qwen', name)).strip())))


def slot(name, org):
    return models.setdefault((org, key(name)), {'name': tidy(name), 'org': org, 'tests': {}, 'exams': {}, 'ladder': {}})


# 综合指数：名字写得最规矩，先用它打底。
for row in table('epoch_capabilities_index/eci_scores.csv'):
    org = FROM_EPOCH.get(row['Organization'])
    if org in makers and row['date'] >= SINCE:
        item = slot(row['Display name'], org)
        item.update(released=row['date'], open='Open' in row['Accessibility group'])
        item['eci'] = [round(float(row[name]), 1) for name in ('eci', 'eci_ci_low', 'eci_ci_high')]

meta = {row['model_version']: row for row in table('model_metadata.csv') if row['model_version']}
for exam, file in EXAMS:
    for row in table(file):
        version, org = row['Model version'], FROM_EPOCH.get(row['Organization'])
        if 'fallback' in version:  # 拒答时换别的型号顶上的，不算它自己的分
            continue
        if org not in makers or row['Release date'] < SINCE or not row['mean_score']:
            continue
        about = meta.get(version) or {}
        item = slot(about.get('model_group') or version, org)
        item.setdefault('released', row['Release date'])
        if about.get('accessibility'):
            item.setdefault('open', about['accessibility'].startswith('Open'))
        score, step = [round(float(row['mean_score']) * 100, 1), round(float(row['stderr'] or 0) * 100, 1)], effort(version)
        if exam in ('science', 'maths') and step in LADDER:
            item['ladder'].setdefault(exam, {}).setdefault(step, score[0])
        if exam not in item['exams'] or score[0] > item['exams'][exam][0]:  # 每款取它考得最好的那一档，并写明是哪一档
            item['exams'][exam] = [*score, step if step in LADDER else '']

# 盲测：同一款开了几个档位，取分最高的那个，并写明档位和它在全榜的位置。
for test, board in boards.items():
    if medium.get(test) != 'text':
        continue
    ranked = sorted(board['rows'], key=lambda row: -row[2])
    for place, (name, org, score, low, high, votes) in enumerate(ranked, 1):
        item = slot(name, org)
        if test not in item['tests']:
            step = re.search(r'\(([^)]*)\)', name)
            label = step.group(1) if step and not re.fullmatch(r'\d{4}', step.group(1)) else ''
            item['tests'][test] = [round(score, 1), round(low, 1), round(high, 1), votes, '预览版' if org == 'alibaba' and 'preview' in name.lower() else label, place]

text = vectara.decode('utf-8')
updated = datetime.datetime.strptime(re.search(r'Last updated on (\w+ \d+, \d{4})', text).group(1), '%B %d, %Y').date().isoformat()
for maker, name, rate, answered in re.findall(r'^\|([\w.-]+)/([^|]+)\|([\d.]+) %\|[\d.]+ %\|([\d.]+) %\|', text, re.M):
    org = FROM_VECTARA.get(maker)
    id_ = (org, key(re.sub(r'-(low|high|minimal|medium)(?=-20\d\d)', '', name)))
    if id_ in models:
        if 'made_up' not in models[id_] or float(rate) < models[id_]['made_up'][0]:
            models[id_]['made_up'] = [float(rate), float(answered)]
    elif org:
        stray.append(name)

rows, unpriced, undated = [], [], []
for (org, id_), item in models.items():
    spec, provider = spec_of(org, id_)
    spec = spec or known_elsewhere(id_)
    if spec:
        item.setdefault('released', (spec.get('release_date') or '')[:10])
        item.setdefault('open', bool(spec.get('open_weights')))
    if not item.get('released') and 'chat' in item['tests'] and item['tests']['chat'][0] > 1400:
        undated.append(item['name'])
    if not re.search(r'\d', item['name']) and 'eci' not in item or item['name'].endswith('QAT'):
        continue
    if item.get('released', '') < SINCE or 'eci' not in item and 'chat' not in item['tests'] and len(item['tests']) + len(item['exams']) < 2:
        continue
    cost, limit = (spec or {}).get('cost') or {}, (spec or {}).get('limit') or {}
    if cost.get('input'):
        item['price'] = [cost['input'], cost['output'], cost.get('cache_read') or 0]
        if provider != OFFICIAL[org][0] and org == 'deepseek':
            item['via'] = {'tencent-tokenhub': '腾讯云', 'alibaba-cn': '阿里云'}[provider]
    else:
        unpriced.append(item['name'])
    if spec:
        item.update(context=limit.get('context') or 0, output=limit.get('output') or 0, reads=[kind for kind in ('image', 'pdf', 'audio', 'video') if kind in (spec.get('modalities') or {}).get('input', [])], cutoff=(spec.get('knowledge') or '')[:7], thinks=bool(spec.get('reasoning')))
    item['ladder'] = {exam: steps for exam, steps in item['ladder'].items() if len(steps) >= 3}
    item['slug'] = re.sub(r'[^a-z0-9]+', '-', item['name'].lower().replace('豆包', 'doubao')).strip('-')
    rows.append(item)

rows.sort(key=lambda item: (-(item.get('eci') or [0])[0], item['name']))
slugs = [item['slug'] for item in rows]
twice = {slug for slug in slugs if slugs.count(slug) > 1}
if twice or len(rows) < 80 or sum('eci' in item for item in rows) < 50:
    raise SystemExit(f'不对劲，先不写：{len(rows)} 款，重名 {twice}')
fields = ['slug', 'name', 'org', 'released', 'open', 'thinks', 'reads', 'context', 'output', 'cutoff', 'price', 'via', 'eci', 'exams', 'made_up', 'ladder', 'tests']
lines = '\n'.join('  ' + json.dumps({field: item[field] for field in fields if item.get(field) not in (None, {}, [], '', 0)}, ensure_ascii=False, separators=(',', ':')) + ',' for item in rows)
index = [[row['Display name'], FROM_EPOCH[row['Organization']], row['date'], round(float(row['eci']), 1), 1 if 'Open' in row['Accessibility group'] else 0] for row in table('epoch_capabilities_index/eci_scores.csv') if FROM_EPOCH.get(row['Organization']) in makers and row['date'] >= '2024-01-01']
index.sort(key=lambda row: row[2])
exam_dates = {exam: max(row['Started at'][:10] for row in table(file) if row['Started at']) for exam, file in EXAMS}
open('content/models.data.ts', 'w', encoding='utf-8', newline='\n').write(f'''// 由 npm run data:models 生成，别手改。
// 盲测：LMArena（CC BY 4.0，https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset），同一款取分最高的档位。
// 考试和综合指数：Epoch AI, ‘Capabilities & benchmarking’（CC BY 4.0，https://epoch.ai/benchmarks），只用它自己跑的，同一款取分最高的档位。
// 编造率：Vectara hallucination leaderboard（Apache 2.0，https://github.com/vectara/hallucination-leaderboard）。
// 规格和报价：models.dev（MIT），单位是美元每百万 token。
import type {{ ModelRow, IndexRow }} from "../src/lib/model-types.ts";
export const MODELS_META = {{ fetchedAt: {json.dumps(datetime.date.today().isoformat())}, madeUpAt: {json.dumps(updated)}, examsAt: {json.dumps(exam_dates)}, since: {json.dumps(SINCE)} }};
export const MODELS: ModelRow[] = [
{lines}
];
/** 综合指数从 2024 年起的每一款，画“国内慢几个月”用。 */
export const INDEX: IndexRow[] = [
''' + '\n'.join('  ' + json.dumps(row, ensure_ascii=False) + ',' for row in index) + '\n];\n')
has = lambda name: sum(name in item and bool(item[name]) for item in rows)
print(len(rows), '款', {name: has(name) for name in ('eci', 'made_up', 'price', 'ladder', 'tests')}, {exam: sum(exam in item['exams'] for item in rows) for exam, _ in EXAMS})
print('没有报价：', '、'.join(unpriced))
print('编造率没对上：', '、'.join(stray))
print('分高但不知道哪天发布，没收：', '、'.join(undated))
