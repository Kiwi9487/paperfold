// How evenly the desk moves while the page scrolls slowly. Every sheet is followed by its corners on the screen.
//   node tools/home/smooth.mjs [width height [path]]      (server on 8123, see pictures.mjs)
// speed: screen heights a corner covers per screen of scrolling. A calm scene has no long rests, no rush and no jolts.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [w = 1440, h = 860, path = ""] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: .2 });
page.on("pageerror", e => console.log("error", e.message));
await page.route("**/paper-gl.js*", async r => { const s = await r.fetch(); await r.fulfill({ response: s, body: await s.text() + ";{const c=PaperGL.create;PaperGL.create=x=>{const d=c(x);if(d)d.render=()=>{};return d}}" }); }); // geometry only
await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (/seen|step\(now\)/.test(String(f)) ? 0 : raf(f)); });
await page.goto(`http://localhost:8123/${path}`);
await page.waitForFunction(() => window.__desk?.ready(), null, { polling: 100, timeout: 60000 });
const rows = await page.evaluate(() => {
  const STEP = 1 / 200, asp = innerWidth / innerHeight, track = [], end = Math.max(...[...document.querySelectorAll("[data-beat]")].map(b => +b.dataset.beat));
  for (let at = 0; at <= end + 1e-6; at += STEP) {
    const list = __desk.still(at, 9), vp = __desk.eye.vp, now = {}, n = {}, parts = list.filter(o => o.id === "book").length;
    for (const o of list) {
      if (["phone", "band", "seal"].includes(o.id) && n[o.id]) continue; const id = o.id === "book" ? `book-${parts - (n.book || 0)}` : o.id; n[o.id] = (n[o.id] || 0) + 1; if (o.alpha < .05 || o.mesh) continue;
      now[id] = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([u, v]) => { const x = u * o.size[0], y = v * o.size[1], m = o.m, p = [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[12 + i]), q = [0, 1, 3].map(i => vp[i] * p[0] + vp[4 + i] * p[1] + vp[8 + i] * p[2] + vp[12 + i]); return q[2] < 1 ? [9, 9] : [q[0] / q[2] * asp / 2, q[1] / q[2] / 2]; });
    }
    track.push({ at, now });
  }
  const out = [];
  for (let i = 1; i < track.length - 1; i++) {
    let speed = 0, jolt = 0, who = "";
    const [a, b, c] = [track[i - 1].now, track[i].now, track[i + 1].now];
    for (const k in b) if (a[k] && c[k]) b[k].forEach((p, j) => {
      if (Math.abs(p[0]) > asp * .6 || Math.abs(p[1]) > .6) return;
      const v = [p[0] - a[k][j][0], p[1] - a[k][j][1]], u = [c[k][j][0] - p[0], c[k][j][1] - p[1]]; speed = Math.max(speed, Math.hypot(...v) / STEP);
      const q = Math.hypot(u[0] - v[0], u[1] - v[1]) / STEP; if (q > jolt) { jolt = q; who = k; }
    });
    out.push([track[i].at, speed, jolt, who]);
  }
  return out;
});
await browser.close();
const part = (a, b) => rows.filter(r => r[0] >= a && r[0] < b);
for (let a = 0; a < rows.at(-1)[0]; a += .25) { const p = part(a, a + .25), v = p.reduce((s, r) => s + r[1], 0) / p.length, j = p.reduce((m, r) => r[2] > m[2] ? r : m); console.log(a.toFixed(2), "speed", v.toFixed(2).padStart(5), "#".repeat(Math.round(v * 8)).padEnd(40), "jolt", j[2].toFixed(3), j[3], j[0].toFixed(3)); }
const still = rows.filter(r => r[1] < .12).length / rows.length, top = Math.max(...rows.map(r => r[1]));
console.log(`at rest ${(still * 100).toFixed(0)}% of the way, top speed ${top.toFixed(2)}, worst jolt ${Math.max(...rows.map(r => r[2])).toFixed(3)}, jolts over .1: ${rows.filter(r => r[2] > .1).length}`);
