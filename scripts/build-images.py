"""图标和分享图。用本机的 Edge 或 Chrome 截出来，不联网。

用法：python scripts/build-images.py [浏览器路径]
图上不放名次和分数：榜单每周在变，图不会跟着变。场景改名、换字库以后重跑一次。需要 Pillow。
"""
from concurrent.futures import ThreadPoolExecutor
import html, json, pathlib, shutil, subprocess, sys, tempfile
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parent.parent
BROWSER = next((path for path in [*sys.argv[1:2], r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('chromium') or '', shutil.which('google-chrome') or ''] if path and pathlib.Path(path).exists()), None)
if not BROWSER:
    raise SystemExit('没找到浏览器，把 Edge 或 Chrome 的路径写在后面')
PICKS = json.loads(subprocess.run(['node', '--no-warnings', '--experimental-strip-types', '--input-type=module', '-e', "const { PICKS } = await import('./content/picks.ts'); console.log(JSON.stringify(PICKS.map(({ slug, short, ask }) => ({ slug, short, ask }))))"], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
COLOR = {'deck': ('#2340e8', '#fff'), 'table': ('#0d6a3a', '#fff'), 'copy': ('#ffd84a', '#1b1b19'), 'research': ('#c9b8ff', '#1b1b19'), 'feeling': ('#ff9272', '#1b1b19'),
         'code': ('#17323a', '#fff'), 'poster': ('#ff8fae', '#1b1b19'), 'video': ('#2a2760', '#fff'), 'meeting': ('#8fd3f4', '#1b1b19'), 'contract': ('#d9d2c3', '#1b1b19'), 'translate': ('#5fdcc4', '#1b1b19'), 'resume': ('#7a1f3d', '#fff'), 'homework': ('#b5e48c', '#1b1b19')}
SVG = (ROOT / 'src/app/icon.svg').read_text(encoding='utf-8')
FONT = (ROOT / 'src/app/fonts/display.woff2').as_uri()


def shot(body, width, height, name, folder):
    page, image = folder / f'{name}.html', folder / f'{name}.png'
    page.write_text(f'<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:D;src:url("{FONT}");font-weight:400 900}}*{{box-sizing:border-box;margin:0}}body{{width:{width}px;height:{height}px;overflow:hidden;font:760 30px/1.3 D,"Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}}{body[0]}</style>{body[1]}', encoding='utf-8')
    subprocess.run([BROWSER, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={folder / f"profile-{name}"}', '--allow-file-access-from-files', '--default-background-color=00000000', '--virtual-time-budget=5000', f'--window-size={width},{height}', f'--screenshot={image}', page.as_uri()], capture_output=True, check=True, timeout=90)
    return Image.open(image).crop((0, 0, width, height))


def card(ask, background, ink, foot):
    head, tail = ask.split('，', 1) if '，' in ask else ('', ask)
    return (f'body{{background:{background};color:{ink};padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between}}header{{display:flex;align-items:center;gap:18px;font-size:34px}}header svg{{width:60px;height:60px}}h1{{font-size:104px;line-height:1.2;letter-spacing:-.03em}}footer{{display:flex;flex-wrap:wrap;gap:14px 34px;font-size:30px}}footer span{{display:flex;align-items:center;gap:13px}}i{{width:20px;height:20px;border-radius:5px}}',
            f'<header>{SVG}AI 树莓派</header><h1>{html.escape(head) + "，<br>" if head else ""}{html.escape(tail)}</h1><footer>{foot}</footer>')


with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as place:
    folder = pathlib.Path(place)
    (ROOT / 'public/icons').mkdir(parents=True, exist_ok=True)
    (ROOT / 'public/share').mkdir(parents=True, exist_ok=True)
    fill = 'svg{width:1024px;height:1024px;display:block}'
    icon = shot((fill, SVG), 1024, 1024, 'icon', folder).convert('RGBA')
    # 手机会把图标裁成圆的或别的形状，所以铺满底色，图形缩到中间八成。
    square = shot((fill, SVG.replace(' rx="8"', '').replace('<path', '<g transform="translate(16 16) scale(.8) translate(-16 -16)"><path').replace('</svg>', '</g></svg>')), 1024, 1024, 'square', folder).convert('RGB')
    for size in (192, 512):
        icon.resize((size, size), Image.LANCZOS).save(ROOT / f'public/icons/{size}.png', optimize=True)
    square.resize((512, 512), Image.LANCZOS).save(ROOT / 'public/icons/512-maskable.png', optimize=True)
    square.resize((180, 180), Image.LANCZOS).save(ROOT / 'src/app/apple-icon.png', optimize=True)
    icon.save(ROOT / 'src/app/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    scenes = ''.join(f'<span><i style="background:{COLOR[pick["slug"]][0]}"></i>{html.escape(pick["short"])}</span>' for pick in PICKS)
    cards = {'home': card('这件事，用哪个 AI？', '#f6f5f2', '#1b1b19', scenes)}
    for pick in PICKS:
        cards[pick['slug']] = card(pick['ask'], *COLOR[pick['slug']], '<span>先试哪个，怎么搭配，怎么做</span>')
    draw = lambda item: shot(item[1], 1200, 630, item[0], folder).convert('RGB').quantize(128, dither=Image.Dither.NONE).save(ROOT / f'public/share/{item[0]}.png', optimize=True)
    with ThreadPoolExecutor(4) as pool:  # 一次开四个，全开会把机器占满
        list(pool.map(draw, cards.items()))
for path in sorted([*(ROOT / 'public/share').glob('*.png'), *(ROOT / 'public/icons').glob('*.png')]):
    print(path.relative_to(ROOT).as_posix(), f'{path.stat().st_size // 1024}KB')
