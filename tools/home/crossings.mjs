// Looks for anything passing through anything else in the paper scenes.
//   cd docs && python3 -m http.server 8123 &   then   node tools/home/crossings.mjs [desk|pc|takeoff|flight|all] [steps]   (needs Playwright)
// Every frame is rebuilt as triangles, with the same bends as the shader, and each pair of objects is tested.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const only = process.argv[2] === "all" ? undefined : process.argv[2], steps = +(process.argv[3] || 60);
const NX = 10, NY = 13;

const bent = ([bend, dir, curl, wrap], [w, h], u, v) => {
  const px = (u - .5) * w, py = (v - .5) * h;
  if (wrap > 0) { const e = Math.abs(px) - wrap; return e > 0 ? [Math.sign(px) * wrap, py, -e] : [px, py, 0]; }
  let r = [px, py, 0];
  if (Math.abs(bend) > .001) { const dx = Math.cos(dir), dy = Math.sin(dir), s = px * dx + py * dy, q = Math.sin(bend * s) / bend - s; r = [px + dx * q, py + dy * q, (1 - Math.cos(bend * s)) / bend]; }
  if (curl > .01) { const s = u * w, s0 = .1 * w, t = Math.max(s - s0, 0); r = [-.5 * w + Math.min(s, s0) + Math.sin(curl * t) / curl, py, (1 - Math.cos(curl * t)) / curl]; }
  return r;
};
const box = pts => [0, 1, 2].flatMap(i => { const v = pts.map(q => q[i]); return [Math.min(...v), Math.max(...v)]; });
const folded = o => { // a dart brings its own triangles; its layers are left out of the test against each other
  const m = o.m, p = [], t = [], e = [];
  for (let i = 0; i < o.mesh.length; i += 8) { const [a, b, c] = o.mesh.slice(i + 2, i + 5); p.push([0, 1, 2].map(k => m[k] * a + m[4 + k] * b + m[8 + k] * c + m[12 + k])); }
  for (let i = 0; i < p.length; i += 3) { t.push([i, i + 1, i + 2]); e.push([i, i + 1], [i + 1, i + 2], [i + 2, i]); }
  return { id: o.id, p, tris: t.map(q => ({ t: q, b: box(q.map(i => p[i])) })), edges: e.map(q => ({ t: q, b: box(q.map(i => p[i])) })), b: box(p) };
};
const mesh = o => {
  if (o.mesh) return folded(o);
  const m = o.m, p = [], tris = [], edges = [], at = (x, y) => y * (NX + 1) + x;
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) {
    let u = x / NX, v = y / NY;
    if (o.bend[3] > 0 && (x === 1 || x === NX - 1)) u = .5 + (x === 1 ? -1 : 1) * (o.bend[3] + 1e-6) / o.size[0]; // a fold runs exactly along its line, as it does in the grid of the renderer
    if (o.r) { // follow rounded corners
      const [w, h] = o.size, a = (u - .5) * w, b = (v - .5) * h, ex = Math.abs(a) - w / 2 + o.r, ey = Math.abs(b) - h / 2 + o.r, l = Math.hypot(ex, ey);
      if (ex > 0 && ey > 0 && l > o.r) { u = .5 + Math.sign(a) * (w / 2 - o.r + ex / l * o.r) / w; v = .5 + Math.sign(b) * (h / 2 - o.r + ey / l * o.r) / h; }
    }
    const [a, b, c] = bent(o.bend, o.size, u, v);
    p.push([0, 1, 2].map(i => m[i] * a + m[4 + i] * b + m[8 + i] * c + m[12 + i]));
  }
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) {
    if (x < NX) edges.push([at(x, y), at(x + 1, y)]); if (y < NY) edges.push([at(x, y), at(x, y + 1)]);
    if (x < NX && y < NY) { tris.push([at(x, y), at(x + 1, y), at(x, y + 1)], [at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)]); edges.push([at(x + 1, y), at(x, y + 1)]); }
  }
  return { id: o.id, p, tris: tris.map(t => ({ t, b: box(t.map(i => p[i])) })), edges: edges.map(t => ({ t, b: box(t.map(i => p[i])) })), b: box(p) };
};
const apart = (a, b) => a[0] > b[1] || b[0] > a[1] || a[2] > b[3] || b[2] > a[3] || a[4] > b[5] || b[4] > a[5];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hit = (p, q, a, b, c) => { // does segment pq pass through triangle abc
  const d = sub(q, p), e1 = sub(b, a), e2 = sub(c, a), h = cross(d, e2), k = dot(e1, h); if (Math.abs(k) < 1e-12) return false;
  const s = sub(p, a), u = dot(s, h) / k; if (u < 0 || u > 1) return false;
  const w = cross(s, e1), v = dot(d, w) / k; if (v < 0 || u + v > 1) return false;
  const t = dot(e2, w) / k; return t > 0 && t < 1;
};
const count = (A, B) => { let n = 0; for (const [X, Y] of [[A, B], [B, A]]) { const E = X.edges.filter(e => !apart(e.b, Y.b)), T = Y.tris.filter(t => !apart(t.b, X.b)); for (const e of E) for (const t of T) if (!apart(e.b, t.b) && hit(X.p[e.t[0]], X.p[e.t[1]], ...t.t.map(i => Y.p[i]))) n++; } return n; };

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const sizes = [[1920, 1080], [1440, 900], [1180, 820], [820, 1180], [390, 844], [360, 640], [844, 390]];
let bad = 0;
await Promise.all(sizes.map(async ([w, h]) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  // no need to draw: keep the geometry, skip the pixels
  await page.route("**/paper-gl.js*", async r => { const s = await r.fetch(); await r.fulfill({ response: s, body: await s.text() + ";{const c=PaperGL.create;PaperGL.create=x=>{const d=c(x);if(d)d.render=()=>{};return d}}" }); });
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (/seen|step\(now\)/.test(String(f)) ? 0 : raf(f)); });
  
  const strip = "l => l.map(o => ({ id: o.id, m: [...o.m], size: o.size, bend: o.bend, r: o.r, alpha: o.alpha, mesh: o.mesh && [...o.mesh] }))";
  const home = [], flight = [];
  if (!only || only === "desk") for (let i = 0; i <= steps * 8.85; i++) home.push(["desk", i / steps, `__desk.still(${i / steps}, ${9 + i * .37})`]);
  if (!only || only === "desk") for (let i = 0; i <= steps; i++) home.push(["intro", i / steps * 2.4, `__desk.still(0, ${20 + i / steps * 2.4}, ${i / steps * 2.4})`]);
  if (!only || only === "pc") for (let i = 0; i <= steps * 4; i++) home.push(["pc", i / steps * 3, `__transfer.still(${i / steps * 3})`]);
  if (!only || only === "takeoff") for (let i = 0; i <= steps * 2; i++) home.push(["takeoff", i / steps / 2, `__takeoff.still(${i / steps / 2}, ${9 + i * .37})`]);
  if (!only || only === "takeoff") for (let i = 0; i <= steps; i++) home.push(["thrown", i / steps * 1.7, `__takeoff.still(1, 9, ${i / steps * 1.7})`]);
  if (!only || only === "flight") {
    for (let i = 0; i <= steps * 4; i++) flight.push(["flight", i / steps / 2, `__flight.still(${i / steps / 2}, ${9 + i * .37})`]);
    for (let i = 0; i <= steps; i++) flight.push(["arrival", i / steps * 2.4, `__flight.still(0, ${20 + i / steps * 2.4}, ${i / steps * 2.4})`]);
    for (const pc of [false, true]) for (let i = 0; i <= steps; i++) flight.push([pc ? "sent from PC" : "sent from phone", i / steps * 2.6, `__flight.still(${pc ? 2 : 1}, 9, 99, { pc: ${pc}, t: ${i / steps * 2.6} })`]);
    for (const leg of [1, 2]) for (let i = 0; i <= steps * 3; i++) flight.push([leg === 1 ? "lands on the phone" : "lands on the PC", i / steps, `__flight.still(${leg}, 9, 99, null, { leg: ${leg}, t: ${i / steps} })`]);
  }
  const found = {};
  for (const [url, ready, frames] of [["", "window.__desk && __desk.ready() && window.__transfer && window.__takeoff", home], ["download/", "window.__flight && __flight.ready()", flight]]) {
  if (!frames.length) continue;
  await page.goto("http://localhost:8123/" + url); await page.waitForFunction(ready, null, { polling: 100, timeout: 90000 });
  for (let i = 0; i < frames.length; i += 40) {
    const part = frames.slice(i, i + 40), lists = await page.evaluate(`[${part.map(f => f[2]).join(",")}].map(${strip})`);
    lists.forEach((list, n) => {
      const M = list.filter(o => o.alpha > .05).map(mesh), [scene, at] = part[n];
      for (const a of M) if (a.b[4] < -.001) (found[`${scene}: ${a.id} into the table`] ||= []).push([at, -a.b[4]]);
      for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) if (M[a].id !== M[b].id && !apart(M[a].b, M[b].b)) { const c = count(M[a], M[b]); if (c) (found[`${scene}: ${[M[a].id, M[b].id].sort().join(" x ")}`] ||= []).push([at, c]); }
    });
  }
  }
  const frames = [...home, ...flight], keys = Object.keys(found).sort(); bad += keys.length;
  console.log(`${w}x${h}: ${frames.length} frames, ${keys.length ? keys.length + " crossings" : "nothing crosses"}`);
  for (const k of keys) { const v = found[k]; console.log(`   ${k}  ${v.length} frames, ${v[0][0].toFixed(2)}–${v[v.length - 1][0].toFixed(2)}, worst ${Math.max(...v.map(q => q[1])).toFixed(3)}`); }
}));
await browser.close(); process.exit(bad ? 1 : 0);
