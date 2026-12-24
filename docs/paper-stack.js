// Paper cannot pass through paper: how high every sheet has to lie, worked out without any drawing.
// The scenes use it directly, and the desk of the home page also runs this same file as a worker, so that the thousands
// of positions along the scroll are worked out beside the page and never in its way.
(() => {
  "use strict";
  const model = (x, y, z, rx, ry, rz, s, o = new Float32Array(16)) => {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    o[0] = e * c * s; o[1] = f * c * s; o[2] = -d * s; o[3] = 0; o[4] = (e * d * b - f * a) * s; o[5] = (f * d * b + e * a) * s; o[6] = c * b * s; o[7] = 0;
    o[8] = (e * d * a + f * b) * s; o[9] = (f * d * a - e * b) * s; o[10] = c * a * s; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  // For everything that follows the scroll: half the rush of `ease`, so a slow scroll gives a slow, even movement.
  const soft = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 4);

  // `items` are ordered from the table up; each one is lifted just enough to clear everything below it.
  // The clearance fades out beside a sheet instead of stopping at its edge, so lifts stay smooth.
  // An item is a pose { x, y, z, rx, ry, rz, s, k, ka, c } with a `size`; only z changes.
  const GAP = .013, SLOPE = 1.6, SX = 9, SY = 12, PTS = SX * SY;
  // The surfaces are used again for every pile: nothing here leaves anything behind to be cleaned up.
  const pool = [], blank = () => ({ m: new Float32Array(16), px: new Float64Array(PTS), py: new Float64Array(PTS), pz: new Float64Array(PTS), k: 0, c: 0, flat: true, dx: 0, dy: 0, hw: 0, hh: 0, det: 0, s0: 0, s: 0, tilt: 0, lifted: 0, x: 0, y: 0, rad: 0, top: 0, low: 0 });
  const surface = (me, o) => {
    const m = model(o.x, o.y, o.z, o.rx || 0, o.ry || 0, o.rz || 0, o.s, me.m), k = o.k || 0, c = o.c > .01 ? o.c : 0, ka = o.ka || 0, dx = Math.cos(ka), dy = Math.sin(ka), hw = o.size[0] / 2, hh = o.size[1] / 2;
    const s0 = -hw + .1 * o.size[0], flat = Math.abs(k) < .001, { px, py, pz } = me;
    let top = -Infinity, low = Infinity, n = 0;
    for (let i = 0; i < SX; i++) for (let j = 0; j < SY; j++, n++) { // points of the sheet, in the world
      const u = (i / (SX - 1) * 2 - 1) * hw, v = (j / (SY - 1) * 2 - 1) * hh; let a = u, b = v, h = 0;
      if (!flat) { const s = u * dx + v * dy, q = Math.sin(k * s) / k - s; a += dx * q; b += dy * q; h = (1 - Math.cos(k * s)) / k; }
      if (c > 0) { const t = Math.max(u - s0, 0); a = Math.min(u, s0) + Math.sin(c * t) / c; b = v; h = (1 - Math.cos(c * t)) / c; }
      px[n] = m[0] * a + m[4] * b + m[8] * h + m[12]; py[n] = m[1] * a + m[5] * b + m[9] * h + m[13]; const z = pz[n] = m[2] * a + m[6] * b + m[10] * h + m[14];
      if (z > top) top = z; if (z < low) low = z;
    }
    me.k = k; me.c = c; me.flat = flat; me.dx = dx; me.dy = dy; me.hw = hw; me.hh = hh; me.det = m[0] * m[5] - m[4] * m[1]; me.s0 = s0; me.s = o.s; me.lifted = 0; me.x = o.x; me.y = o.y;
    me.tilt = Math.abs(o.rx || 0) + Math.abs(o.ry || 0); me.rad = Math.hypot(hw, hh) * o.s + Math.abs(c) * .2; me.top = top; me.low = low; return me;
  };
  const height = (me, x, y, side) => { // of the sheet at x, y; beside the sheet it falls away (side -1) or climbs (side 1)
    const { m, k, c, flat, dx, dy, hw, hh, det, s0 } = me; let h = 0, a = 0, b = 0;
    for (let i = flat && !c ? 2 : 0; i < 3; i++) { // only a curved sheet needs a closer look
      const u = x - m[12] - m[8] * h, v = y - m[13] - m[9] * h; a = (u * m[5] - v * m[4]) / det; b = (v * m[0] - u * m[1]) / det;
      if (c > 0) { const t = clamp(c * (a - s0), 0, 1); h = (1 - Math.sqrt(1 - t * t)) / c; }
      else if (!flat) { const t = clamp(k * (a * dx + b * dy), -1, 1); h = (1 - Math.sqrt(1 - t * t)) / k; }
    }
    let px = a, py = b;
    if (c > 0) { const t = c * (a - s0); if (t > 0) px = s0 + (t < 1 ? Math.asin(t) / c : Math.PI / 2 / c + (t - 1) / c); }
    else if (!flat) { const w = a * dx + b * dy, t = k * w, s = Math.asin(clamp(t, -1, 1)) / k + (Math.abs(t) > 1 ? (t - Math.sign(t)) / k : 0); px += dx * (s - w); py += dy * (s - w); }
    const qx = clamp(px, -hw, hw), qy = clamp(py, -hh, hh); a = qx; b = qy; h = 0;
    if (!flat) { const s = qx * dx + qy * dy, q = Math.sin(k * s) / k - s; a += dx * q; b += dy * q; h = (1 - Math.cos(k * s)) / k; }
    if (c > 0) { const t = Math.max(qx - s0, 0); a = Math.min(qx, s0) + Math.sin(c * t) / c; b = qy; h = (1 - Math.cos(c * t)) / c; }
    const ex = px - qx, ey = py - qy;
    return m[2] * a + m[6] * b + m[10] * h + m[14] + me.lifted + side * SLOPE * Math.sqrt(ex * ex + ey * ey) * me.s;
  };
  const stack = (items, spare = 0) => { // `spare`: how much more room than needed
    for (let n = 0; n < items.length; n++) {
      const o = items[n], me = surface(pool[n] ||= blank(), o); let lift = Math.max(0, .004 + spare - me.low);
      for (let d = 0; d < n; d++) {
        const un = pool[d], gap = GAP + spare + Math.min(.02, (me.k + un.k) * .03 + Math.abs(me.tilt - un.tilt) * .05); // curved sheets are only sampled, so give them more air
        const reach = un.top + gap - me.low; if (reach <= lift || Math.hypot(un.x - me.x, un.y - me.y) > un.rad + me.rad + (reach - lift) / SLOPE) continue;
        for (let i = 0; i < PTS; i++) if (un.top + gap - me.pz[i] > lift) lift = Math.max(lift, height(un, me.px[i], me.py[i], -1) + gap - me.pz[i]);
        for (let i = 0; i < PTS; i++) if (un.pz[i] + gap - me.low > lift) lift = Math.max(lift, un.pz[i] + gap - height(me, un.px[i], un.py[i], 1));
      }
      if (lift > 0) { o.z += lift; me.lifted += lift; for (let i = 0; i < PTS; i++) me.pz[i] += lift; me.top += lift; }
    }
  };

  /* ---------- the desk of the home page ---------- */
  // K: every key of the scene, plain numbers; sizes: of the sheets; pile, hero: who lies on whom; still: reduced motion.
  const STEP = 1 / 60, REACH = 12, ROUNDS = 7, SPARE = .014, FAR = 2 * REACH;
  // The camera and the phone pass through their places on a curve instead of stopping at each one. Between two places the curve
  // never swings past either of them (Fritsch and Carlson), so every composition is still met exactly.
  const curve = (list, key) => {
    const names = Object.keys(list[0][key]), slope = {};
    for (const k of names) {
      const d = list.slice(1).map((b, i) => (b[key][k] - list[i][key][k]) / (b.at - list[i].at));
      slope[k] = list.map((_, i) => i && i < d.length && d[i - 1] * d[i] > 0 ? 2 / (1 / d[i - 1] + 1 / d[i]) : 0);
    }
    list.forEach((b, i) => { b[key + "Slope"] = Object.fromEntries(names.map(k => [k, slope[k][i]])); });
  };
  const along = (A, B, key, t) => {
    const o = {}, w = B.at - A.at, a = t * t * (2 * t - 3) + 1, b = t * (1 - t) * (1 - t) * w, c = t * t * (3 - 2 * t), d = t * t * (t - 1) * w;
    for (const k in A[key]) o[k] = A[key][k] * a + A[key + "Slope"][k] * b + B[key][k] * c + B[key + "Slope"][k] * d; return o;
  };

  const desk = (K, { sizes, pile, hero, still }) => {
    const n = sizes.length, all = n + 1, nth = sizes.map((_, j) => pile.indexOf(j));

    // Where everything is at a point of the scroll. `now` adds the floating of the opening, `intro` its first seconds, `mx` and `my` the mouse.
    const place = (cur, now, intro = 9, mx = 0, my = 0) => {
      let i = 0; while (i < K.length - 2 && cur >= K[i + 1].at) i++;
      const A = K[i], B = K[i + 1], raw = clamp((cur - A.at) / (B.at - A.at)), snap = raw < .5 ? 0 : 1, t = still ? snap : raw;
      const T = soft(t), live = still || now === undefined ? 0 : (A.live || 0) * (1 - T), pose = [], bound = A.bind;
      // the paper band comes on after the pile has settled, and leaves before it moves; the pile lies still before it is bound
      const own = B.band ? clamp(t / .76) : A.band ? clamp((t - .24) / .76) : B.bind ? clamp(t / .78) : t;
      for (let j = 0; !bound && j < n; j++) {
        const a = A.pose[j], b = B.pose[j], d = (j * 5 % n) / n * .22, q = still ? T : B.block ? T : B.press || B.bind ? soft(clamp(own * 1.24 - nth[j] / n * .24)) : soft(clamp(own * 1.2 - d));
        const o = { size: sizes[j], x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), z: lerp(a.z, b.z, q), rz: lerp(a.rz, b.rz, q), rx: lerp(a.rx, b.rx, q), ry: lerp(a.ry, b.ry, q), s: lerp(a.s, b.s, q), k: lerp(a.k, b.k, q), ka: lerp(a.ka, b.ka, q), c: lerp(a.c, b.c, q), a: lerp(a.a, b.a, q) };
        const mid = B.block || B.press ? 0 : Math.sin(Math.PI * q) ** 2, far = Math.hypot(a.x - b.x, a.y - b.y);
        const flight = mid * Math.min(1, far * .7);
        // in the air they bend and lean the same way, like a flock
        o.z += mid * .1; o.k += flight * .4; o.ka = lerp(o.ka, .7, flight); o.ry += flight * .08; o.rx += flight * .06;
        if (b.a < 1) o.a = 1 - soft(clamp((q - .55) / .45)); else if (a.a < 1) o.a = soft(clamp(q / .35));
        if (live > 0) {
          const w = now / 1000, p = j * 1.7;
          o.z += Math.sin(w * .7 + p) * .07 * live; o.rx += Math.sin(w * .52 + p) * .055 * live; o.ry += Math.cos(w * .43 + p * 1.3) * .06 * live; o.rz += Math.sin(w * .31 + p) * .018 * live;
          o.k += Math.sin(w * .8 + p) * .07 * live; o.x += mx * o.z * .1 * live; o.y += my * o.z * .08 * live;
          const e = out(clamp((intro - .06 - (j * 7 % n) * .055) / 1.5));
          if (e < 1) { o.z += (1 - e) * 2.2; o.x *= 1 + (1 - e) * .9; o.y = o.y * (1 + (1 - e) * .9) + (1 - e) * .5; o.rz += (1 - e) * (j % 2 ? .9 : -.9); o.k += (1 - e) * .9; }
        }
        pose.push(o);
      }
      const g = { size: [1, 2.105], ...along(A, B, "phone", t) }; g.z += Math.sin(Math.PI * T) ** 2 * .12;
      // The pile gets its boards, then the book opens in the middle and two leaves turn over.
      let bk = null;
      if (B.bind) { bk = {}; const o = bound ? soft(clamp(t / .7)) : 0; for (const k in B.book) bk[k] = bound ? lerp(A.book[k], B.book[k], T) : B.book[k]; bk.open = o; bk.alpha = bound || still ? 1 : soft(clamp((t - .8) / .08)); bk.rim = bound || still ? 1 : soft(clamp((t - .86) / .14)); bk.turns = bound ? [.2, .36].map(s => still ? T : clamp((t - s) / .64)) : [0, 0]; }
      const order = bound ? [] : (cur < 2 ? hero : pile).map(j => pose[j]); order.push(g);
      return { A, B, t, T, pose, g, bk, air: B.press || B.bind ? 1 - soft(clamp((own - .7) / .3)) : B.block ? 0 : A.block ? soft(clamp(own / .22)) : 1, busy: bound ? 0 : Math.min(1, 6 * own * (1 - own)), order };
    };

    // How far each sheet must rise to clear the others, looked up a little before and after the current point,
    // so that it starts to rise early and gently instead of jumping when two sheets meet.
    // Raising one sheet can push it into the next, so the same is done again for what is left over: ROUNDS times.
    const N = Math.ceil(K[K.length - 1].at / STEP), PAD = FAR * (ROUNDS + 1), rows = () => Array.from({ length: ROUNDS + 1 }, () => []);
    const rises = rows(), peaks = rows(), sums = rows(), spots = []; // by round, then by step
    const near = (i, r) => Math.min(N + r, Math.max(-r, i)); // before the first and after the last step nothing changes any more
    const share = Array.from({ length: 2 * REACH + 1 }, (_, i) => (1 - ((i - REACH) / REACH) ** 2) ** 2), whole = share.reduce((a, b) => a + b);
    const spot = i => spots[near(i, 0) + PAD] ||= (() => { const { pose, g, busy, order } = place(near(i, 0) * STEP), list = pose.length ? [...pose, g] : [...sizes.map(() => ({ z: 0 })), g]; return { list, busy, order, z: list.map(o => o.z) }; })();
    const sum = (r, i) => { // what the first r rounds have raised each sheet by
      i = near(i, FAR * r); if (sums[r][i + PAD]) return sums[r][i + PAD]; const v = new Float64Array(all);
      if (r) { const before = sum(r - 1, i); for (let k = -REACH; k <= REACH; k++) { const p = peak(r - 1, i + k), w = share[k + REACH]; for (let j = 0; j < all; j++) v[j] += p[j] * w; } for (let j = 0; j < all; j++) v[j] = before[j] + v[j] / whole; }
      return sums[r][i + PAD] = v;
    };
    const rise = (r, i) => {
      i = near(i, FAR * r); if (rises[r][i + PAD]) return rises[r][i + PAD];
      const { list, busy, order, z } = spot(i), up = sum(r, i), v = new Float64Array(all); for (let j = 0; j < all; j++) v[j] = list[j].z = z[j] + up[j];
      stack(order, SPARE * busy); for (let j = 0; j < all; j++) v[j] = list[j].z - v[j]; return rises[r][i + PAD] = v;
    };
    const peak = (r, i) => {
      i = near(i, FAR * r + REACH); if (peaks[r][i + PAD]) return peaks[r][i + PAD];
      const v = rise(r, i).slice(); for (let k = -REACH; k <= REACH; k++) { const q = rise(r, i + k); for (let j = 0; j < all; j++) if (q[j] > v[j]) v[j] = q[j]; } return peaks[r][i + PAD] = v;
    };
    const eased = at => {
      const f = at / STEP, v = new Float64Array(all), s = new Float64Array(all);
      for (let r = 0; r < ROUNDS; r++) {
        let sum = 0; s.fill(0);
        for (let i = Math.ceil(f - REACH); i <= f + REACH; i++) { const u = (i - f) / REACH, w = (1 - u * u) ** 2; if (w <= 0) continue; sum += w; const p = peak(r, i); for (let j = 0; j < all; j++) s[j] += p[j] * w; }
        for (let j = 0; j < all; j++) v[j] += s[j] / sum;
      }
      return v;
    };
    // Handing results over: the peaks of the steps `from` to `to`, in one row of numbers.
    const pack = (from, to) => { const v = new Float64Array((to - from + 1) * ROUNDS * all); let n = 0; for (let i = from; i <= to; i++) for (let r = 0; r < ROUNDS; r++, n += all) v.set(peak(r, i), n); return v; };
    const unpack = (from, to, v) => { let n = 0; for (let i = from; i <= to; i++) for (let r = 0; r < ROUNDS; r++, n += all) peaks[r][i + PAD] ||= v.subarray(n, n + all); };
    const known = at => { const f = Math.round(at / STEP); for (let i = f - REACH - 1; i <= f + REACH + 1; i++) if (!peaks[ROUNDS - 1][near(i, REACH) + PAD]) return false; return true; };
    return { place, eased, pack, unpack, known, first: -REACH, last: N + REACH, step: at => Math.round(at / STEP) };
  };

  if (typeof document !== "undefined") { self.PaperStack = { model, clamp, lerp, soft, out, stack, desk, curve, along, file: document.currentScript && document.currentScript.src }; return; }
  // As a worker: what comes next in the scroll first, then the way back to the beginning. A new question ends the old one.
  let asked = 0;
  self.onmessage = ({ data: { id, K, setup, at } }) => {
    asked = id; const d = desk(K, setup), start = d.step(at), PART = 20, parts = [[Math.max(d.first, start - REACH - 1), Math.min(d.last, start + REACH + 1)]];
    for (let i = parts[0][1] + 1; i <= d.last; i += PART) parts.push([i, Math.min(d.last, i + PART - 1)]);
    for (let i = parts[0][0] - 1; i >= d.first; i -= PART) parts.push([Math.max(d.first, i - PART + 1), i]);
    const next = () => { if (asked !== id || !parts.length) return; const [from, to] = parts.shift(), v = d.pack(from, to); self.postMessage({ id, from, to, v }, [v.buffer]); setTimeout(next); };
    next();
  };
})();
