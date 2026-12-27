"""按样式里写的颜色算对比度：文字 4.5:1，图形 3:1。只算声明的颜色，不代替浏览器里的检查。"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.stdout.reconfigure(encoding='utf-8')


def blocks(path):
    css = re.sub(r'/\*.*?\*/', '', (ROOT / path).read_text(encoding='utf-8'), flags=re.S)
    return re.findall(r'([^{}]+)\{([^{}]*)\}', css)


def tokens(path, selector):
    for selectors, body in blocks(path):
        if selectors.strip() == selector and '--' in body:
            return {k.strip(): v.strip() for k, v in re.findall(r'(--[\w-]+):([^;]+)', body)}
    raise SystemExit(f'{path} 里没有 {selector}')


def luminance(value):
    value = value.lstrip('#')
    value = ''.join(x * 2 for x in value) if len(value) == 3 else value
    assert len(value) == 6, f'要不透明的十六进制颜色，拿到的是 {value}'
    linear = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (int(value[i:i + 2], 16) / 255 for i in (0, 2, 4))]
    return sum(x * y for x, y in zip(linear, (.2126, .7152, .0722)))


rows = []


def check(label, front, back, need=4.5):
    low, high = sorted((luminance(front), luminance(back)))
    exact = (high + .05) / (low + .05)
    rows.append({'label': label, 'front': front, 'back': back, 'contrast': round(exact, 2), 'need': need, 'pass': exact >= need})


light = tokens('src/app/globals.css', ':root')
for theme, values in (('浅色', light), ('深色', {**light, **tokens('src/app/globals.css', '[data-theme=dark]')})):
    for front, back in [('ink', 'bg'), ('muted', 'bg'), ('ink', 'paper'), ('muted', 'paper'), ('muted', 'soft'), ('button-ink', 'accent'), ('button-ink', 'accent-hover'),
                        ('green', 'green-soft'), ('amber', 'amber-soft'), ('red', 'red-soft'), ('pen-text', 'paper'), ('ink', 'pen-soft')]:
        check(f'{theme}：{front} 在 {back} 上', values[f'--{front}'], values[f'--{back}'])
    check(f'{theme}：焦点框在底色上', values['--focus'], values['--bg'], 3)

for scene in ('deck', 'table', 'copy', 'research', 'feeling', 'code', 'poster', 'video', 'meeting', 'contract', 'translate', 'resume', 'homework'):
    look = tokens('src/app/styles/shell.css', f'[data-scene={scene}]')
    check(f'{scene}：图上的文字', look['--on'], look['--stage'])
    check(f'{scene}：第一名的柱子', look['--lit'], look['--stage'], 3)

charts = tokens('src/app/styles/arena.css', ':root')
for theme, values in (('浅色', {**light, **charts}), ('深色', {**light, **tokens('src/app/globals.css', '[data-theme=dark]'), **charts, **tokens('src/app/styles/arena.css', '[data-theme=dark]')})):
    for name in ('home', 'away'):
        check(f'{theme}：图上的 {name} 在白面上', values[f'--{name}'], values['--paper'], 3)
    check(f'{theme}：热力格 0', values['--ink'], values['--s0'])
    for step in '1234':
        check(f'{theme}：热力格 {step}', values[f'--s{step}t'], values[f'--s{step}'])

tools = (ROOT / 'src/lib/tools.ts').read_text(encoding='utf-8')
for color in sorted(set(re.findall(r'color: "(#[0-9a-f]{6})"', tools))):
    check(f'首字方块 {color}', '#ffffff', color)

print(json.dumps({'scope': '样式里写明的颜色。文字 4.5:1，图形和焦点框 3:1。不含照片、缩放、键盘和读屏。', 'passed': sum(row['pass'] for row in rows), 'total': len(rows), 'checks': [row for row in rows if not row['pass']] or '全部通过'}, ensure_ascii=False, indent=1))
if not all(row['pass'] for row in rows):
    raise SystemExit(1)
