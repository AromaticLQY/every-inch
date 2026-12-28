"""图标和分享图。用本机的 Edge 或 Chrome 截出来，不联网。

用法：python scripts/build-images.py [浏览器路径]
图上不放名次和分数：榜单每周在变，图不会跟着变。场景改名、换字库以后重跑一次。需要 Pillow。
"""
from concurrent.futures import ThreadPoolExecutor
import html, json, pathlib, re, shutil, subprocess, sys, tempfile
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parent.parent
BROWSER = next((path for path in [*sys.argv[1:2], r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('chromium') or '', shutil.which('google-chrome') or ''] if path and pathlib.Path(path).exists()), None)
if not BROWSER:
    raise SystemExit('没找到浏览器，把 Edge 或 Chrome 的路径写在后面')
PICKS = json.loads(subprocess.run(['node', '--no-warnings', '--experimental-strip-types', '--input-type=module', '-e', "const { PICKS } = await import('./content/picks.ts'), { SHAPES, radiusOf } = await import('./src/lib/shapes.ts'); console.log(JSON.stringify(PICKS.map(({ slug, short, ask }) => ({ slug, short, ask, w: SHAPES[slug].w, h: SHAPES[slug].h, r: radiusOf(SHAPES[slug]) }))))"], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
COLOR = {slug: (stage, ink) for slug, stage, ink in re.findall(r'\[data-scene=(\w+)\]\{--stage:(#\w+);--on:(#\w+)', (ROOT / 'src/app/styles/shell.css').read_text(encoding='utf-8'))}
SVG = (ROOT / 'src/app/icon.svg').read_text(encoding='utf-8')
FONT = (ROOT / 'src/app/fonts/display.woff2').as_uri()


def shot(body, width, height, name, folder):
    page, image = folder / f'{name}.html', folder / f'{name}.png'
    page.write_text(f'<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:D;src:url("{FONT}");font-weight:900}}*{{box-sizing:border-box;margin:0}}body{{width:{width}px;height:{height}px;overflow:hidden;font:900 30px/1.3 D,"Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}}{body[0]}</style>{body[1]}', encoding='utf-8')
    subprocess.run([BROWSER, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={folder / f"profile-{name}"}', '--allow-file-access-from-files', '--default-background-color=00000000', '--virtual-time-budget=5000', f'--window-size={width},{height}', f'--screenshot={image}', page.as_uri()], capture_output=True, check=True, timeout=90)
    return Image.open(image).crop((0, 0, width, height))


def block(pick, unit, extra=''):
    return f'<i style="width:{pick["w"] * unit:.0f}px;height:{pick["h"] * unit:.0f}px;border-radius:{pick["r"]};background:{COLOR[pick["slug"]][0]};{extra}"></i>'


BASE = 'header{font-size:38px;letter-spacing:-.04em}h1{font-weight:900;letter-spacing:-.06em;line-height:1.1}i{display:block;flex:none}'


def home():
    """十三块积木排一排，站在黄尺子上。"""
    ticks = ''.join(f'<b style="left:{index * 40}px;height:{(64, 26, 26, 26, 26, 42, 26, 26, 26, 26)[index % 10]}px"></b>' for index in range(31))
    return (BASE + 'body{background:#fff;color:#0b0b0c}header{position:absolute;left:64px;top:48px}h1{position:absolute;left:58px;top:104px;font-size:134px}ul{position:absolute;left:64px;right:64px;bottom:112px;padding:0;display:flex;align-items:flex-end;justify-content:space-between}footer{position:absolute;inset:auto 0 0;height:112px;background:#ffd400}b{position:absolute;bottom:0;width:5px;background:#0b0b0c}',
            f'<header>AI 树莓派</header><h1>手上这件事，<br>用哪个 AI？</h1><ul>{"".join(block(pick, 66) for pick in PICKS)}</ul><footer>{ticks}</footer>')


def scene(pick):
    lines = re.findall(r'[^，]+，?', pick['ask'])
    stage, ink = COLOR[pick['slug']]
    size = min(158, 318 // len(lines), int(1070 / max(sum(.56 if ord(char) < 256 else .94 for char in line) for line in lines)))
    return (BASE + f'body{{background:{stage};color:{ink}}}header{{position:absolute;left:64px;top:48px}}h1{{position:absolute;left:58px;top:150px;font-size:{size}px}}footer{{position:absolute;inset:auto 0 0;height:112px;display:flex;align-items:center;padding:0 64px;background:#0b0b0c;color:#fff;font-size:38px;letter-spacing:-.03em}}',
            f'<header>AI 树莓派</header><h1>{"<br>".join(map(html.escape, lines))}</h1><footer>先试哪个，怎么搭配，怎么做</footer>')


with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as place:
    folder = pathlib.Path(place)
    (ROOT / 'public/icons').mkdir(parents=True, exist_ok=True)
    (ROOT / 'public/share').mkdir(parents=True, exist_ok=True)
    fill = 'svg{width:1024px;height:1024px;display:block}'
    icon = shot((fill, SVG), 1024, 1024, 'icon', folder).convert('RGBA')
    # 手机会把图标裁成圆的或别的形状：底色铺满，两块积木往中间收一点，脚还踩在底边上。
    square = shot((fill, SVG.replace('<path d="M5', '<g transform="translate(16 32) scale(.8) translate(-16 -32)"><path d="M5').replace('</svg>', '</g></svg>')), 1024, 1024, 'square', folder).convert('RGB')
    for size in (192, 512):
        icon.resize((size, size), Image.LANCZOS).save(ROOT / f'public/icons/{size}.png', optimize=True)
    square.resize((512, 512), Image.LANCZOS).save(ROOT / 'public/icons/512-maskable.png', optimize=True)
    square.resize((180, 180), Image.LANCZOS).save(ROOT / 'src/app/apple-icon.png', optimize=True)
    icon.save(ROOT / 'src/app/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    cards = {'home': home(), **{pick['slug']: scene(pick) for pick in PICKS}}
    draw = lambda item: shot(item[1], 1200, 630, item[0], folder).convert('RGB').quantize(128, dither=Image.Dither.NONE).save(ROOT / f'public/share/{item[0]}.png', optimize=True)
    with ThreadPoolExecutor(4) as pool:  # 一次开四个，全开会把机器占满
        list(pool.map(draw, cards.items()))
for path in sorted([*(ROOT / 'public/share').glob('*.png'), *(ROOT / 'public/icons').glob('*.png')]):
    print(path.relative_to(ROOT).as_posix(), f'{path.stat().st_size // 1024}KB')
