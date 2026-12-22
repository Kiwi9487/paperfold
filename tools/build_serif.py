"""Rebuild docs/assets/fonts/paper-serif-600.woff2 with every character the pages use.

    pip install fonttools brotli
    python tools/build_serif.py "NotoSerifSC[wght].ttf"
"""
import pathlib, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

DOCS = pathlib.Path(__file__).resolve().parent.parent / "docs"
OUT = DOCS / "assets/fonts/paper-serif-600.woff2"
text = "".join(f.read_text(encoding="utf-8") for f in [*DOCS.rglob("*.html"), *DOCS.glob("*.js")])
codes = {ord(c) for c in text} | set(range(0x20, 0x7F)) | set(TTFont(OUT).getBestCmap())
font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 600})
opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.drop_tables += ["vhea", "vmtx"]
s = subset.Subsetter(opt); s.populate(unicodes=codes); s.subset(font)
font.flavor = "woff2"; font.save(OUT); print(len(codes), OUT.stat().st_size)
