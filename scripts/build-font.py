"""标题字的另一种裁法：先按用字裁小，再把粗细固定在最粗的 900，存成 woff2。首页大字的那几十个字另存一份，抢先下载。

    python scripts/build-font.py <NotoSansSC-VF.ttf 的路径> <用字文件>

用字文件由 scripts/build-font.mjs --chars 导出。要装 fonttools 和 brotli。
"""
import json
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

source, chars = sys.argv[1], sys.argv[2]
sets = json.loads(Path(chars).read_text(encoding="utf-8"))


def cut(text, out):
    font = TTFont(source)
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    worker = subset.Subsetter(options)
    worker.populate(text=text)
    worker.subset(font)
    font = instancer.instantiateVariableFont(font, {"wght": 900})
    font.flavor = "woff2"
    path = Path("src/app/fonts") / out
    font.save(path)
    print(json.dumps({"file": out, "characters": len(text), "kilobytes": round(path.stat().st_size / 1024)}))


for name, text in sets.items():
    cut(text, f"{name}.woff2")
