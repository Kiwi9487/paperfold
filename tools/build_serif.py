"""Rebuild docs/assets/fonts/paper-serif-600.woff2 with every character the pages use,
and paper-text-400.woff2 with those of the sample page in the e-book reader. With a second font it also
rebuilds paper-han-400/600.woff2, the Chinese body text: phones and computers each bring a different
Chinese font, and some of them set punctuation loosely, so the pages bring their own.

    pip install fonttools brotli
    python tools/build_serif.py "NotoSerifSC[wght].ttf" "NotoSansSC[wght].ttf"
"""
import pathlib, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

DOCS = pathlib.Path(__file__).resolve().parent.parent / "docs"
OUT = DOCS / "assets/fonts/paper-serif-600.woff2"
text = "".join(f.read_text(encoding="utf-8") for f in [*DOCS.rglob("*.html"), *DOCS.glob("*.js")])
codes = {ord(c) for c in text} | set(range(0x20, 0x7F)) | set(TTFont(OUT).getBestCmap())
sample = "".join("".join(re.findall(r'class="slate-flow">(.*?)</div>', f.read_text(encoding="utf-8"), re.S)) for f in DOCS.rglob("index.html"))


def build(out, weight, codes, source=1):
    font = instancer.instantiateVariableFont(TTFont(sys.argv[source]), {"wght": weight})
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.drop_tables += ["vhea", "vmtx"]
    s = subset.Subsetter(opt); s.populate(unicodes=codes); s.subset(font)
    font.flavor = "woff2"; font.save(out); print(out.name, len(codes), out.stat().st_size)


build(OUT, 600, codes)
build(OUT.with_name("paper-text-400.woff2"), 400, {ord(c) for c in sample} | set(range(0x20, 0x7F)))
if len(sys.argv) > 2:
    chinese = "".join(f.read_text(encoding="utf-8") for f in [DOCS / "index.html", DOCS / "download/index.html", DOCS / "404.html", *DOCS.glob("*.js")])
    han = {ord(c) for c in chinese if ord(c) > 0x2000}
    for weight in (400, 600):
        build(OUT.with_name(f"paper-han-{weight}.woff2"), weight, han, 2)
