"""更新能装在自己电脑上的模型有多大、魔搭上有没有，写成 content/local.data.ts。

用法：npm run data:local
收哪些模型，看 content/local.ts。只读 Hugging Face 和魔搭公开的文件清单，不登录，不需要密钥，也不下载模型。
"""
import concurrent.futures as cf, datetime, json, re, sys, time, urllib.error, urllib.request

sys.stdout.reconfigure(encoding='utf-8')
AGENT = {'User-Agent': 'open-model-size-reader/1.0'}
SOURCE = open('content/local.ts', encoding='utf-8').read()


def rows():
    for line in re.findall(r'\{ id: ".*?\}', SOURCE):
        pick = lambda pattern: (re.search(pattern, line) or [None, None])[1]
        short = pick(r'repo: unsloth\("([^"]+)"\)')
        yield {'id': pick(r'id: "([^"]+)"'), 'repo': f'unsloth/{short}-GGUF' if short else pick(r'repo: "([^"]+)"'), 'tag': pick(r'tag: "([^"]+)"'),
               'split': 'split: true' in line, 'foreign': 'foreignOnly: true' in line, 'licence': pick(r'licence: "([^"]+)"')}


def get(url, accept='application/json'):
    for turn in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={**AGENT, 'Accept': accept}), timeout=40) as reply: return json.load(reply)
        except urllib.error.HTTPError as error:
            if error.code != 429 and error.code < 500 or turn == 3: raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if turn == 3: raise
        time.sleep(3 + turn * 4)


def manifest(host, repo, tag):
    """Ollama 拉模型时读的清单。只要模型那一层的大小。"""
    layers = get(f'https://{host}/v2/{repo}/manifests/{tag}', 'application/vnd.docker.distribution.manifest.v2+json')['layers']
    return next(layer['size'] for layer in layers if layer['mediaType'].endswith('.model'))


def read(row):
    card = get(f"https://huggingface.co/api/models/{row['repo']}?blobs=true")
    licence = next((tag[8:] for tag in card.get('tags', []) if tag.startswith('license:')), '')
    if licence.lower() != row['licence'].lower(): raise SystemExit(f"{row['id']} 的许可证现在写的是 {licence}，先读原文再改 content/local.ts")
    if row['split']:
        parts = [item for item in card['siblings'] if re.search(rf"-{re.escape(row['tag'])}-\d{{5}}-of-\d{{5}}\.gguf$", item['rfilename'])]
        if not parts: raise SystemExit(f"{row['id']} 找不到 {row['tag']} 这一档，仓库可能改过")
        get(f"https://modelscope.cn/api/v1/models/{row['repo']}")
        return row['id'], sum(item['size'] for item in parts), len(parts)
    size = manifest('hf.co', row['repo'], row['tag'])
    if not row['foreign']:
        here = manifest('modelscope.cn', row['repo'], row['tag'])
        if abs(here - size) > size * .02: raise SystemExit(f"{row['id']} 两个站的文件不一样大：{size} 和 {here}，先核对")
    return row['id'], size, 1


def main():
    with cf.ThreadPoolExecutor(6) as pool: found = list(pool.map(read, rows()))
    open('content/local.data.ts', 'w', encoding='utf-8', newline='\n').write('// 由 scripts/update-local.py 生成，不要手改。来自 Hugging Face 和魔搭公开的文件清单。\n'
        f'export const LOCAL_FETCHED = "{datetime.date.today().isoformat()}";\n'
        '/** 文件一共多少字节，分成几份。 */\nexport const LOCAL_FILES: Record<string, [bytes: number, parts: number]> = {\n'
        + '\n'.join(f'  {json.dumps(id)}: [{size}, {parts}],' for id, size, parts in found) + '\n};\n')
    print(f'{len(found)} 款，写好了')


main()
