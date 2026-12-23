// Renders the paper sheets of the home page scene to docs/assets/sheets/<lang>/*.webp
//   node tools/sheets/build.mjs zh
// Needs playwright, mathjax-full@3.2.2, d3-contour@4 and d3-geo, plus Pillow for WebP,
// and the Noto Serif SC variable font installed.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from './art.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(process.env.SHEET_MODULES || import.meta.url), top = createRequire(import.meta.url);
const { chromium } = top('playwright');
const { contours } = await import(req.resolve('d3-contour'));
const { mathjax } = req('mathjax-full/js/mathjax.js'), { TeX } = req('mathjax-full/js/input/tex.js'), { SVG } = req('mathjax-full/js/output/svg.js');
const { liteAdaptor } = req('mathjax-full/js/adaptors/liteAdaptor.js'), { RegisterHTMLHandler } = req('mathjax-full/js/handlers/html.js'), { AllPackages } = req('mathjax-full/js/input/tex/AllPackages.js');
const ad = liteAdaptor(); RegisterHTMLHandler(ad);
const doc = mathjax.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: 'none' }) });
export const tex = (s, display = true) => ad.innerHTML(doc.convert(s, { display }));
// d3-contour gives GeoJSON in grid units; a flat path writer is all we need.
const geoPath = () => g => g.coordinates.map(p => p.map(r => 'M' + r.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z').join('')).join('');

// node build.mjs zh left,right  renders only those
const some = process.argv[3]?.split(','), lang = process.argv[2] || 'zh', T = (await import(`./text.${lang}.mjs`)).default, C = A.C, zh = lang === 'zh';
const icon = 'data:image/png;base64,' + readFileSync(path.join(here, '../../docs/assets/icon.png')).toString('base64');
const W = 720, H = 1018;
const eq = (s, n) => `<div class="eq"><i>${tex(s)}</i>${n ? `<b>(${n})</b>` : ''}</div>`;
const sheets = {
  cover: [W, H, `<div style="position:absolute;inset:0;background:${C.orange}"></div>
    <svg viewBox="0 0 720 1018" style="position:absolute;inset:0">${[...Array(9)].map((_, i) => `<path d="M${330 + i * 34} 1018V${560 + i * 24}L${720} ${345 + i * 56}" fill="none" stroke="#1c1f19" stroke-opacity="${.9 - i * .07}" stroke-width="${7 - i * .62}"/>`).join('')}</svg>
    <div style="position:absolute;left:64px;top:62px;font:600 ${zh ? '182px/1.16' : '118px/1.1'} 'Noto Serif SC';color:#fffbf4">${T.cover.map(x => `<div>${x}</div>`).join('')}</div>
    <img src="${icon}" style="position:absolute;left:64px;bottom:62px;width:74px">`],
  chapter: [W, H, `<div class="pg"><div class="hd"><span>${T.chapter.head}</span><span>${T.chapter.page}</span></div><p class="no">${T.chapter.no}</p><h1>${T.chapter.title}</h1><div class="tx drop">${T.chapter.body.map(p => `<p>${p}</p>`).join('')}</div></div>`],
  math: [W, H, `<div class="pg"><div class="hd"><span>${T.math.head}</span><span>${T.math.page}</span></div><div class="tx"><p>${T.math.p1}</p>
    ${eq('f(x)=\\frac{a_0}{2}+\\sum_{n=1}^{\\infty}\\bigl(a_n\\cos nx+b_n\\sin nx\\bigr)', '3.1')}<p>${T.math.p2}</p>
    ${eq('\\begin{aligned}\\frac1\\pi\\int_{-\\pi}^{\\pi}\\lvert f(x)\\rvert^2\\,dx&=\\frac{a_0^2}{2}+\\sum_{n=1}^{\\infty}\\bigl(a_n^2+b_n^2\\bigr)\\\\&=\\lVert f\\rVert^2\\end{aligned}', '3.2')}<p>${T.math.p3}<sup>1</sup>${T.math.end || '。'}</p></div>
    <svg viewBox="0 0 560 170" class="wave"><path d="M0 85H560" stroke="${C.line}"/>${[1, 3, 9].map((n, k) => { let d = ''; for (let x = 0; x <= 560; x += 2) { let v = 0; for (let j = 1; j <= n; j += 2) v += Math.sin(j * x / 560 * Math.PI * 4) / j; d += (x ? 'L' : 'M') + x + ' ' + (85 - v * 66).toFixed(1); } return `<path d="${d}" fill="none" stroke="${[C.sage, C.ink, C.orange][k]}" stroke-width="${[1.4, 1.6, 2.6][k]}"/>`; }).join('')}</svg>
    <div class="fn"><sup>1</sup> ${T.math.foot}</div></div>`],
  toc: [W, H, `<div class="pg"><h1 style="margin:70px 0 60px">${T.toc.title}</h1>${T.toc.rows.map((r, i) => `<div class="tr"><span>${r[0]}</span><i></i><b>${r[1]}</b></div>`).join('')}</div>`],
  map: [W, H, `<div style="position:absolute;inset:34px 34px 130px;overflow:hidden">${A.contours({ contours, geoPath }, 652, 854)}</div><div class="cap"><b>${T.map[0]}</b><span>${T.map[1]}</span></div>`],
  fern: [W, H, `<div style="position:absolute;inset:0;background:#fbf4e4"></div><div style="position:absolute;inset:30px 30px 120px">${A.fern(660, 868)}</div><div class="cap"><b>${T.fern[0]}</b><span>${T.fern[1]}</span></div>`],
  sky: [W, H, `<div style="position:absolute;inset:0;background:#1a2320"></div><div style="position:absolute;inset:0">${A.sky(W, H)}</div><div class="cap" style="color:#f7f1e7"><b>${T.sky[0]}</b><span style="color:#cfc6b6">${T.sky[1]}</span></div>`],
  score: [W, H, `<div class="pg" style="padding-inline:62px"><h1 style="text-align:center;margin:6px 0 4px;font-size:46px">${T.score[0]}</h1><p style="font:400 19px 'Noto Serif SC';margin:0 0 26px">${T.score[1]}</p>${A.score(596, 6, 21)}</div>`],
  hills: [900, 640, `<div class="ph">${A.hills(828, 568)}</div>`],
  sea: [640, 900, `<div class="ph">${A.sea(568, 828)}</div>`],
  arches: [900, 640, `<div class="ph">${A.arches(828, 568)}</div>`],
  receipt: [380, 760, `<div style="padding:44px 34px;font:400 21px/1.5 'Noto Sans SC';color:${C.ink}"><div style="font:600 40px 'Noto Serif SC';text-align:center;margin-bottom:26px">${T.receipt.shop}</div><div class="cut"></div>${T.receipt.rows.map(r => `<div class="rr"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}<div class="cut"></div><div class="rr" style="font-weight:700;font-size:28px"><span>${T.receipt.total[0]}</span><span>${T.receipt.total[1]}</span></div>
    <svg viewBox="0 0 312 90" style="margin:46px 0 10px">${(() => { const r = A.rng(3); let x = 0, s = ''; while (x < 308) { const w = 1.5 + r() * 5; s += `<rect x="${x}" width="${w}" height="90"/>`; x += w + 1.5 + r() * 5; } return s; })()}</svg><div style="text-align:center">${T.receipt.thanks}</div></div>`],
};
// The open book: the page with the formulas and the one opposite, a little darker towards the spine.
sheets.right = [W, H, sheets.math[2] + '<div class="gutter"></div>'];
const rings = () => { let s = ''; for (const [x, c] of [[178, C.ink], [382, C.orange]]) for (let i = 1; i < 19; i++) s += `<circle cx="${x}" cy="120" r="${i * 17}" fill="none" stroke="${c}" stroke-width="${(2.3 - i * .085).toFixed(2)}" stroke-opacity="${(1 - i * .042).toFixed(2)}"/>`; return `<svg viewBox="0 0 560 240" style="margin:30px 0 14px">${s}<circle cx="178" cy="120" r="5"/><circle cx="382" cy="120" r="5" fill="${C.orange}"/></svg>`; };
sheets.left = [W, H, `<div class="pg"><div class="hd"><span>${T.left.page}</span><span>${T.left.head}</span></div><div class="tx" style="margin-top:46px"><p>${T.left.p1}</p></div>${rings()}<p class="fg"><b>${T.left.fig[0]}</b>${T.left.fig[1]}</p><div class="tx"><p>${T.left.p2}</p><p>${T.left.p3}</p></div></div><div class="gutter" style="scale:-1 1"></div>`];
const css = `.gutter{position:absolute;inset:0;background:linear-gradient(90deg,rgba(74,56,34,.62),rgba(84,64,40,.3) 2.6%,rgba(96,76,50,.13) 7%,rgba(110,90,60,.045) 15%,transparent 27%);mix-blend-mode:multiply}.fg{font:400 18px/1.5 "Noto Serif SC";margin:0 0 30px;text-align:center}.fg b{font-weight:600;margin-right:12px;color:${C.deep}}html:not([lang=zh-CN]) .tx p{font-size:23px;line-height:1.62;hyphens:auto}html:not([lang=zh-CN]) h1{font-size:48px;margin-bottom:34px}html:not([lang=zh-CN]) .tx p{text-indent:1.4em}html:not([lang=zh-CN]) .drop p:first-child{text-indent:0}*{box-sizing:border-box}body{margin:0}.s{position:relative;overflow:hidden;background:${C.paper};color:${C.ink};font-family:"Noto Serif SC",serif}svg{display:block;width:100%}
.pg{padding:52px 76px}.hd{display:flex;justify-content:space-between;font:400 17px 'Noto Serif SC';color:${C.soft};border-bottom:1.5px solid ${C.ink};padding-bottom:10px}
.no{font:400 25px 'Noto Serif SC';color:${C.deep};margin:74px 0 12px}h1{font:600 54px/1.24 "Noto Serif SC";margin:0 0 46px;letter-spacing:-.01em}
.tx p{font:400 24px/1.86 "Noto Serif SC";margin:0 0 6px;text-align:justify;text-indent:2em}.drop p:first-child{text-indent:0}.drop p:first-child::first-letter{font:600 101px/.98 "Noto Serif SC";float:left;color:${C.orange};margin:4px 14px 0 0}
.eq{display:flex;align-items:center;margin:22px 0;font-size:22px}.eq i{flex:1;display:flex;justify-content:center}.eq svg{width:auto}.eq b{font:400 22px "Noto Serif SC"}.pg>.tx:has(.eq){margin-top:46px}
.wave{margin:26px 0 0}.fn{position:absolute;left:76px;right:76px;bottom:50px;border-top:1px solid ${C.ink};padding-top:12px;font:400 17px "Noto Serif SC"}
.tr{display:flex;align-items:baseline;font:500 27px "Noto Serif SC";margin-bottom:40px}.tr i{flex:1;border-bottom:2px dotted ${C.soft};margin:0 14px}.tr b{font-weight:500}
.cap{position:absolute;left:40px;right:40px;bottom:34px;display:flex;justify-content:space-between;align-items:baseline;font:400 22px "Noto Serif SC"}.cap b{font:600 46px "Noto Serif SC"}
.ph{position:absolute;inset:36px}.cut{border-top:2px dashed ${C.soft};margin:16px 0}.rr{display:flex;justify-content:space-between;margin:10px 0}`;
const b = await chromium.launch(), tmp = process.env.SHEET_TMP || '/tmp/sheets'; mkdirSync(tmp, { recursive: true });
const out = path.join(here, '../../docs/assets/sheets', lang); mkdirSync(out, { recursive: true });
const p = await b.newPage({ viewport: { width: 1000, height: 1100 }, deviceScaleFactor: 1.42 });
for (const [n, [w, h, html]] of Object.entries(sheets)) {
  if (some && !some.includes(n)) continue;
  await p.setContent(`<html lang="${T.lang}"><style>${css}</style><div class="s" style="width:${w}px;height:${h}px">${html}</div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.s').screenshot({ path: `${tmp}/${n}.png` });
  execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=82,method=6)', `${tmp}/${n}.png`, `${out}/${n}.webp`]);
}
await b.close();
