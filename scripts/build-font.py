"""标题字的另一种裁法：先按用字裁小，再把粗细固定在 760，存成 woff2。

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
text = Path(chars).read_text(encoding="utf-8")
font = TTFont(source)
options = subset.Options()
options.name_IDs = ["*"]
options.name_languages = ["*"]
cut = subset.Subsetter(options)
cut.populate(text=text)
cut.subset(font)
font = instancer.instantiateVariableFont(font, {"wght": 760})
font.flavor = "woff2"
out = Path("src/app/fonts/display.woff2")
font.save(out)
print(json.dumps({"characters": len(text), "kilobytes": round(out.stat().st_size / 1024)}))
