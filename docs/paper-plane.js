// A sheet of paper that folds into a dart, crease by crease. Used where the page hands the app over.
// The sheet is cut along its creases into flat facets; every facet is carried by the folds it hangs on,
// so nothing is stretched and the layers keep a hair of air between them.
(() => {
  "use strict";
  if (!window.PaperGL) return;
  const { clamp, ease } = PaperGL, RAD = Math.PI / 180;
  const CORNER = 46 * RAD, SECOND = 24 * RAD, KEEL = 7.5 * RAD; // creases, as angles from the middle of the sheet at its nose

  // Rotation about a crease through the nose; positive lifts what lies outside of it.
  const about = (angle, turn) => {
    const x = Math.sin(angle), y = -Math.cos(angle), c = Math.cos(turn), s = Math.sin(turn), k = 1 - c;
    return p => { const d = (p[0] * x + p[1] * y) * k; return [p[0] * c + y * p[2] * s + x * d, p[1] * c - x * p[2] * s + y * d, p[2] * c + (x * p[1] - y * p[0]) * s]; };
  };
  // The part of the half sheet between two creases.
  const wedge = (w, h, a, b) => {
    const reach = t => { const s = Math.sin(t), c = Math.cos(t), r = Math.min(s > 1e-6 ? w / s : 9, c > 1e-6 ? h / c : 9); return [s * r, c * r]; };
    const corner = Math.atan2(w, h), out = [[0, 0], reach(a)]; if (a < corner - 1e-6 && b > corner + 1e-6) out.push([w, h]); out.push(reach(b)); return out;
  };
  const facets = [ // from, to, layer, inside the keel
    [0, KEEL, 0, 1], [KEEL, SECOND, 0, 0], [SECOND, 2 * SECOND - KEEL, 1, 0], [2 * SECOND - KEEL, CORNER, 1, 1],
    [CORNER, 2 * CORNER - 2 * SECOND + KEEL, 2, 1], [2 * CORNER - 2 * SECOND + KEEL, 2 * CORNER - SECOND, 2, 0], [2 * CORNER - SECOND, 2 * CORNER - KEEL, 3, 0], [2 * CORNER - KEEL, 90 * RAD, 3, 1],
  ];

  // Real wings are not boards: they arch a little from the keel to the tip. The rise depends only on the distance from
  // the middle and runs straight between a few fixed lines along which every layer is cut, so the layers never touch.
  const LINES = [.05, .1, .15, .2, .25, .3, .35, .4, .46, .54, .8], bow = a => a > .05 ? .5 * (a - .05) * (1 - 1.25 * (a - .05)) : 0;
  const strips = pts => { // cut a facet along those lines, on one side of the keel
    const out = []; let rest = pts;
    const split = (poly, at) => { const lo = [], hi = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = p[2] - at, b = q[2] - at; (a <= 0 ? lo : hi).push(p); if (a * b < 0) { const m = p.map((v, k) => v + (q[k] - v) * a / (a - b)); lo.push(m); hi.push(m); } }); return [lo, hi]; };
    for (const at of LINES) { const [lo, hi] = split(rest, at); if (lo.length > 2) out.push(lo); rest = hi; if (rest.length < 3) return out; }
    out.push(rest); return out;
  };

  // fold: 0 is a flat sheet, 1 a dart that flies along +y with its keel towards -z.
  const plane = ([w, h], fold) => {
    const part = (a, b) => ease(clamp((fold - a) / (b - a)));
    const first = about(CORNER, 179.3 * RAD * part(0, .36)), q = part(.3, .64), second = about(SECOND, 178.8 * RAD * q), back = about(2 * CORNER - SECOND, -178.8 * RAD * q);
    const k = part(.6, 1), keel = about(0, 70 * RAD * k), wing = about(KEEL, -62 * RAD * k), out = [];
    for (const [a, b, layer, inner] of facets) {
      const flat = wedge(w / 2, h, a, b), up = flat.map(([x, d]) => {
        let p = [x, -d, 0]; if (layer === 3) p = back(p); if (layer > 1) p = first(p); if (layer) p = second(p);
        if (!inner) p = wing(p); return keel(p);
      });
      const [A, B, C] = [up[0], up[1], up[up.length - 1]], e = [0, 1, 2].map(i => B[i] - A[i]), f = [0, 1, 2].map(i => C[i] - A[i]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
      // a corner: place on the sheet, position
      const whole = up.map((p, i) => [flat[i][0] / w, 1 - flat[i][1] / h, p[0], p[1] + h / 2, p[2]]);
      for (const piece of k > .001 && !inner ? strips(whole) : [whole]) {
        const c = piece.map(p => { const a = Math.max(0, p[2]), slope = inner ? 0 : k * (bow(a + .01) - bow(a - .01)) / .02, m = [n[0] / l - n[2] / l * slope, n[1] / l, n[2] / l], r = Math.hypot(...m); return [p[0], p[1], p[2], p[3], p[4] + (inner ? 0 : k * bow(a)), m[0] / r, m[1] / r, m[2] / r]; });
        for (const side of [1, -1]) for (let i = 1; i < c.length - 1; i++) for (const p of side > 0 ? [c[0], c[i], c[i + 1]] : [c[0], c[i + 1], c[i]]) out.push(.5 + side * p[0], p[1], side * p[2], p[3], p[4], side * p[5], p[6], p[7]);
      }
    }
    return new Float32Array(out);
  };
  PaperGL.plane = plane;
})();
