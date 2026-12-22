// Phone and PC on the same desk: pages leave one screen, cross the table and settle on the other.
// Drawn by paper-gl.js; a pure function of the clock, so the still for reduced motion is just one moment of it.
(() => {
  "use strict";
  const root = document.querySelector("[data-transfer]");
  if (!root || !window.PaperGL) return;
  const canvas = root.querySelector("canvas"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = PaperGL.create(canvas);
  if (!desk) return;
  root.classList.add("is-live");
  const { light, load, phone, mul, model, clamp, lerp, ease, out, VIEW } = PaperGL, { texture, white } = desk;
  const SUN = light([-.5, -.12, 1.15]), LEAN = 1.24, LOOP = 12;

  const keyboard = (() => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), box = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    c.width = 1160; c.height = 780; g.fillStyle = "#d3cdc1"; g.fillRect(0, 0, 1160, 780);
    g.fillStyle = "#b9b2a5"; box(72, 52, 1016, 402, 20); g.fill(); g.fillStyle = "#2a2c27";
    [[14, 1], [14, 1], [13, 1.12], [12, 1.2], [11, 1.3]].forEach(([n], r) => { const w = 1000 / n; for (let i = 0; i < n; i++) { box(80 + i * w + 3, 60 + r * 64, w - 6, 57, 8); g.fill(); } });
    [[1, 1.1], [2.2, 1], [3.3, 1], [4.4, 5], [9.5, 1], [10.6, 1], [11.7, 1], [12.8, 1.2]].forEach(([x, w]) => { box(80 + (x - 1) * 77 + 3, 380, w * 77 - 6, 64, 8); g.fill(); });
    g.fillStyle = "#c9c2b5"; box(385, 492, 390, 248, 18); g.fill(); g.strokeStyle = "#aea698"; g.lineWidth = 2.5; g.stroke();
    return texture(c);
  })();

  // Which page goes where, and when it leaves (seconds into the loop).
  const A4 = [1, 1.414];
  const pages = [
    { name: "sea", size: [.78, 1.097], from: 1.0, back: false, seat: [-.86, -.12, .1] },
    { name: "receipt", size: [.44, .88], from: 1.42, back: false, seat: [-.02, -.1, -.07], s: 1.05 },
    { name: "map", size: A4, from: 1.84, back: false, seat: [.84, -.1, .05] },
    { name: "chapter", size: A4, from: 6.9, back: true, seat: [-.45, -.08, -.05] },
    { name: "score", size: A4, from: 7.35, back: true, seat: [.5, -.08, .06] },
  ];
  const TRIP = 1.7, tex = {};
  let asp = 2, dpr = 1, clock = 0, last = 0, seen = false, playing = !calm.matches, mx = 0, my = 0, tx = 0, ty = 0, dirty = true, slow = 0, bad = 0, jump = null, veil = 1;

  const slab = (id, list, m, size, r, thick, n, col) => {
    for (let i = 0; i < n; i++) { const e = i === 0 || i === n - 1 ? .86 : 1; list.push({ id, m: mul(m, model(0, 0, -thick + thick * i / (n - 1), 0, 0, 0, 1)), size, bend: [0, 0, 0, 0], a: white, kind: 0, color: col.map(c => c * e), gloss: 0, alpha: 1, r }); }
  };

  function draw() {
    const tall = asp < 1.15, t = clock % LOOP, list = [];
    const cam = tall ? { tilt: .72, zoom: .69 * clamp(asp / .76, .9, 1.35), turn: 0, ox: 0, oy: -.06 } : { tilt: .82, zoom: .83 * clamp(asp / 2, .55, 1.08), turn: 0, ox: 0, oy: -.165 };
    const lap = tall ? { x: .08, y: .74, rz: -.05 } : { x: .95, y: -.42, rz: -.1 }, ph = tall ? { x: -.78, y: -1.42, z: .02, rz: .12, s: 1.0 } : { x: -1.98, y: -.62, z: .02, rz: .13, s: 1.02 };
    // laptop
    const base = mul(model(lap.x, lap.y, 0, 0, 0, lap.rz, 1), model(0, 0, .1, 0, 0, 0, 1));
    slab("laptop", list, base, [2.96, 1.98], .1, .08, 5, [.80, .775, .73]);
    list.push({ id: "laptop", m: mul(base, model(0, 0, .004, 0, 0, 0, 1)), size: [2.93, 1.95], bend: [0, 0, 0, 0], a: keyboard, kind: 1, gloss: .2, alpha: 1, r: .09 });
    const lid = mul(base, mul(model(0, .99, .02, LEAN, 0, 0, 1), model(0, .97, 0, 0, 0, 0, 1)));
    slab("laptop", list, lid, [2.96, 1.92], .1, .05, 4, [.15, .155, .14]);
    list.push({ id: "laptop", m: mul(lid, model(0, .015, .006, 0, 0, 0, 1)), size: [2.82, 1.7625], bend: [0, 0, 0, 0], a: tex.pc || white, kind: 2, fit: [1, 1], gloss: .15, alpha: 1, r: .035 });
    // the screen dims a little behind the pages it is holding
    const held = Math.max(0, ...pages.map(p => p.back ? clamp((t - p.from + .5) / .4) * clamp((p.from + .5 - t) / .5) : clamp((t - p.from - TRIP * .6) / .5) * clamp((p.from + TRIP + 2.4 - t) / .5))) * veil;
    if (held > .01) list.push({ id: "laptop", m: mul(lid, model(0, .015, .01, 0, 0, 0, 1)), size: [2.82, 1.7625], bend: [0, 0, 0, 0], a: white, kind: 0, color: [.11, .17, .13], glow: 1, gloss: 0, alpha: held * .86, r: .035 });
    // phone
    list.push(...phone(ph, tex.phone, null, 0, white));
    const onPhone = { x: ph.x, y: ph.y, z: ph.z + .13, rx: 0, ry: 0, rz: ph.rz, s: .62 };
    for (const p of pages) {
      const go = (t - p.from) / TRIP; if (go <= 0 && !(p.back && go > -.35)) continue;
      const m = mul(lid, model(p.seat[0], p.seat[1], .04, 0, 0, p.seat[2], 1));
      const onLid = { x: m[12], y: m[13], z: m[14], rx: LEAN, ry: 0, rz: lap.rz + p.seat[2], s: .68 * (p.s || 1) * (p.size === A4 ? .84 : 1.08) };
      const a = p.back ? onLid : { ...onPhone, s: .62 * .92 / Math.max(p.size[0], .7) }, b = p.back ? { ...onPhone, s: .62 * .92 / Math.max(p.size[0], .7) } : onLid;
      const q = ease(clamp(go)), o = {}; for (const k in a) o[k] = lerp(a[k], b[k], q);
      const up = Math.sin(Math.PI * q); let alpha = 1;
      o.z += up * (tall ? 1.05 : .95); o.s *= 1 + up * .28; o.ry += up * .22; o.rz += up * (p.back ? .22 : -.22);
      if (!p.back) { alpha = clamp(go / .1); const rest = p.from + TRIP + 2.1; if (t > rest) { const e = clamp((t - rest) / .5); o.s *= 1 - e * .3; alpha = 1 - e; } }
      else { if (go < 0) { alpha = 1 + go / .35; o.s *= .7 + .3 * alpha; } else if (go > 1) { const e = clamp((go - 1) / .22); o.s *= 1 - e * .35; alpha = 1 - e; } }
      alpha *= veil;
      if (alpha > .01) list.push({ id: p.name, m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: p.size, bend: [up * .75, p.back ? 2.5 : .6, 0, 0], a: tex[p.name] || white, kind: 1, glow: p.back ? 1 - clamp(q * 4) : clamp(q * 4 - 3), gloss: .5, alpha, r: 0 });
    }
    desk.render(list, desk.camera(cam, mx, my), SUN);
    root.dataset.way = t > .6 && t < 5.6 ? "out" : t > 6.3 && t < 9.6 ? "back" : "";
    return list;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!seen || document.hidden) { last = 0; return; }
    const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
    if (gap > 30 && gap < 200) { if (slow < 2 && ++bad > 30) { slow++; bad = 0; measure(); } } else bad = Math.max(0, bad - 1);
    const g = 1 - Math.exp(-dt * 4), moving = Math.abs(tx - mx) + Math.abs(ty - my) > .002; mx += (tx - mx) * g; my += (ty - my) * g;
    if (jump !== null) { veil -= dt / .24; if (veil <= 0) { clock = jump; jump = null; } dirty = true; } // clear the table first, then start again
    else { veil = 1; if (playing) clock += dt; }
    if (playing || moving || dirty) { dirty = false; draw(); }
  }
  const measure = () => { dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]); if (canvas.clientWidth) { asp = desk.resize(dpr); dirty = true; } };
  new ResizeObserver(measure).observe(canvas); measure();
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }, { rootMargin: "80px" }).observe(canvas);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) root.addEventListener("pointermove", e => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = 1 - (e.clientY - r.top) / r.height * 2; });

  const pause = root.querySelector("[data-pause]");
  const play = on => { playing = on; pause.setAttribute("aria-pressed", String(!on)); };
  root.querySelectorAll("[data-send]").forEach(b => b.addEventListener("click", () => { const back = b.dataset.send === "back"; if (calm.matches) { clock = back ? 9 : 4.5; dirty = true; } else { const busy = pages.some(p => { const t = clock % LOOP; return t > p.from - .6 && t < p.from + TRIP + (p.back ? .4 : 2.6); }); jump = back ? 6.45 : .9; if (!busy) veil = 0; play(true); } }));
  pause.addEventListener("click", () => play(!playing)); if (calm.matches) { pause.hidden = true; clock = 4.5; }

  // Textures are only fetched when the section is getting close.
  const near = new IntersectionObserver(e => {
    if (!e[0].isIntersecting) return; near.disconnect();
    const jobs = pages.map(p => [p.name, `${root.dataset.sheets}/${p.name}.webp`]).concat([["pc", `${root.dataset.screens}/pc-window.webp`], ["phone", `${root.dataset.screens}/pc.webp`]]);
    Promise.all(jobs.map(([k, u]) => load(u).then(im => { tex[k] = texture(im); dirty = true; }, () => {}))).then(() => { root.classList.add("is-ready"); requestAnimationFrame(tick); });
  }, { rootMargin: "1200px" });
  near.observe(root);
  window.__transfer = { still(t) { clock = t; veil = 1; return draw(); }, ready: () => root.classList.contains("is-ready") };
})();
