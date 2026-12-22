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
      for (const side of [1, -1]) for (let i = 1; i < up.length - 1; i++) for (const j of side > 0 ? [0, i, i + 1] : [0, i + 1, i])
        out.push(.5 + side * flat[j][0] / w, 1 - flat[j][1] / h, side * up[j][0], up[j][1] + h / 2, up[j][2], side * n[0] / l, n[1] / l, n[2] / l);
    }
    return new Float32Array(out);
  };
  PaperGL.plane = plane;
})();
