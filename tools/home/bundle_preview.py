"""Pack the zh home page into one file for a private preview. Run from the repo root."""
import re,base64,json,pathlib
D=pathlib.Path('docs')
def uri(p):
    p=p.split('?')[0]; t={'webp':'image/webp','png':'image/png','woff2':'font/woff2'}[p.rsplit('.',1)[1]]
    return f'data:{t};base64,'+base64.b64encode((D/p).read_bytes()).decode()
h=(D/'index.html').read_text(); css=(D/'home.css').read_text(); sc=(D/'paper-scene.js').read_text(); js=(D/'home.js').read_text()
css=re.sub(r'url\("(assets/[^"]+)"\)',lambda m:f'url({uri(m[1])})',css)
names=['cover','chapter','math','toc','map','fern','sky','score','sea','hills','arches','receipt']
F={f'assets/sheets/zh/{n}.webp':0 for n in names}|{f'assets/screens/zh/{n}.webp':0 for n in ['home-light','password','compress','works','home-dark']}|{'assets/icon.png':0}
F={k:uri(k) for k in F}
sc=sc.replace('im.src = url;','im.src = window.__files[url];'); assert '__files' in sc
gl=re.search(r'<script>\n    // The pinned desk.*?</script>',h,re.S).group(0)
body=h[h.index('<body>')+6:h.index('<script src="paper-scene.js')]
body=re.sub(r'src="(assets/[^"]+)"',lambda m:f'data-src="{m[1]}"',body)
L='https://kiwi9487.github.io/paperfold/'
body=body.replace('href="./"','href="#top"').replace('href="en/"',f'href="{L}en/" target="_blank"').replace('href="es/"',f'href="{L}es/" target="_blank"').replace('href="download/',f'href="{L}download/')
out=f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>纸间官网首页预览</title>
<meta name="claude:search" content="Preview of a redesigned product home page in Chinese for a PDF, photo and e-book app. Paper sheets on a 3D desk gather, split, bind, compress and lock as the reader scrolls; below are an e-book reader demo, a draggable day and night screen, a phone to PC transfer animation, privacy facts, questions and download links.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>{css}</style>{gl}</head><body>{body}
<script>window.__files={json.dumps(F)};document.querySelectorAll("[data-src]").forEach(i=>i.src=__files[i.dataset.src]);</script>
<script>{sc}</script><script>{js}</script></body></html>'''
pathlib.Path('/tmp/w/prev').mkdir(exist_ok=True); pathlib.Path('/tmp/w/prev/index.html').write_text(out); print(len(out))
