# Site fonts

These subset WOFF2 files are served by the Paperfold showcase.

- `paper-sans-400/500/600/700.woff2` — Manrope, Copyright 2018 The Manrope Project Authors, licensed under the SIL Open Font License 1.1. See `OFL-Manrope.txt`.
- `paper-serif-600.woff2` — Noto Serif SC, Copyright 2017 The Noto Project Authors, licensed under the SIL Open Font License 1.1. See `OFL-NotoSerifSC.txt`.
- `paper-han-400/600.woff2` — Noto Sans SC, Copyright 2014-2021 Adobe, licensed under the SIL Open Font License 1.1. See `OFL-NotoSansSC.txt`. Only the Chinese pages use it.

Source families: <https://fonts.google.com/specimen/Manrope> and <https://fonts.google.com/noto/specimen/Noto+Serif+SC>.

`paper-serif-600.woff2` only holds the characters the pages use. A headline character that is missing from it falls back to the system sans in the middle of a word, so after changing Chinese copy, run `python tools/build_serif.py` with the two Google Fonts variable fonts.
