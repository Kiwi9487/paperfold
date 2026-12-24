// The password beat: the finished file is wrapped in patterned paper, a ribbon is threaded through a lock, the code is set and the lock shuts.
// Everything is a pure function of the scroll, so it can be scrubbed both ways. Drawn by paper-gl.js, placed by paper-scene.js.
// Lengths are in widths of the file: the parcel is 1 wide and 1.414 high. Every layer has a height of its own, so nothing touches.
(() => {
  "use strict";
  if (!window.PaperGL) return;
  const { clamp, lerp, soft, mul, model, net, VIEW } = PaperGL;
  const AIR = .014, X = .5 + AIR, Y = .707 + AIR, EDGE = .16, EXTENT = [2 * (X + EDGE), 2 * (Y + EDGE)]; // the print covers the top and the four sides
  const part = (w, from, to) => soft(clamp((w - from) / (to - from)));

  const smooth = (w, from, to) => { const t = clamp((w - from) / (to - from)); return t * t * t * (10 + t * (6 * t - 15)); }; // for what comes and goes through the air

  /* ---------- the times, in screens of scrolling ---------- */
  // `gone`: how far the wrapping lies beside the scene; the flaps, the lock, the ribbon, the four wheels and the shackle follow.
  const LAID = 5.45, LOCKED = 6.9, OPENED = 7.65;
  const clock = w => w < LOCKED ? {
    away: 1 - part(w, 4.82, 5.4), rest: part(w, 5.3, 5.5), sides: [part(w, 5.46, 5.76), part(w, 5.52, 5.82)], foot: part(w, 5.62, 5.94), head: part(w, 5.82, 6.18),
    air: 1 - smooth(w, 5.94, 6.44), ribbon: part(w, 6.28, 6.58), wheels: [0, 1, 2, 3].map(i => part(w, 6.48 + i * .055, 6.6 + i * .055)), shut: part(w, 6.76, 6.81), mixed: part(w, 6.8, 6.9), typed: (w - 6.5) / .055,
  } : {
    away: part(w, 7.72, 8.3), rest: 1 - part(w, 7.56, 7.7), sides: [1 - part(w, 7.42, 7.64), 1 - part(w, 7.39, 7.61)], foot: 1 - part(w, 7.34, 7.58), head: 1 - part(w, 7.27, 7.53),
    air: smooth(w, 7.16, 7.66), ribbon: 1 - part(w, 7.1, 7.3), wheels: [1, 1, 1, 1], shut: 1 - part(w, 7.09, 7.13), mixed: 1 - part(w, 7, 7.08), typed: 9,
  };

  // The four flaps: half the width at the edge, how far they reach over the top, how much they narrow, how round the end is, and which lies on which.
  const FLAPS = { left: [Y - .004, .31, .1, .06, 0], right: [Y - .004, .31, .1, .06, 0], foot: [X - .004, .74, .26, .09, 1], head: [X - .004, .83, .62, .11, 2] };
  const width = ([half, long, narrow, round], d, inset = 0) => { const e = Math.max(0, long - inset - d), r = round - inset, cut = e < r ? r - Math.sqrt(r * r - (r - e) ** 2) : 0; return Math.max(.002, half * (1 - narrow * d / long) - inset - cut); };

  /* ---------- printed matter, drawn once ---------- */
  const drawn = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); f(g, w, h); return c; };
  // Fine engraved lines, as on a banknote. They run across all four flaps and only meet when the parcel is shut.
  const rosette = (g, cx, cy, k) => {
    const ring = (r, a, n, turn) => { g.beginPath(); for (let i = 0; i <= 480; i++) { const t = i / 480 * Math.PI * 2, q = (r + a * Math.sin(n * t + turn)) * k; g.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); } g.stroke(); };
    for (const [r, a, n, lines] of [[.335, .035, 16, 12], [.435, .042, 24, 14]]) for (let i = 0; i < lines; i++) ring(r, a, n, i / lines * Math.PI * 2);
    for (const r of [.285, .291, .386, .488, .494]) ring(r, 0, 1, 0);
  };
  const FINE = innerWidth < 700 ? 768 : 1024, outside = () => drawn(FINE, Math.round(FINE * EXTENT[1] / EXTENT[0]), (g, w, h) => {
    const k = w / EXTENT[0], f = g.createLinearGradient(w, 0, 0, h); f.addColorStop(0, "#33503f"); f.addColorStop(1, "#22362a"); g.fillStyle = f; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + .02 * k; g.strokeStyle = "#e8c9a8"; g.lineWidth = FINE / 930;
    g.globalAlpha = .2; for (let r = .53; r < 1.2; r += .022) { g.beginPath(); for (let i = 0; i <= 480; i++) { const t = i / 480 * Math.PI * 2, q = (r + .008 * Math.sin(36 * t + r * 60)) * k; g.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); } g.stroke(); }
    g.globalAlpha = .62; rosette(g, cx, cy, k);
  });
  // Each flap has a trim along its edge; the one at the foot also carries a label with the file's own name.
  const trimmed = (print, side, label) => drawn(print.width, print.height, (g, w, h) => {
    const k = w / EXTENT[0], s = FINE / 1024; g.translate(w, 0); g.scale(-1, 1); g.drawImage(print, 0, 0); // the back of a sheet is seen in a mirror
    if (side) {
      const flap = FLAPS[side], dir = side === "head" ? 1 : -1, line = inset => { g.beginPath(); for (const x of [-1, 1]) for (let i = 0; i <= 60; i++) { const d = (x < 0 ? i : 60 - i) / 60 * (flap[1] - inset), y = Y - d; g.lineTo(w / 2 + x * width(flap, d, inset) * k, h / 2 - dir * y * k); } g.stroke(); };
      g.strokeStyle = "#e8c9a8"; g.lineWidth = 3.2 * s; g.globalAlpha = .95; line(.014); g.lineWidth = 1.2 * s; g.globalAlpha = .7; line(.022); g.globalAlpha = 1;
    }
    if (!label) return;
    const [title, kind] = label, lw = .325 * k, lh = .145 * k, x = w / 2 - .408 * k, y = h / 2 + .5 * k;
    g.fillStyle = "#fbf4e8"; g.fillRect(x, y, lw, lh); g.strokeStyle = "#e4572e"; g.lineWidth = 2 * s; g.strokeRect(x + 7 * s, y + 7 * s, lw - 14 * s, lh - 14 * s);
    const fit = (text, font, size, at) => { size *= s; do g.font = font.replace("$", size); while (g.measureText(text).width > lw - 40 * s && --size > 9); g.fillText(text, x + 20 * s, y + lh * at); };
    g.fillStyle = "#1c1f19"; g.textBaseline = "alphabetic"; fit(title, '600 $px "PaperSerif", serif', 40, .5); g.fillStyle = "#c2441f"; fit(kind, '600 $px "PaperSans", "PaperHan", sans-serif', 21, .79);
  });
  const inside = () => drawn(768, Math.round(768 * EXTENT[1] / EXTENT[0]), (g, w, h) => { // the tint that keeps an envelope from being read through
    g.fillStyle = "#cdd6c6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7f967f"; g.lineWidth = 1; g.globalAlpha = .55;
    for (const s of [1, -1]) for (let y = -20; y < h + 20; y += 6) { g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, y + s * 4 * Math.sin(x / 21)); g.stroke(); }
  });
  const CELLS = 8, digits = () => drawn(128, 128 * 16, g => { // two turns of the wheel, so that no seam is ever seen
    g.fillStyle = "#1f231c"; g.fillRect(0, 0, 128, 2048); g.textAlign = "center"; g.textBaseline = "middle"; g.font = '600 92px "PaperSans", sans-serif';
    for (let i = 0; i < 16; i++) { const y = 2048 - 64 - i * 128; g.fillStyle = "#fbf1df"; g.fillText(String(i % CELLS + 1), 64, y + 6); g.fillStyle = "rgba(251,241,223,.16)"; g.fillRect(0, y + 62, 128, 3); }
  });
  const FACE = [.44, .36], face = () => drawn(704, 576, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#fbf1de"); f.addColorStop(1, "#efdfc4"); g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#c9b088"; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(20, 20, w - 40, h - 40, 60) : g.rect(20, 20, w - 40, h - 40); g.stroke();
    g.fillStyle = "#8a7450"; g.textAlign = "center"; g.font = '700 34px "PaperSans", sans-serif'; const t = "PAPERFOLD"; [...t].forEach((c, i) => g.fillText(c, w / 2 + (i - (t.length - 1) / 2) * 44, h - 66));
  });
  const weave = () => drawn(64, 512, g => { g.fillStyle = "#e4572e"; g.fillRect(0, 0, 64, 512); g.fillStyle = "#f7b49b"; g.fillRect(6, 0, 2, 512); g.fillRect(56, 0, 2, 512); g.fillStyle = "rgba(90,20,0,.10)"; for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 64, 1.5); });

  /* ---------- paper ---------- */
  // A flap hangs on one edge, climbs the side of the pile and lies down on top: `p` runs from flat on the table, 0, to shut, 1.
  // `high` is the height it comes to lie at.
  const SIDES = { head: [1, 0], foot: [-1, 0], right: [0, 1], left: [0, -1] };
  const flap = (side, p, high, base) => {
    const [sy, sx] = SIDES[side], long = FLAPS[side][1], out = sy ? Y : X, H = high - base, a = Math.PI / 2 * soft(clamp(p / .52)), b = Math.PI / 2 * soft(clamp((p - .3) / .7)), lag = .55 * Math.sin(Math.PI * clamp(p)) * Math.min(1, long / .5);
    const at = [0, .006, H * .5, H - .008, H + .006]; for (let i = 1; i <= 16; i++) at.push(H + .006 + (long - .006) * (1 - (1 - i / 16) ** 1.35));
    let r = out, z = base; const line = at.map((s, i) => { if (i) { const m = (s + at[i - 1]) / 2, d = Math.max(0, m - H), t = Math.max(0, a * clamp(m / .006) + b * clamp((m - H + .008) / .014) - lag * d / long); r += Math.cos(t) * (s - at[i - 1]); z += Math.sin(t) * (s - at[i - 1]); } return [r, z]; });
    return net(14, at.length - 1, (u, v) => {
      const j = Math.round(v * (at.length - 1)), s = at[j], d = Math.max(0, s - H);
      const w = (u - .5) * 2 * width(FLAPS[side], d), [q, h] = line[j], f = out + H - s; // f: where this point lies when the parcel is shut
      const x = sy ? sy * w : sx * q, y = sy ? sy * q : -sx * w; return [(sy ? sy * w : sx * f) / EXTENT[0] + .5, (sy ? sy * f : -sx * w) / EXTENT[1] + .5, x, y, h];
    });
  };
  // A line through corners, each of them rounded, measured so that the ribbon can run along it.
  const way = pts => {
    const out = [pts[0].slice(0, 2)];
    for (let i = 1; i < pts.length - 1; i++) { const [p, q, n] = [pts[i - 1], pts[i], pts[i + 1]], to = (a, r) => { const l = Math.hypot(a[0] - q[0], a[1] - q[1]), k = Math.min(.5, r / l); return [q[0] + (a[0] - q[0]) * k, q[1] + (a[1] - q[1]) * k]; }, a = to(p, q[2]), b = to(n, q[2]); for (let k = 0; k <= 6; k++) { const t = k / 6; out.push([0, 1].map(c => a[c] * (1 - t) ** 2 + 2 * q[c] * t * (1 - t) + b[c] * t * t)); } }
    out.push(pts[pts.length - 1].slice(0, 2)); let l = 0; const far = out.map((p, i) => l += i ? Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) : 0);
    return { length: l, at: s => { let i = 1; while (i < out.length - 1 && far[i] < s) i++; const t = clamp((s - far[i - 1]) / (far[i] - far[i - 1] || 1)); return [0, 1].map(c => lerp(out[i - 1][c], out[i][c], t)); } };
  };
  const WIDE = .06, ribbon = (path, dir, much) => { const N = 64, long = path.length * much; return net(1, N, (u, v) => { const [r, z] = path.at(long * v); return [u, 1 - v, dir * (.5 - u) * 2 * WIDE, dir * r, z]; }); };

  /* ---------- the lock ---------- */
  const LOCK = { w: .5, h: .42, y: -.05, high: .1, leg: .15, tube: .028 }; // y: its middle on the parcel
  const HEAD = LOCK.y + LOCK.h / 2, BAR = HEAD + .175, OPEN = .065; // the shackle's bar, shut, and how far it stands out while open
  const outline = (w, h, r, n = 8) => { const p = []; for (const [cx, cy, a] of [[w - r, h - r, 0], [r - w, h - r, 1], [r - w, r - h, 2], [w - r, r - h, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * Math.PI / 2; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } p.push(p[0]); return p; };
  const body = (() => {
    const { w, h, high } = LOCK, rings = [[.03, 0], [.008, .006], [0, .02], [0, high - .034], [.003, high - .018], [.011, high - .006], [.022, high - .0008], [.03, high], [.04, high], [.2, high]].map(([i, z]) => [outline(w / 2 - i, h / 2 - i, Math.max(.004, .085 - i)), z]), n = rings[0][0].length - 1;
    return net(n, rings.length - 1, (u, v) => { const [line, z] = rings[Math.round(v * (rings.length - 1))], [x, y] = line[Math.round(u * n)]; return [x / w + .5, y / h + .5, x, y, z]; });
  })();
  const shackle = (() => { // a round bar bent twice, its middle at y = 0; the legs are long enough to stay in the body when it is open
    const r = .095, t = LOCK.tube, a = LOCK.leg, pts = [[-a, -.27], [-a, -r]]; for (let i = 1; i <= 10; i++) { const q = Math.PI - i / 10 * Math.PI / 2; pts.push([-a + r + Math.cos(q) * r, -r + Math.sin(q) * r]); } for (let i = pts.length - 1; i >= 0; i--) pts.push([-pts[i][0], pts[i][1]]);
    return net(12, pts.length - 1, (u, v) => { const j = Math.round(v * (pts.length - 1)), p = pts[j], b = pts[Math.min(pts.length - 1, j + 1)], c = pts[Math.max(0, j - 1)], l = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, nx = (c[1] - b[1]) / l, ny = (b[0] - c[0]) / l, q = u * Math.PI * 2; return [u, v, p[0] - nx * Math.cos(q) * t, p[1] - ny * Math.cos(q) * t, Math.sin(q) * t]; });
  })();
  const WHEEL = .078, SUNK = .05, wheel = turn => net(1, 14, (u, v) => { // the part of a wheel that stands out of the lock; `turn` in figures
    const a = (v - .5) * 2.05, c = ((turn / CELLS) % 1 + 1) % 1 + a / (Math.PI * 2) + .5 / CELLS ; return [u, clamp((c < 0 ? c + 1 : c) / 2), (u - .5) * .086, Math.sin(a) * WHEEL, Math.cos(a) * WHEEL];
  });
  const CODE = [3, 6, 9, 4], MIXED = [2, -3, 3, -2];

  const create = (desk, label) => {
    const { texture, white } = desk, id = "lock", art = {}; let print = null;
    // The prints are drawn one by one while the page is quiet, and at the latest when they are needed.
    const todo = [["lining", inside], ["digits", digits], ["face", face], ["weave", weave], [0, () => { print = outside(); }], ["sides", () => trimmed(print)], ["foot", () => trimmed(print, "foot", label)], ["head", () => trimmed(print, "head")]];
    const next = () => { const [name, f] = todo.shift(), c = f(); if (name) art[name] = texture(c); if (!todo.length) print = null; };
    const prepare = idle => { if (todo.length) { next(); idle(() => prepare(idle)); } };
    // What has not moved since the last frame is not worked out again.
    const kept = {}, keep = (name, key, make) => { const k = kept[name]; return k && k.key === key ? k.mesh : (kept[name] = { key, mesh: make() }).mesh; };
    // `o` is where the pile lies { x, y, rz, s }, `top` the height of its cover, `w` the scroll, `g` the phone.
    const draw = (w, o, top, g) => {
      if (w <= 4.82 || w >= 8.3) return []; while (todo.length) next(); const { lining, digits, face, weave } = art, k = clock(w), list = [], frame = model(o.x + k.away * VIEW * 1.75, o.y, 0, 0, 0, o.rz, o.s);
      const put = (id, m, more) => list.push({ id, m, size: [1, 1], bend: [0, 0, 0, 0], a: white, kind: 0, gloss: .3, alpha: id === "lock" ? clamp((.84 - k.air) * 7) : 1, r: 0, ...more });
      const base = .006 / o.s, high = i => top / o.s + .012 + i * .006, paper = (mesh, back) => put("wrap", frame, { mesh, size: EXTENT, a: lining, back, kind: 1, gloss: .35, glow: .4 }), rest = p => Math.max(p, .055 * k.rest);
      paper(keep("base", base, () => net(1, 1, (u, v) => [(u - .5) * 2 * X / EXTENT[0] + .5, (v - .5) * 2 * Y / EXTENT[1] + .5, (u - .5) * 2 * X, (v - .5) * 2 * Y, base])), art.sides);
      for (const [side, p, i] of [["left", k.sides[0], 0], ["right", k.sides[1], 0], ["foot", k.foot, 1], ["head", k.head, 2]]) paper(keep(side, `${rest(p)} ${high(i)}`, () => flap(side, rest(p), high(i), base)), art[side] || art.sides);
      // the ribbon comes up from under the parcel; from the head it goes over the bar of the lock, through it and under the body
      const over = high(2) + .008, seat = over + .014, open = OPEN * (1 - k.shut), bar = BAR + open, crest = seat + LOCK.high / 2 + LOCK.tube + .024;
      if (k.ribbon > .001) {
        const more = { size: [2 * WIDE, 1], a: weave, kind: 1, gloss: .8 }, edge = Y + .008, key = `${k.ribbon} ${open} ${over}`;
        put("ribbon", frame, { ...more, mesh: keep("upper", key, () => ribbon(way([[edge, .002], [edge, over, .02], [bar + .17, over, .05], [bar, crest, .04], [bar - .16, over, .05], [LOCK.y + .02, over]]), 1, k.ribbon)) });
        put("ribbon", frame, { ...more, mesh: keep("lower", key, () => ribbon(way([[edge, .002], [edge, over, .02], [-LOCK.y + .02, over]]), -1, k.ribbon)) });
      }
      if (k.air < .999) {
        const q = k.air, at = mul(frame, model(q * .25, q * 2.3, seat + 1.05 * q * (1.6 - .6 * q), -q * .7, q * .3, q * .7, 1)), y = LOCK.y, up = LOCK.high;
        put(id, mul(at, model(0, bar, up / 2, 0, 0, 0, 1)), { mesh: shackle, color: [.80, .62, .36], gloss: 3.2 });
        put(id, mul(at, model(0, y, 0, 0, 0, 0, 1)), { mesh: body, size: [LOCK.w, LOCK.h], color: [.95, .89, .78], gloss: 1.2 });
        put(id, mul(at, model(0, y, up + .0009, 0, 0, 0, 1)), { size: FACE, a: face, kind: 1, gloss: .8, r: .055 });
        put(id, mul(at, model(0, y + .015, up + .0018, 0, 0, 0, 1)), { size: [.408, .15], color: [.07, .08, .065], gloss: 0, r: .03 });
        for (const x of [-1, 1]) put(id, mul(at, model(x * .2125, y + .015, up + .0026, 0, 0, 0, 1)), { size: [.016, .01], color: [.894, .341, .18], gloss: 0, r: .004 });
        CODE.forEach((c, i) => { const turn = c * k.wheels[i] + MIXED[i] * k.mixed; put(id, mul(at, model((i - 1.5) * .094, y + .015, up - SUNK, 0, 0, 0, 1)), { mesh: keep("wheel" + i, turn, () => wheel(turn)), size: [.086, .16], a: digits, kind: 1, gloss: 1.4 }); });
      }
      // what is typed on the phone: one dot for every wheel, in both fields
      if (g && w > 6.5 && w < 7.75) {
        const px = .94 / 960, py = 2.045 / 2133, face = model(g.x, g.y, g.z + .101 * g.s, 0, 0, g.rz, g.s), fade = 1 - part(w, 7.5, 7.7), flat = (x, y, ww, h, z, color, r, alpha) => put("phone", mul(face, model((x - 480) * px, (1066.5 - y) * py, z, 0, 0, 0, 1)), { size: [ww * px, h * py], color, r, alpha: alpha * fade, glow: 1, gloss: .25 });
        [1565, 1738].forEach((y, n) => { const t = k.typed - n * .5; flat(330, y, 500, 66, .0012, [1, .984, .949], .012, clamp(t * 3)); for (let i = 0; i < 4; i++) { const a = clamp((t - i) * 3); if (a > 0) flat(104 + i * 36, y, 21 * (.5 + .5 * a), 21 * (.5 + .5 * a) * px / py, .0022, [.11, .12, .1], 10.5 * (.5 + .5 * a) * px * .98, a); } });
      }
      return list;
    };
    return { draw, prepare };
  };
  window.PaperParcel = { create, LAID, LOCKED, OPENED };
})();
