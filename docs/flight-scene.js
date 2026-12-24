// The download page: the dart from the end of the home page brings the app to the phone, a second sheet carries it on to the PC,
// and pressing a download button sends one more out of the window. Where a sheet lands it becomes the screen: the creases go,
// the paper grows to the edges, and the app opens in it. Whoever comes for one of the two downloads sees the dart go straight there.
// Drawn by paper-gl.js. A pure function of (scroll position, time), like the desk of the home page.
(() => {
  "use strict";
  const root = document.querySelector("[data-flight]");
  if (!root || !window.PaperGL || !PaperGL.plane) return;
  const canvas = root.querySelector("canvas"), legs = [...root.querySelectorAll("[data-leg]")], calm = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = PaperGL.create(canvas);
  if (!desk) { page.remove("gl", "arrives", "handed", "comes"); return; }
  const { LEAN, light, load, loop, phone, laptop, keyboard, plane, mul, model, clamp, lerp, ease, out, relay } = PaperGL, { texture, white } = desk, keys = texture(keyboard());
  const SUN = light(relay.sun), A4 = [1, 1.414], span = (v, a, b) => clamp((v - a) / (b - a)), soft = v => v * v * (3 - 2 * v);
  const GROUND = [[243, 195, 170], [247, 241, 231], [231, 236, 223]].map(c => c.map(v => v / 255)); // blush, paper, sage

  // An empty screen: a quiet sheet with the fold lines of the cover.
  const blank = (w, h, a, b, line) => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), f = g.createLinearGradient(0, 0, 0, h); c.width = w; c.height = h;
    f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, w, h); g.strokeStyle = line;
    for (let i = 0; i < 9; i++) { g.lineWidth = Math.max(1, 5 - i * .5) * h / 1000; g.globalAlpha = 1 - i * .08; g.beginPath(); const x = w - h * (.42 - i * .034); g.moveTo(x, h); g.lineTo(x, h * (.6 + i * .022)); g.lineTo(w, h * (.38 + i * .062)); g.stroke(); }
    return texture(c);
  };
  const lining = texture(PaperGL.lining()), tex = { phone0: blank(470, 1022, "#fbe9e0", "#f3b9a3", "rgba(198,70,37,.55)"), pc0: blank(1410, 881, "#2f4638", "#1d2d24", "rgba(231,236,223,.5)") };

  // A sheet that has become a screen: the print stays where it is, and its edges run on to the edges of the glass.
  const HIGH = 1.414, GLASS = { phone: [.94, 2.045], pc: [2.82, 1.7625] }, LAND = { phone: .94, pc: 1 };
  const spread = (im, [gw, gh], s, px) => {
    const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = Math.round(gw * px); c.height = Math.round(gh * px); if (window.ImageBitmap && im instanceof ImageBitmap) g.setTransform(1, 0, 0, -1, 0, c.height); // it was turned over for the graphics card
    const W = c.width, H = c.height, w = s * px, h = s * HIGH * px, x = (W - w) / 2, y = (H - h) / 2, iw = im.width, ih = im.height, e = 3;
    for (const [sx, sw, dx, dw] of [[e, 1, 0, x + 1], [iw - e, 1, x + w - 1, W - x - w + 1], [e, iw - 2 * e, x, w]]) for (const [sy, sh, dy, dh] of [[e, 1, 0, y + 1], [ih - e, 1, y + h - 1, H - y - h + 1], [e, ih - 2 * e, y, h]]) if (dw > 0 && dh > 0) g.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
    return texture(c);
  };

  let asp = 2, dpr = 1, cur = 0, want = 0, mx = 0, my = 0, tx = 0, ty = 0, born = 0, dirty = true, seen = true, last = 0, slow = 0, bad = 0, marks = [0, 1, 2], sent = [], come = null;

  // Where a dart points when it moves by d: heading, climb, and a lean into the turn.
  const heading = (d, before) => {
    const a = Math.atan2(-d[0], d[1]), b = Math.atan2(-before[0], before[1]); let turn = a - b; while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI;
    return { rz: a, rx: Math.atan2(d[2], Math.hypot(d[0], d[1])) * .8, ry: clamp(-turn * 6, -.7, .7) };
  };
  const along = (path, v) => {
    const h = .012, p = path(v), a = path(v - h), b = path(v + h), c = path(v - 2 * h);
    return { x: p[0], y: p[1], z: p[2], ...heading(b.map((q, i) => q - a[i]), a.map((q, i) => q - c[i])) };
  };
  const near = (a, b) => { while (a - b > Math.PI) a -= 2 * Math.PI; while (a - b < -Math.PI) a += 2 * Math.PI; return a; };
  const blend = (a, b, w) => { const o = {}; for (const k in b) o[k] = lerp(k === "rz" ? near(a.rz, b.rz) : a[k] ?? b[k], b[k], w); return o; };
  const curve = pts => v => { // a smooth line through points
    const n = pts.length - 1, f = clamp(v) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, over = v < 0 ? v * n : v > 1 ? (v - 1) * n : 0, P = j => pts[clamp(j, 0, n)];
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t) + over * .5 * (c[k] - a[k]));
  };

  const place = () => {
    const tall = canvas.clientHeight < innerHeight * .8 || asp < 1, k = clamp(asp / 1.7, .5, 1.12);
    const ph = { x: -1.3, y: -.42, z: .02, rz: .1, s: 1 }, lap = { x: 1.3, y: -.12, rz: -.09 };
    const cams = tall
      ? [{ tilt: .74, zoom: .6 * clamp(asp, .8, 1.2), ox: 0, oy: -.22, x: .55, y: .1 }, { tilt: .55, zoom: .98 * clamp(asp, .8, 1.1), ox: 0, oy: .0, x: -1.0, y: -.3 }, { tilt: .86, zoom: .92 * clamp(asp, .75, 1.1), ox: 0, oy: -.12, x: 1.3, y: .1 }]
      : [{ tilt: .74, zoom: .76 * k, ox: .42, oy: -.12, x: .5, y: .12 }, { tilt: .5, zoom: 1.32 * Math.min(1, k * 1.1), ox: .42, oy: .02, x: -1.12, y: -.36 }, { tilt: .84, zoom: .9 * k, ox: .46, oy: -.16, x: 1.3, y: .06 }];
    return { ph, lap, cams };
  };

  // Coming in from the home page: the table slides in under the dart, which goes down to the phone or to the PC.
  const COME = 3, page = document.documentElement.classList, handed = page.contains("handed");
  function draw(now) {
    const { ph, lap, cams } = place(), home = { ...ph }, still = calm.matches, sec = now / 1000, c = come && !still ? clamp((sec - come.at) / COME) : 1, coming = c < 1, at = coming ? come.leg : cur;
    const leg = clamp(Math.floor(at), 0, 1), raw = at - leg, t = still ? (raw < .5 ? 0 : 1) : span(raw, .1, .92), T = ease(t);
    let cam = { turn: 0 }; for (const k in cams[0]) cam[k] = lerp(cams[leg][k], cams[leg + 1][k], T);
    let ground = GROUND[leg].map((c, i) => lerp(c, GROUND[leg + 1][i], T)); const age = still ? 9 : (now - born) / 1000, list = [], extra = [], first = relay.at(asp);
    let u = leg ? 1 : t, v = leg ? t : 0;
    const leave = ease(span(v, .2, .74)); ph.x += .95 * leave; ph.y -= 3.6 * leave; // the phone makes room once its sheet has left
    if (coming) {
      const w = ease(span(c, .06, .66)), far = 1 - out(span(c, .02, .62)); for (const k in cam) cam[k] = lerp(first.cam[k], cam[k], w); ground = GROUND[0].map((q, i) => lerp(q, ground[i], ease(span(c, .15, .7))));
      for (const o of [ph, lap]) { o.x += 6.2 * far; o.y += 2.3 * far; }
      if (come.leg === 1) u = lerp(.2, 1, span(c, .1, 1)); else v = lerp(.16, 1, span(c, .1, 1));
    }
    const paper = (id, a, o, fold, more) => ({ id, m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: A4, bend: [0, 0, 0, 0], mesh: plane(A4, fold, o.flex || 0), a: a || white, kind: 1, gloss: .5, alpha: 1, r: 0, ...more });

    // Devices. A sheet has touched down: it grows to the edges of the glass, then the app pushes it aside.
    const landed = q => ({ grow: soft(span(q, .85, .925)), open: ease(span(q, .935, 1)) }), one = landed(u), two = landed(v), byCover = coming && come.leg === 2;
    const pcSheet = byCover ? tex.pcCover : tex.pcMap, { list: machine, lid } = laptop(lap, keys, two.grow < 1 ? tex.pc0 : pcSheet, tex.pc, two.open, white);
    list.push(...machine); if (!(byCover || ph.y < -3.4)) list.push(...phone(ph, one.grow < 1 ? tex.phone0 : tex.phoneCover, tex.phone, one.open, white));
    const growing = (id, m, glass, s, a, e, r) => { if (e <= 0 || e >= 1) return; const w = lerp(s, glass[0], e), h = lerp(s * HIGH, glass[1], e); list.push({ id, m, size: [w, h], bend: [0, 0, 0, 0], a: a || white, kind: 1, fit: [w / glass[0], h / glass[1]], gloss: 0, glow: 1, alpha: .999, r: Math.max(.002, r * span(e, .8, 1)) }); };
    growing("phone", model(ph.x, ph.y, ph.z + .1012, 0, 0, ph.rz, 1), GLASS.phone, LAND.phone, tex.phoneCover, one.grow, .108);
    growing("laptop", mul(lid, model(0, .015, .0085, 0, 0, 0, 1)), GLASS.pc, LAND.pc, pcSheet, two.grow, .035);
    const front = [lid[8], lid[9], lid[10]], onLid = (d, s) => { const m = mul(lid, model(0, .015, d, 0, 0, 0, 1)); return { x: m[12], y: m[13], z: m[14], rx: LEAN, ry: 0, rz: lap.rz, s }; };
    const onPhone = { x: home.x, y: home.y, z: home.z + .106, rx: 0, ry: 0, rz: ph.rz, s: LAND.phone }, SMALL = .6;
    const print = q => ({ worn: 1 - span(q, .8, .88), glow: soft(span(q, .78, .87)), alpha: 1 - span(q, .87, .905), gloss: .5 * (1 - span(q, .78, .87)) }); // the creases are smoothed out on the glass
    const joined = (o, turns) => { // from the last picture of the home page into its own way down; the turn never changes its mind about the direction
      if (!coming) return o; const w = soft(span(c, .02, .42)), q = blend(first.dart, o, w), away = span(c, 0, .3); q.rz = lerp(first.dart.rz, near(o.rz, turns), w); q.y += Math.sin(Math.PI * away) * .12; if (!come.handed) q.x -= 5 * (1 - out(span(c, 0, .3))); return q;
    };

    // 1. the cover: circles once above the desk and opens over the phone
    if (u < 1) {
      const R = .58, ring = q => { const a = Math.PI * (.5 - 1.5 * q), w = clamp(q), r = lerp(.72, R, w); return [lerp(-.05, home.x + R, w) + Math.cos(a) * r, home.y + Math.sin(a) * r, lerp(1.62, .82, q)]; };
      let o = { ...along(ring, soft(span(u, 0, .74))), s: lerp(1.2, LAND.phone, ease(span(u, .1, .56))) };
      const bank = soft(span(u, 0, .3)); o.ry = lerp(-.1, o.ry, bank); o.rx = lerp(-.05, o.rx, bank); // level while it waits
      const calmly = 1 - span(u, 0, .2), e = out(span(age, .1, 2.3)), a = sec * .9;
      if (!still) { o.x += Math.sin(a * .8) * .05 * calmly; o.y += Math.cos(a * .63) * .04 * calmly; o.z += Math.sin(a * 1.3) * .05 * calmly; o.ry += Math.sin(a) * .16 * calmly; o.rx += Math.cos(a * .9) * .07 * calmly; o.rz += Math.sin(a * .5) * .06 * calmly; o.flex = Math.sin(a * 1.9) * 1.6 * calmly; }
      if (e < 1 && !coming) { const q = 1 - e; o.x -= q * 4.4; o.y -= Math.sin(q * 2.6) * 1.1; o.z += q * .8; o.rz += Math.sin(q * 3) * .55; o.ry += Math.sin(q * 5) * .5; }
      const flat = ease(span(u, .44, .8)); o = blend(o, { ...onPhone, x: o.x, y: o.y, z: o.z }, flat);
      const down = soft(span(u, .7, .86)); o.x = lerp(o.x, onPhone.x, down); o.y = lerp(o.y, onPhone.y, down); o.z = lerp(o.z, onPhone.z, down);
      const look = print(u); if (look.alpha > 0) extra.push(paper("cover", tex.cover, joined(o, Math.PI * (-.5 - 1.5 * soft(span(u, 0, .74)))), 1 - span(u, .42, .79), { back: lining, ...look }));
    }
    // 2. a sheet from the phone: folds, crosses to the laptop and opens against its screen
    if (v > 0 && v < 1) {
      const c1 = onLid(.78, LAND.pc), s = [onPhone.x, onPhone.y, onPhone.z];
      const way = curve([s, [s[0] + .02, s[1] + .1, .95], [s[0] + .55, s[1] - .25, 1.32], [lap.x - .75, lap.y - .75, 1.34], [lap.x - .1, lap.y - .5, 1.22], [c1.x, c1.y, c1.z]]);
      let o = { ...along(way, lerp(soft(span(v, .02, .76)), span(v, .02, .76), .35)), s: lerp(SMALL, .9, soft(span(v, .06, .34))) };
      if (byCover) { // the dart itself: it passes low in front of the PC, pulls up and stands before the screen
        const d = first.dart, L = place().lap, b = soft(span(v, .2, .62)), pull = soft(span(v, .36, .74)), dip = Math.sin(Math.PI * span(v, .16, .56));
        const [x, y, z] = curve([[d.x, d.y, d.z], [.32, -.42, 1.3], [L.x - .72, L.y - .92, 1.24], [L.x - .14, L.y - .74, 1.2], [c1.x, c1.y, c1.z]])(lerp(soft(span(v, .16, .76)), span(v, .16, .76), .3));
        o = { x, y, z, rz: lerp(d.rz - .5 * dip, lap.rz, b), rx: lerp(d.rx - .22 * dip, LEAN, pull), ry: lerp(d.ry, 0, b) + .42 * dip, s: lerp(d.s, LAND.pc, soft(span(v, .2, .7))) }; if (!come.handed) o.x -= 5 * (1 - out(span(c, 0, .3)));
      } else o = blend(o, { ...onPhone, x: o.x, y: o.y, z: o.z, s: o.s }, 1 - ease(span(v, .1, .36)));
      if (!byCover) o = blend(o, { ...c1, x: o.x, y: o.y, z: o.z }, ease(span(v, .54, .78)));
      const end = onLid(.016, LAND.pc), inn = soft(span(v, .72, .86)); for (const k of ["x", "y", "z"]) o[k] = lerp(o[k], end[k], inn);
      const look = print(v); look.alpha = Math.min(byCover ? 1 : span(v, 0, .05), look.alpha); if (byCover) look.back = lining; else look.worn = 0;
      if (look.alpha > 0) extra.push(paper("map", byCover ? tex.cover : tex.map, o, v < .5 && !byCover ? span(v, .1, .4) : 1 - span(v, .52, .79), look));
    }
    // 3. a download has started: one more folds above its device and leaves through the top right corner
    sent = sent.filter(p => sec - p.at < 2.6);
    for (const p of sent) {
      const q = (sec - p.at) / 2.6, from = p.pc ? onLid(.05, .62) : { ...onPhone, z: onPhone.z + .02, s: SMALL }, n = p.pc ? front : [0, 0, 1], up = [0, 1, 2].map(i => [from.x, from.y, from.z][i] + n[i] * .8 + (i === 2 ? .15 : 0));
      const way = curve([[from.x, from.y, from.z], up, [up[0] + .12, up[1] + .1, up[2] + .25], [up[0] + 1.1, up[1] + .75, up[2] + .7], [up[0] + 3.8, up[1] + 2.2, up[2] + 1.8]]);
      const e = q < .5 ? .5 * soft(q * 2) : .5 + .5 * Math.pow((q - .5) * 2, 1.6);
      let o = { ...along(way, e), s: lerp(.6, .84, soft(span(q, 0, .4))) }; o = blend(o, { ...from, x: o.x, y: o.y, z: o.z, s: o.s }, 1 - ease(span(q, .2, .52)));
      extra.push(paper("sent", p.pc ? tex.map : tex.cover, o, span(q, .14, .5), { worn: 1, ...(!p.pc && { back: lining }), alpha: span(q, 0, .06), glow: p.pc ? 1 - span(q, .1, .4) : 0 }));
    }
    list.push(...extra);
    desk.render(list, desk.camera(cam, mx, my), SUN, ground);
    root.style.setProperty("--ground", `rgb(${ground.map(c => Math.round(c * 255)).join(" ")})`);
    return list;
  }

  const measure = () => {
    dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]); if (!canvas.clientWidth) return;
    asp = desk.resize(dpr);
    const view = innerHeight, side = canvas.clientHeight < view * .8 ? canvas.clientHeight : 0; // on a phone the scene is a window at the top
    marks = legs.map((l, i) => { const r = l.getBoundingClientRect(); return i ? r.top + scrollY + Math.min(r.height, view - side) / 2 - side - (view - side) / 2 : 0; });
    scrolled(); wake();
  };
  const scrolled = () => {
    const y = scrollY, i = y < marks[1] ? 0 : 1; want = clamp(i + (y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]), 0, 2);
    const r = root.getBoundingClientRect(); seen = r.bottom > 0;
  };
  function tick(now) {
    if (!seen || document.hidden) { last = 0; return false; }
    const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
    if (gap > 30 && gap < 200) { if (slow < 2 && ++bad > 30) { slow++; bad = 0; measure(); } } else bad = Math.max(0, bad - 1);
    const f = 1 - Math.exp(-dt * 9), g = 1 - Math.exp(-dt * 4), moving = Math.abs(want - cur) > .0004 || Math.abs(tx - mx) + Math.abs(ty - my) > .002 || sent.length || come || (cur < .3 && !calm.matches);
    cur = calm.matches || Math.abs(want - cur) < .0004 ? want : cur + (want - cur) * f; mx += (tx - mx) * g; my += (ty - my) * g;
    if (come) { if (Math.abs(want - come.leg) > .12) come.at -= dt * 5; if (now / 1000 - come.at >= COME) { come = null; page.remove("arrives", "handed", "comes"); cur = want; } } // whoever scrolls on does not have to wait
    if (moving || dirty) { dirty = false; draw(now); }
    if (!moving) last = 0; return moving;
  }
  const go = loop(tick), wake = () => { dirty = true; if (root.classList.contains("is-ready")) go(); };
  addEventListener("scroll", () => { scrolled(); if (seen) wake(); }, { passive: true }); document.addEventListener("visibilitychange", wake); addEventListener("resize", measure);
  new ResizeObserver(measure).observe(canvas); new ResizeObserver(measure).observe(root);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) root.addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; wake(); });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); page.remove("gl", "arrives", "handed", "comes"); });
  if (page.contains("arrives")) come = { leg: location.hash === "#windows" ? 2 : 1, at: Infinity, handed }; // decided in the head of the page, before anything shows
  addEventListener("paperfold:download", e => { if (!calm.matches) sent.push({ pc: e.detail === "windows", at: performance.now() / 1000 }); wake(); });

  measure(); cur = want;
  const { sheets, screens } = root.dataset;
  Promise.all([desk.ready, ...[["cover", sheets], ["map", sheets]].map(([k, d]) => load(`${d}/${k}.webp`).then(im => {
    if (k === "cover") { tex.phoneCover = spread(im, GLASS.phone, LAND.phone, 640); tex.pcCover = spread(im, GLASS.pc, LAND.pc, 560); } else tex.pcMap = spread(im, GLASS.pc, LAND.pc, 560);
    tex[k] = texture(im);
  }))]).then(() => {
    born = performance.now(); if (come) { come.at = born / 1000 + .03; page.add("comes"); } root.classList.add("is-ready"); wake();
    return Promise.all([["phone", "home-light"], ["pc", "pc-window"]].map(([k, f]) => load(`${screens}/${f}.webp`).then(im => { tex[k] = texture(im); wake(); })));
  }).then(() => { tex.all = true; }).catch(() => page.remove("gl", "arrives", "handed", "comes"));
  window.__flight = { still(at, sec = 9, since = 99, launch, arrive) { cur = want = at; born = (sec - since) * 1000; come = arrive ? { leg: arrive.leg, at: sec - arrive.t, handed: true } : null; sent = launch && launch.t !== undefined ? [{ pc: launch.pc, at: sec - launch.t }] : []; return draw(sec * 1000); }, ready: () => !!tex.all, marks: () => marks, COME };
})();
