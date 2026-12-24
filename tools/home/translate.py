#!/usr/bin/env python3
"""Build docs/en/index.html and docs/es/index.html from the Chinese home page.

docs/index.html is the only page edited by hand. This script swaps its text for the strings in
strings.<lang>.json, points paths one folder up, and takes the <head> metadata and the questions
from meta.<lang>.html (search text, structured data and answers live there, one file per language).

    python3 tools/home/translate.py
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = pathlib.Path(__file__).resolve().parent
CJK = re.compile(r"[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]")


def build(lang: str) -> None:
    page = (ROOT / "docs/index.html").read_text("utf-8")
    meta = (HERE / f"meta.{lang}.html").read_text("utf-8")
    strings = json.loads((HERE / f"strings.{lang}.json").read_text("utf-8"))
    head, faq = meta.split("<!-- questions -->\n")

    # Metadata: everything between <title> and the icons, and from og:type to the end of <head>.
    first, second = head.split("<!-- links -->\n")
    page = re.sub(r"  <title>.*?(?=  <link rel=\"icon\")", lambda _: first, page, count=1, flags=re.S)
    page = re.sub(r"  <meta property=\"og:type\".*?(?=</head>)", lambda _: second, page, count=1, flags=re.S)
    page = re.sub(r"(<div class=\"faq-list\">).*?</details></div>", lambda m: m[1] + faq.strip() + "</div>", page, count=1, flags=re.S)

    top, body = page.split("<body>")
    for zh, text in sorted(strings.items(), key=lambda kv: -len(kv[0])):
        if zh not in body:
            sys.exit(f"{lang}: not on the Chinese page any more: {zh}")
        body = body.replace(zh, text)

    code = {"en": "en-GB", "es": "es"}[lang]
    page = (top + "<body>" + body).replace('<html lang="zh-CN">', f'<html lang="{code}">', 1)
    page = page.replace('<div class="slate-page" lang="zh-CN">', f'<div class="slate-page" lang="{code}">')
    page = page.replace("assets/sheets/zh", f"assets/sheets/{lang}").replace("assets/screens/zh", f"assets/screens/{lang}")
    page = re.sub(r'((?:href|src|data-sheets|data-screens)=")(assets/|site\.webmanifest|home\.|paper-|parcel|pc-scene|takeoff-)', r"\1../\2", page)
    links = {"zh-Hans": ("../", "zh-CN", "中文"), "en-GB": ("../en/", "en-GB", "English"), "es": ("../es/", "es", "Español")}
    here = {"en": "en-GB", "es": "es"}[lang]
    row = "".join(f'<a href="{"./" if k == here else u}" hreflang="{k}" lang="{l}"{" aria-current=\"true\"" if k == here else ""}>{n}</a>' for k, (u, l, n) in links.items())
    page = re.sub(r'<a href="\./" hreflang="zh-Hans".*?>Español</a>', lambda _: row, page)

    left = [m for m in re.findall(r"[^<>\"]*[\u4e00-\u9fff][^<>\"]*", page.split("<body>")[1]) if m not in ("中文",) and "中文" not in m]
    if left:
        sys.exit(f"{lang}: still Chinese: {left}")
    (ROOT / f"docs/{lang}/index.html").write_text(page, "utf-8")


for lang in sys.argv[1:] or ("en", "es"):
    build(lang)
