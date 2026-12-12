"""Measure selected authored text colors. This is not a browser/a11y audit."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
css = (ROOT / 'src/app/globals.css').read_text()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
blocks = re.findall(r'([^{}]+)\{([^{}]*)\}', css)

def props(selector):
    result = {}
    for selectors, body in blocks:
        if selector in [x.strip() for x in selectors.split(',')]:
            result.update(dict((k.strip(), v.strip()) for k, v in re.findall(r'([^;:]+):([^;]+)', body)))
    return result

def resolve(value, tokens):
    while value.startswith('var('):
        value = tokens[value[4:-1]]
    return value

def luminance(value):
    value = value.lstrip('#')
    if len(value) == 3:
        value = ''.join(x*2 for x in value)
    assert len(value) == 6, f'Expected opaque hex, got {value}'
    channels = [int(value[i:i+2], 16)/255 for i in (0, 2, 4)]
    linear = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in channels]
    return sum(x*y for x,y in zip(linear, [.2126, .7152, .0722]))

rows = []
def check(label, foreground, background):
    first, second = sorted([luminance(foreground), luminance(background)])
    ratio = (second+.05)/(first+.05)
    rows.append({'label': label, 'foreground': foreground, 'background': background, 'contrast': round(ratio,2), 'normalTextAA': ratio >= 4.5})

for theme in ('light', 'dark'):
    tokens = props(':root')
    if theme == 'dark':
        tokens.update(props('[data-theme=dark]'))
    for fg, bg in [('ink','bg'),('muted','bg'),('ink','paper'),('muted','paper'),('accent','paper'),('button-ink','accent'),('button-ink','accent-hover')]:
        check(f'{theme}: {fg} / {bg}', tokens[f'--{fg}'], tokens[f'--{bg}'])
    for tone in range(4):
        selector=f'.task-card.task-tone-{tone}'
        values=props(selector)
        if theme=='dark':
            values.update(props('[data-theme=dark] '+selector))
        check(f'{theme}: task {tone} title',values['color'],values['background'])
        desc=props(('[data-theme=dark] ' if theme=='dark' else '')+'.task-card-illustrated>p')['color']
        check(f'{theme}: task {tone} description',desc,values['background'])
for tone in ('rose','green','blue','sand'):
    values=props('.outcome-preview')
    if tone!='rose':values.update(props(f'.outcome-preview.tone-{tone}'))
    check(f'output: {tone} label',values['--sample-ink'],values['--sample-bg'])
    check(f'output: {tone} paper',values['--sample-ink'],props('.outcome-paper')['background'])
check('exhibit: top caption',props('.exhibit-top')['color'],props('.practice-exhibit')['background'])
report={'scope':'Static authored colors, selected normal text at 4.5:1. Does not evaluate rendered backgrounds, images, focus, zoom, keyboard, or screen readers.', 'checks':rows,'passed':sum(row['normalTextAA'] for row in rows),'total':len(rows)}
print(json.dumps(report,ensure_ascii=False,indent=2))
if not all(row['normalTextAA'] for row in rows):raise SystemExit(1)
