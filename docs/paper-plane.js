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

  // A flap that is being turned over is not a board either: whoever folds it pulls at its tip, so the tip leads and the flap arches.
  // The arch keeps every length along the paper. It is gone when the flap lies down, at either end of the turn.
  const curled = (angle, turn, reach, most) => {
    const c = Math.cos(angle), s = Math.sin(angle), arch = most * Math.sin(turn), k = arch / reach, t0 = turn - arch / 2, spin = (d, z, t) => [d * Math.cos(t) - z * Math.sin(t), d * Math.sin(t) + z * Math.cos(t)];
    const put = (u, d, z) => [s * u + c * d, -c * u + s * d, z];
    return (p, n) => {
      const u = p[0] * s - p[1] * c, d = p[0] * c + p[1] * s, on = clamp(d / reach) * reach, t = t0 + k * on, [dz, zz] = spin(d - on, p[2], t);
      const far = k > 1e-4 ? (Math.sin(t) - Math.sin(t0)) / k : on * Math.cos(t0), high = k > 1e-4 ? (Math.cos(t0) - Math.cos(t)) / k : on * Math.sin(t0), m = spin(n[0] * c + n[1] * s, n[2], t);
      return [put(u, far + dz, high + zz), put(n[0] * s - n[1] * c, m[0], m[1])];
    };
  };
  const stiff = f => (p, n) => [f(p), f(n)];
  const slices = (polys, value, step, count) => { // cut along evenly spaced lines
    for (let i = 1; i < count; i++) polys = polys.flatMap(poly => {
      const lo = [], hi = [], at = i * step; poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], a = value(p) - at, b = value(q) - at; if (a <= 0) lo.push(p); if (a >= 0) hi.push(p); if (a * b < -1e-12) { const m = p.map((v, j) => v + (q[j] - v) * a / (a - b)); lo.push(m); hi.push(m); } });
      return [lo, hi].filter(p => p.length > 2);
    });
    return polys;
  };
  const beyond = angle => ([x, d]) => x * Math.cos(angle) - d * Math.sin(angle), FIRST = .52, NEXT = .46; // how far a flap reaches from its crease

  // fold: 0 is a flat sheet, 1 a dart that flies along +y with its keel towards -z. flex: how much the wings give, in degrees.
  const plane = ([w, h], fold, flex = 0) => {
    const part = (a, b) => ease(clamp((fold - a) / (b - a)));
    const t1 = 179.3 * RAD * part(0, .36), q = part(.3, .64), t2 = 178.8 * RAD * q, k = part(.6, 1);
    const first = curled(CORNER, t1, FIRST, .95), second = curled(SECOND, t2, NEXT, .7), over = stiff(about(SECOND, t2)), back = stiff(about(2 * CORNER - SECOND, -t2));
    const keel = stiff(about(0, 70 * RAD * k)), wing = stiff(about(KEEL, (flex - 62) * RAD * k)), out = [], round1 = Math.sin(t1) > .002, round2 = Math.sin(t2) > .002;
    for (const [a, b, layer, inner] of facets) {
      let flats = [wedge(w / 2, h, a, b)];
      if (layer > 1 && round1) flats = slices(flats, beyond(CORNER), FIRST / 9, 9);
      if (layer && layer < 3 && round2) flats = slices(flats, layer === 1 ? beyond(SECOND) : p => -beyond(2 * CORNER - SECOND)(p), NEXT / 8, 8);
      for (const flat of flats) {
        const up = flat.map(([x, d]) => {
          let v = [[x, -d, 0], [0, 0, 1]]; if (layer === 3) v = back(...v); if (layer > 1) v = first(...v); if (layer) v = (layer === 3 ? over : second)(...v);
          if (!inner) v = wing(...v); return keel(...v);
        });
        // a corner: place on the sheet, position, normal
        const whole = up.map(([p, n], i) => [flat[i][0] / w, 1 - flat[i][1] / h, p[0], p[1] + h / 2, p[2], ...n]);
        for (const piece of k > .001 && !inner ? strips(whole) : [whole]) {
          const c = piece.map(p => { const a = Math.max(0, p[2]), slope = inner ? 0 : k * (bow(a + .01) - bow(a - .01)) / .02, m = [p[5] - p[7] * slope, p[6], p[7]], r = Math.hypot(...m) || 1; return [p[0], p[1], p[2], p[3], p[4] + (inner ? 0 : k * bow(a)), m[0] / r, m[1] / r, m[2] / r]; });
          for (const side of [1, -1]) for (let i = 1; i < c.length - 1; i++) for (const p of side > 0 ? [c[0], c[i], c[i + 1]] : [c[0], c[i + 1], c[i]]) out.push(.5 + side * p[0], p[1], side * p[2], p[3], p[4], side * p[5], p[6], p[7]);
        }
      }
    }
    return new Float32Array(out);
  };
  PaperGL.plane = plane;

  // From one page to the next. The home page ends on this picture and the download page begins on it: the dart in the middle of the
  // stage, the table empty. On a narrow screen the stage of the download page is only a window at the top (as in download.css).
  const NARROW = matchMedia("(max-width: 1000px) and (min-height: 480px), (max-aspect-ratio: 1)");
  PaperGL.relay = { key: "paperfold:relay", sun: [-.5, .1, 1.15], part: () => NARROW.matches ? .43 : 1, // `asp` is the shape of that stage
    at: asp => ({ cam: { tilt: .5, zoom: clamp(asp / 1.5, .88, 1), turn: 0, ox: 0, oy: 0, x: 0, y: 0 }, dart: { x: -.05, y: 0, z: 1.15, rx: .06, ry: -.12, rz: -1.12, s: 1.2 } }) };
})();
