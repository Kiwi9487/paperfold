// The password beat: the cover of the finished book is cut into rings, and every character typed on the phone turns one of them.
// Locked, the printed lines run like the bolts of a safe; turned back, the print is whole again and the cuts are gone.
// Nothing is added to the book, and the title above stays as it is.
// A pure function of the scroll, so it can be scrubbed both ways. Drawn by paper-gl.js, placed by paper-scene.js.
// Lengths are in widths of the book, which is 1 wide and 1.414 high.
(() => {
  "use strict";
  if (!window.PaperGL) return;
  const { clamp, lerp, soft, mul, model, net } = PaperGL, TURN = Math.PI * 2;
  const part = (w, from, to) => soft(clamp((w - from) / (to - from)));

  /* ---------- the times, in screens of scrolling ---------- */
  const LOCKED = 5.9, FROM = 5.2, TO = 6.36;
  // `up`: how far the rings stand out of the cover; `turned`: each ring, from the outside in; `typed`: characters on the phone.
  const START = 5.42, EACH = .075, clock = w => w < LOCKED ? { up: part(w, FROM, 5.48), turned: RINGS.map((_, i) => part(w, START + i * EACH, START + i * EACH + .26)), key: part(w, 5.76, 5.87), typed: (w - START - .02) / EACH }
    : { up: 1 - part(w, 6.14, TO), turned: RINGS.map((_, i) => 1 - part(w, 6.0 + (3 - i) * .012, 6.26 + (3 - i) * .012)), key: 1 - part(w, 5.98, 6.08), typed: 9 };

  /* ---------- the rings ---------- */
  const AT = [.03, -.3], RINGS = [[.345, 90], [.268, -90], [.19, 90], [.112, -90]].map(([r, deg]) => ({ r, angle: deg / 360 * TURN })); // outer radius, how far it turns
  const STEP = .011, CUT = .0036;
  // Around the ring: up its side, and across to the next cut. The print keeps its place on the paper, the paper turns.
  const ring = (i, up, angle) => {
    const { r } = RINGS[i], inner = RINGS[i + 1] ? RINGS[i + 1].r : 0, out = r - CUT * up, high = STEP * up, line = [[out, 0], [out, high - .0012 * up], [out - .0012, high], [(out + inner) / 2, high], [inner, high]];
    return net(96, 4, (u, v) => { const t = u * TURN, [q, z] = line[Math.round(v * 4)], a = Math.cos(t) * q, b = Math.sin(t) * q; return [AT[0] + a + .5, (AT[1] + b) / 1.414 + .5, Math.cos(t + angle) * q, Math.sin(t + angle) * q, z]; });
  };
  const bed = net(96, 1, (u, v) => [u, v, Math.cos(u * TURN) * RINGS[0].r * (1 - v), Math.sin(u * TURN) * RINGS[0].r * (1 - v), 0]);

  const key = (() => { // a keyhole, from its top down: how far below the middle, and half its width
    const rows = [], R = .021; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2.62; rows.push([.012 + Math.cos(a) * R, Math.sin(a) * R]); } rows.push([-.044, .0185]);
    return net(1, rows.length - 1, (u, v) => { const [y, x] = rows[Math.round(v * (rows.length - 1))]; return [u, v, (.5 - u) * 2 * Math.max(x, .0004), y, 0]; });
  })();

  const create = desk => {
    const { white } = desk, kept = {}, keep = (name, key, make) => { const k = kept[name]; return k && k.key === key ? k.mesh : (kept[name] = { key, mesh: make() }).mesh; }; // what has not moved is not worked out again
    // `o` is the pose of the cover, `print` its picture, `w` the scroll, `g` the phone.
    const draw = (w, o, print, g) => {
      const list = [], k = clock(w), put = (id, m, more) => list.push({ id, m, size: [1, 1.414], bend: [0, 0, 0, 0], a: white, kind: 0, gloss: .5, alpha: 1, r: 0, ...more });
      if (w > FROM && w < TO) {
        const frame = mul(model(o.x, o.y, o.z, 0, 0, o.rz, o.s), model(AT[0], AT[1], .0012, 0, 0, 0, 1));
        put("dial", frame, { mesh: bed, color: [.2, .12, .09], gloss: 0 }); // what the cuts let through
        RINGS.forEach((_, i) => { const angle = RINGS[i].angle * k.turned[i], z = .0008 + i * STEP * k.up; put("dial", mul(frame, model(0, 0, z, 0, 0, 0, 1)), { mesh: keep("ring" + i, `${angle} ${k.up}`, () => ring(i, k.up, angle)), a: print, kind: 1 }); });
        if (k.key > 0) put("dial", mul(frame, mul(model(0, 0, .0016 + 4 * STEP * k.up, 0, 0, 0, 1), new Float32Array([k.key, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))), { mesh: key, color: [1, .984, .957] }); // it opens like an eye
      }
      // what is typed on the phone: one dot for every ring, in both fields
      if (g && w > START && w < 6.4) {
        const px = .94 / 960, py = 2.045 / 2133, glass = model(g.x, g.y, g.z + .101 * g.s, 0, 0, g.rz, g.s), fade = 1 - part(w, 6.02, 6.16), flat = (x, y, ww, h, z, color, r, alpha) => put("phone", mul(glass, model((x - 480) * px, (1066.5 - y) * py, z, 0, 0, 0, 1)), { size: [ww * px, h * py], color, r, alpha: alpha * fade, glow: 1, gloss: .25 });
        if (fade > 0) for (const y of [1565, 1738]) { flat(330, y, 500, 66, .0012, [1, .984, .949], .012, clamp(k.typed * 3)); RINGS.forEach((_, i) => { const a = clamp((k.typed - i) * 2), d = 21 * (.5 + .5 * a); if (a > 0) flat(104 + i * 36, y, d, d * px / py, .0022, [.11, .12, .1], d / 2 * px * .98, a); }); }
      }
      return list;
    };
    return { draw };
  };
  window.PaperLock = { create, LOCKED };
})();
