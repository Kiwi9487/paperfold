// The desk: one set of paper sheets that acts out every tool as the page scrolls.
// Drawn by paper-gl.js. The scene is a pure function of (scroll position, time),
// so it can be scrubbed both ways and drawn as a still for reduced motion.
(() => {
  "use strict";
  const root = document.querySelector("[data-desk]");
  if (!root) return;
  const canvas = root.querySelector("canvas");
  const beats = [...root.querySelectorAll("[data-beat]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), roomy = matchMedia("(min-width: 1001px) and (min-height: 560px) and (min-aspect-ratio: 1/1)"); // the same line as in home.css
  const desk = window.PaperGL && PaperGL.create(canvas);
  if (!desk) { document.documentElement.classList.remove("gl"); return; }
  const { light, load, phone, book, stack, model, clamp, lerp, soft, out, glide, VIEW } = PaperGL, { texture, white } = desk;
  const SUN = light([-.42, .62, 1.15]);

  /* ---------- sheets ---------- */
  // size in desk units; an A4 page is 1 x 1.414
  const A4 = [1, 1.414];
  const sheets = [
    ["cover", A4, .5], ["chapter", A4, 0], ["math", A4, 0], ["toc", A4, 0], ["map", A4, .1], ["fern", A4, 0],
    ["sky", A4, .25], ["score", A4, 0], ["sea", [.78, 1.097], 1], ["hills", [1.097, .78], 1], ["arches", [1.097, .78], 1], ["receipt", [.44, .88], 0],
  ].map(([name, size, gloss]) => ({ name, size, gloss }));
  const [COVER, CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE, SEA, HILLS, ARCHES, RECEIPT] = sheets.keys();
  const screens = ["home-light", "split", "bind", "compress", "password", "works"];

  // A pose: x y z, turn (rz), lean (rx), roll (ry), scale, bend, bend direction, opacity
  const P = (x, y, z, rz = 0, o = {}) => ({ x, y, z, rz, rx: 0, ry: 0, s: 1, k: 0, ka: .6, c: 0, a: 1, ...o });

  // Hero positions are fractions of the half view, so they follow the window's shape.
  const WIDE = {
    [COVER]: [.34, .30, 1.05, .13, 1.2, .16, .7], [SEA]: [.70, .47, .62, -.1, 1.28, .22, 2.2], [CHAPTER]: [.60, -.46, .8, .1, 1.22, .3, .4],
    [MAP]: [.98, -.36, .4, -.2, 1.2, .25, 2.4], [SKY]: [1.0, .80, .28, .2, 1.15, .2, .8], [HILLS]: [.10, .93, .5, -.16, 1.1, .3, 1.2],
    [FERN]: [.22, -.98, .45, -.24, 1.05, .28, .9], [RECEIPT]: [.36, -.50, 1.5, -.3, 1.05, .55, 1.57], [SCORE]: [-.40, 1.16, .3, .12, 1.05, .2, .5],
    [ARCHES]: [.76, -1.02, 1.25, .2, 1.05, .25, 1], [MATH]: [-.70, -1.42, .3, -.18, 1.05, .2, 2.2], [TOC]: [-.18, -1.36, .5, .16, 1.0, .2, .6],
  };
  const TALL = {
    [COVER]: [-.36, .46, 1, -.1, .88, .16, .7], [SEA]: [.50, .62, .7, .12, .98, .22, 2.2], [CHAPTER]: [.56, .16, .9, -.09, .8, .3, .4],
    [MAP]: [-.98, .10, .5, .2, .84, .25, 2.4], [SKY]: [1.0, 1.02, .3, -.2, .9, .2, .8], [HILLS]: [-.1, .98, .5, .1, .9, .3, 1.2],
    [FERN]: [1.25, .34, .4, .2, .8, .28, .9], [RECEIPT]: [-.12, .16, 1.4, .24, .72, .55, 1.57], [SCORE]: [-1.05, .9, .3, .24, .86, .2, .5],
    [ARCHES]: [-.9, -1.5, .5, -.14, .8, .2, 1], [MATH]: [1.2, -1.6, .4, .2, .8, .2, 2.2], [TOC]: [.3, -1.65, .3, -.1, .8, .2, .6],
  };
  // The pile from the table up; the hand of cards at the end is dealt from it in the same order.
  const PILE = [SCORE, SKY, MAP, FERN, CHAPTER, MATH, TOC, HILLS, SEA, ARCHES, RECEIPT, COVER];
  const CLOTH = [36, 55, 44].map(v => v / 255);
  const THICK = .02 + 11 * .013 + .005; // a pile of twelve sheets, with the boards
  const GONE = P(0, -.1, .01, 0, { s: .62, a: 0 });

  // Every key: where the sheets, the phone and the camera are. `at` is in screens of scrolling.
  function keys(asp) {
    const tall = asp < 1, hw = VIEW / 2 * asp, hh = VIEW / 2, H = tall ? TALL : WIDE;
    const ph = (x, y, rz, s = 1, z = .02) => ({ x, y, z, rz, s });
    const each = f => sheets.map((_, i) => f(i));
    const pile = i => PILE.indexOf(i);
    const quarter = i => i === HILLS || i === ARCHES ? Math.PI / 2 : 0; // landscape prints lie sideways in a pile
    // offsets move the whole desk beside (wide) or above (tall) the words
    const cam = (tilt, zoom = 1, turn = 0) => tall ? { tilt, zoom: zoom * .60, turn, ox: 0, oy: .30 } : { tilt, zoom: zoom * .9 * Math.min(1, asp / 1.55), turn, ox: .33, oy: 0 };
    const fan = [CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE, COVER];
    const photos = [HILLS, SEA, ARCHES, RECEIPT];
    const list = [
      { at: 0, cam: { tilt: 0, zoom: 1, turn: 0, ox: 0, oy: tall ? .09 : 0 }, phone: ph(tall ? 0 : hw * .4, -hh * 2.4, .2, 1.2, 1.4), screen: 0, live: 1,
        pose: each(i => { const [u, v, z, r, s, k, ka] = H[i]; return P(u * hw, v * hh, z, r, { s, k, ka }); }) },
      { at: 1, cam: cam(.16), phone: ph(0, 0, -.07, 1.42, .3), screen: 0,
        pose: each(i => {
          const under = { [MAP]: [-.95, .5, .05, .2], [SEA]: [.98, .66, .12, -.16], [SKY]: [1.28, -.12, .02, -.34], [CHAPTER]: [-.92, -.52, .13, -.13], [COVER]: [.94, -.66, .2, .13] }[i];
          return under ? P(under[0], under[1], under[2], under[3], { s: 1.05 }) : GONE;
        }) },
      { at: 2, cam: cam(.2, .98), phone: ph(-1.3, 0, .05, 1.1, .1), screen: 1,
        pose: each(i => {
          const n = fan.indexOf(i);
          if (n < 0) return P(-1.3, .1, .06, .05, { s: .6 });
          const c = n % 4, r = n >> 2;
          return P(-.3 + c * .63, r ? -.5 : .5, .05 + n * .03, (n % 3 - 1) * .03 - .01, { s: .575, k: .22, ka: .3 + n * .4 });
        }) },
      { at: 3, cam: cam(.42, .98, -.1), phone: ph(-1.28, .02, .08, 1.05, .1), screen: 2,
        pose: each(i => {
          const n = photos.indexOf(i);
          if (i === COVER) return P(.42, 0, .24, .03, { s: 1.3, c: 1.75 });
          if (n >= 0) return P([.42, .47, 1.54, 1.54][n], [.36, -.4, .74, -.42][n], [.19, .2, .3, .5][n], [.03, .0, -.2, .3][n], { s: [1.02, .8, .8, .95][n], k: n > 1 ? .4 : 0 });
          return P(.42, 0, .02 + pile(i) * .013, .03 + quarter(i), { s: 1.3 });
        }) },
      { at: 4, cam: cam(.92, .98, -.34), phone: ph(-1.12, -.06, .1, 1.0, .06), screen: 3,
        pose: each(i => P(.68, -.45, .05 + pile(i) * .118, quarter(i), { s: 1.12, k: .06 })) },
      { at: 4.75, cam: cam(.92, .98, -.34), phone: ph(-1.12, -.06, .1, 1.0, .06), screen: 3, press: 1,
        pose: each(i => P(.68, -.02, .02 + pile(i) * .013, quarter(i), { s: 1.18 })) },
      { at: 5.75, cam: cam(.5, 1.05, .14), phone: ph(-1.18, 0, -.05, 1.05, .08), screen: 4, band: 1, block: 1,
        pose: each(i => P(.62, 0, .02 + pile(i) * .013, -.06 + quarter(i), { s: 1.36 })) },
      { at: 6.75, cam: cam(.34, .96, 0), phone: ph(-1.3, 0, .05, 1.1, .06), screen: 5,
        pose: each(i => { // spread like a hand of cards
          const n = pile(i), t = (5.5 - n) * .138, q = quarter(i), R = 1.5 + (i === SEA ? .34 : 0);
          return P(.58 - Math.sin(t) * R, -1.45 + Math.cos(t) * R, .03 + n * .022, t + q, { s: (i === RECEIPT ? 1 : .84), k: .1, ka: t });
        }) },
      // the table turns to green cloth. The hand closes to one pile, the pile is bound, and the book opens
      { at: 7.55, cam: { ...cam(.36, 1.04, .07), ox: 0, oy: tall ? .12 : 0 }, phone: ph(-.2, -4.4, .3, 1.1, .06), screen: 5, ground: CLOTH, bind: [0, 0, 1.3], pose: [] },
      { at: 8.5, cam: cam(.3, 1.0, 0), phone: ph(-.2, -4.4, .3, 1.1, .06), screen: 5, ground: CLOTH, bind: [0, 0, 1.3], pose: [] },
    ];
    // On a phone the same scenes are packed closer together, seen from a little further away.
    if (tall) list.slice(2).forEach(b => {
      b.cam.zoom *= .86 * clamp(asp / .48, 1, 1.5); b.cam.oy = .25; b.phone.x = b.phone.x * .8; b.phone.s *= .86;
      b.pose = b.pose.map(p => ({ ...p, x: .04 + p.x * .75, y: p.y * .84, s: p.s * .78 }));
      if (b.band) b.band = .82;
      if (b.bind) { b.bind = [.02, 0, 1.06]; if (b.at > 8) { b.cam.oy = .5; b.cam.zoom *= .94; } } // more words below the open book
      if (b.at > 6 && b.at < 7) b.pose = b.pose.map(p => ({ ...p, x: p.x * .86, s: p.s * .9 }));
    });
    // On a computer every scene gets a composition of its own that fills the window; the words change sides with it.
    if (roomy.matches) {
      const view = (tilt, zoom, turn, ox, oy = 0) => ({ tilt, zoom: zoom * .9 * Math.min(1, asp / 1.55), turn, ox, oy }), set = (at, o) => Object.assign(list.find(b => b.at === at), o);
      set(1, { cam: view(.16, 1.06, 0, .39), phone: ph(-.1, -.02, -.07, 1.62, .3), pose: each(i => {
        const under = { [MAP]: [-1.0, .66, .05, .2], [SEA]: [1.02, .92, .12, -.16], [SKY]: [1.5, -.1, .02, -.34], [CHAPTER]: [-1.0, -.62, .13, -.13], [COVER]: [1.0, -.86, .2, .13] }[i];
        return under ? P(under[0], under[1], under[2], under[3], { s: 1.28 }) : GONE;
      }) });
      // every page of the file in one long row, under the words
      set(2, { cam: view(.16, .96, 0, 0), phone: ph(2.05, 1.06, .06, 1.24, .1), pose: each(i => {
        const n = [COVER, CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE].indexOf(i);
        return n < 0 ? P(2.05, 1.1, .06, .05, { s: .6 }) : P((n - 3.5) * .755, -1.03 + (n % 2 ? -.03 : .03), .05 + n * .012, (n % 3 - 1) * .03, { s: .7, k: .2, ka: .3 + n * .4 });
      }) });
      // loose prints on the left go into the book; the words are on the right
      set(3, { cam: view(.4, 1.08, .08, -.24), phone: ph(.8, -.04, -.06, .9, .1), pose: each(i => {
        const n = photos.indexOf(i);
        if (i === COVER) return P(-.6, 0, .24, .03, { s: 1.36, c: 1.6 });
        if (n >= 0) return P([-.6, -.55, -1.92, -1.8][n], [.4, -.42, .72, -.62][n], [.19, .2, .3, .5][n], [.03, 0, .2, -.26][n], { s: [1.1, .88, .95, 1.05][n], k: n > 1 ? .4 : 0 });
        return P(-.6, 0, .02 + pile(i) * .013, .03 + quarter(i), { s: 1.36 });
      }) });
      const thin = { cam: view(.92, 1.16, -.34, .35), phone: ph(-.82, -.02, .1, .86, .06) };
      set(4, { ...thin, pose: each(i => P(.74, -.62, .05 + pile(i) * .128, quarter(i), { s: 1.2, k: .06 })) });
      set(4.75, { ...thin, pose: each(i => P(.74, -.05, .02 + pile(i) * .013, quarter(i), { s: 1.26 })) });
      set(5.75, { cam: view(.46, 1.08, -.12, -.2), phone: ph(-1.72, -.04, .06, 1.12, .08), band: 1.18, pose: each(i => P(.14, 0, .022 + pile(i) * .0148, .06 + quarter(i), { s: 1.6 })) });
      // everything made so far, held like a hand of cards along the bottom edge
      set(6.75, { cam: view(.26, 1, 0, 0), phone: ph(0, -1.52, 0, 1.36, .06), pose: each(i => {
        const t = (5.5 - pile(i)) * .142, R = 3.5 + (i === SEA ? .2 : 0);
        return P(-Math.sin(t) * R, -4.1 + Math.cos(t) * R, .03 + pile(i) * .022, t + quarter(i), { s: i === RECEIPT ? 1.12 : .98, k: .1, ka: t });
      }) });
      set(7.55, { cam: view(.4, 1.12, .1, 0, 0), bind: [0, 0, 1.52] });
      set(8.5, { cam: view(.34, 1.06, .05, .37, .02), bind: [0, 0, 1.52] });
    }
    // Held upright, a screen is filled from edge to edge above the words; the hand of cards comes up from below them.
    if (tall) {
      const wide = clamp(asp / .46, .92, 1.6), all = canvas.clientHeight || 1, view = (tilt, zoom, turn, oy = 0) => ({ tilt, zoom: zoom * .5 * wide, turn, ox: 0, oy }), set = (at, o) => {
        // the words take the room they need, the scene is centred in what is left
        const words = beats.find(el => at >= +el.dataset.beat && at <= +(el.dataset.until || el.dataset.beat)), free = words && words.offsetTop / all;
        // (the shut book lies alone, between two texts)
        if (words && words.dataset.place === "middle") o.cam.oy -= 2 * Math.max(0, free + words.offsetHeight / all - .44);
        else if (words) { o.cam.oy = 1 - free; o.cam.zoom = Math.min(o.cam.zoom * clamp(free / (at > 7 ? .55 : .69), .55, at > 7 ? 1 : 1.08), free); }
        Object.assign(list.find(b => b.at === at), o);
      };
      set(1, { cam: view(.16, 1.14, 0) });
      list[0].cam.oy += Math.max(0, .6 - beats[0].offsetTop / all) * .9;
      set(2, { cam: view(.16, 1, 0), phone: ph(.55, 1.86, .05, 1.12, .1), pose: each(i => {
        const n = [COVER, CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE].indexOf(i);
        return n < 0 ? P(.55, 1.9, .06, .05, { s: .6 }) : P((n % 4 - 1.5) * .79, n < 4 ? .02 : -1.08, .05 + n * .012, (n % 3 - 1) * .03, { s: .72, k: .2, ka: .3 + n * .4 });
      }) });
      set(3, { cam: view(.34, 1, .06), phone: ph(1.0, .1, -.06, .98, .1), pose: each(i => {
        const n = photos.indexOf(i);
        if (i === COVER) return P(-.5, .02, .24, .03, { s: 1.44, c: 1.6 });
        if (n >= 0) return P([-.5, -.45, -.75, .75][n], [.42, -.4, 1.8, 1.72][n], [.19, .2, .3, .5][n], [.03, 0, .14, -.2][n], { s: [1.1, .88, 1.0, 1.0][n], k: n > 1 ? .4 : 0 });
        return P(-.5, .02, .02 + pile(i) * .013, .03 + quarter(i), { s: 1.44 });
      }) });
      const thin = () => ({ cam: view(.92, 1.04, -.34), phone: ph(-1.0, .5, .1, .88, .06) });
      set(4, { ...thin(), pose: each(i => P(.42, -.85, .05 + pile(i) * .135, quarter(i), { s: 1.36, k: .06 })) });
      set(4.75, { ...thin(), pose: each(i => P(.42, -.1, .02 + pile(i) * .013, quarter(i), { s: 1.44 })) });
      set(5.75, { cam: view(.4, 1, -.1), phone: ph(-1.22, .5, .06, 1.1, .08), band: 1.12, pose: each(i => P(.42, -.05, .022 + pile(i) * .0148, .06 + quarter(i), { s: 1.52 })) });
      set(6.75, { cam: view(.24, 1, 0, 0), phone: ph(0, -2.25, 0, 1.5, .06), pose: each(i => {
        const t = (5.5 - pile(i)) * .115, R = 3.1 + (i === SEA ? .2 : 0);
        return P(-Math.sin(t) * R, -3.75 + Math.cos(t) * R, .03 + pile(i) * .022, t + quarter(i), { s: i === RECEIPT ? 1.1 : .98, k: .1, ka: t });
      }) });
      set(7.55, { cam: view(.36, 1.22, .08, 0), bind: [0, 0, 1.44] });
      set(8.5, { cam: view(.26, 1, .03), bind: [0, 0, 1.44] });
    }
    // Shut, the book lies with its middle where the pile lay; open, with its spine there. It is exactly as thick as the pile.
    list.filter(b => b.bind).forEach((b, n) => {
      const [x, y, s] = b.bind, rz = n ? 0 : -.05, c = Math.cos(rz), d = Math.sin(rz); b.book = { x: n ? x : x - s / 2 * c, y: n ? y : y - s / 2 * d, z: 0, rz, s, open: n, thin: THICK / 2 / s - .02 };
      b.pose = list[list.length - 3].pose.map((p, i) => P(x, y, .02 + pile(i) * .013, rz + quarter(i), { s: s * .995 }));
    });
    return list;
  }

  const seal = (() => { // ink seal with a lock, drawn once
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    g.fillStyle = "#1c1f19"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#f2ac93"; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.strokeStyle = "#fffbf4"; g.lineWidth = 13; g.lineJoin = "round"; g.beginPath(); g.arc(128, 104, 27, Math.PI, 0); g.lineTo(155, 124); g.moveTo(101, 104); g.lineTo(101, 124); g.stroke();
    g.fillStyle = "#fffbf4"; g.beginPath(); g.roundRect ? g.roundRect(82, 120, 92, 70, 14) : g.rect(82, 120, 92, 70); g.fill(); g.fillStyle = "#1c1f19"; g.beginPath(); g.arc(128, 151, 9, 0, 7); g.fill(); g.fillRect(124, 153, 8, 18);
    return texture(c);
  })();

  const tex = {}, edge = texture(PaperGL.cut()), lining = texture(PaperGL.lining()); // the cut side of the pages, the back of the cover

  /* ---------- frame ---------- */
  let eye = null, asp = 1, K = [], dpr = 1, cur = 0, want = 0, mx = 0, my = 0, tx = 0, ty = 0, born = 0, dirty = true, seen = true, last = 0, slow = 0;
  const pace = { at: 0, speed: 0 };
  const measure = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]);
    asp = desk.resize(dpr); K = keys(asp); curve(K, "cam"); curve(K, "phone"); forget(); scrolled(); dirty = true;
  };
  const scrolled = () => {
    const r = root.getBoundingClientRect(), vh = canvas.clientHeight || innerHeight;
    want = clamp(-r.top / vh, 0, K.length ? K[K.length - 1].at : 0);
    seen = r.bottom > 0 && r.top < innerHeight;
  };

  // Who lies on whom. The order changes only at beat 2, where every sheet has its own place and nothing overlaps.
  const HERO = [SKY, MATH, SCORE, MAP, FERN, HILLS, TOC, SEA, CHAPTER, COVER, ARCHES, RECEIPT];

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

  // Where everything is at a point of the scroll. `now` adds the floating of the opening, `intro` its first seconds.
  function place(cur, now, intro = 9) {
    let i = 0; while (i < K.length - 2 && cur >= K[i + 1].at) i++;
    const A = K[i], B = K[i + 1], still = calm.matches, raw = clamp((cur - A.at) / (B.at - A.at)), snap = raw < .5 ? 0 : 1, t = still ? snap : raw;
    const T = soft(t), live = still || now === undefined ? 0 : (A.live || 0) * (1 - T), n = sheets.length, pose = [], bound = A.bind;
    // the paper band comes on after the pile has settled, and leaves before it moves; the pile lies still before it is bound
    const own = B.band ? clamp(t / .76) : A.band ? clamp((t - .24) / .76) : B.bind ? clamp(t / .78) : t;
    for (let j = 0; !bound && j < n; j++) {
      const a = A.pose[j], b = B.pose[j], d = (j * 5 % n) / n * .22, q = still ? T : B.block ? T : B.press || B.bind ? soft(clamp(own * 1.24 - PILE.indexOf(j) / n * .24)) : soft(clamp(own * 1.2 - d)), o = { size: sheets[j].size };
      for (const k in a) o[k] = lerp(a[k], b[k], q);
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
    return { A, B, t, T, pose, g, bk, air: B.press || B.bind ? 1 - soft(clamp((own - .7) / .3)) : B.block ? 0 : A.block ? soft(clamp(own / .22)) : 1, busy: bound ? 0 : Math.min(1, 6 * own * (1 - own)), order: [...(bound ? [] : (cur < 2 ? HERO : PILE).map(j => pose[j])), g] };
  }

  // How far each sheet must rise to clear the others, looked up a little before and after the current point,
  // so that it starts to rise early and gently instead of jumping when two sheets meet.
  // Raising one sheet can push it into the next, so the same is done again for what is left over.
  const STEP = 1 / 60, REACH = 12, ROUNDS = 7, SPARE = .014, rises = [], peaks = []; let ahead = 0;
  const forget = () => { ahead = 0; for (let r = 0; r < ROUNDS; r++) { rises[r] = new Map(); peaks[r] = new Map(); } };
  const once = (map, i, make) => { if (!map.has(i)) map.set(i, make()); return map.get(i); };
  const rise = (r, i) => once(rises[r], i, () => {
    const { pose, g, busy, order } = place(i * STEP), all = [...(pose.length ? pose : sheets.map(() => ({ z: 0 }))), g]; eased(i * STEP, r).forEach((v, j) => { all[j].z += v; });
    const z = all.map(o => o.z); stack(order, SPARE * busy); return all.map((o, j) => o.z - z[j]);
  });
  const peak = (r, i) => once(peaks[r], i, () => {
    const m = rise(r, i).slice(); for (let k = -REACH; k <= REACH; k++) rise(r, i + k).forEach((v, j) => { m[j] = Math.max(m[j], v); }); return m;
  });
  function eased(at, rounds = ROUNDS) {
    const f = at / STEP, sum = Array(sheets.length + 1).fill(0);
    for (let r = 0; r < rounds; r++) {
      let all = 0; const s = sum.map(() => 0);
      for (let i = Math.ceil(f - REACH); i <= f + REACH; i++) { const u = (i - f) / REACH, w = (1 - u * u) ** 2; if (w <= 0) continue; all += w; peak(r, i).forEach((v, j) => { s[j] += v * w; }); }
      s.forEach((v, j) => { sum[j] += v / all; });
    }
    return sum;
  }

  // The rest of the way is worked out while the page has nothing else to do.
  const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 6 }), 60));
  const prepare = left => {
    const all = Math.ceil(K[K.length - 1].at / STEP) + 1, from = Math.floor(cur / STEP); // what comes next first, then round to the beginning
    while (ahead < all && left.timeRemaining() > 3) eased((from + ahead++) % all * STEP);
    if (ahead < all) idle(prepare);
  };

  function draw(now) {
    const { A, B, t, T, pose, g, bk, air, order } = place(cur, now, (now - born) / 1000), still = calm.matches, n = pose.length, cam = along(A, B, "cam", t), list = [];
    if (!still) cam.turn += Math.sin(Math.PI * cur) * .022; // while a scene is being read, the slightest scroll still moves the light and the edges
    const eyeAt = eye = desk.camera(cam, mx, my);
    if (!still) eased(cur).forEach((v, j) => { const o = j < sheets.length ? pose[j] : g; if (o) o.z += o === g ? v : v * air; }); // a pile at rest has no air left in it
    stack(order);
    for (let j = 0; j < n; j++) {
      const o = pose[j];
      if (o.a > .02) list.push({ id: sheets[j].name, m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: sheets[j].size, bend: [o.k, o.ka, o.c, 0], a: sheets[j].tex || white, kind: 1, gloss: sheets[j].gloss, alpha: o.a, r: 0, back: j === COVER ? lining : undefined });
    }
    if (bk && bk.alpha > .01) {
      const [one, two] = bk.turns, of = j => sheets[j].tex;
      list.push(...book(bk, { left: of(TOC), right: tex.right, cover: of(COVER), edge, white, leaves: [{ front: of(CHAPTER), back: of(MAP), turn: one }, { front: of(SCORE), back: tex.left, turn: two }] }));
      if (bk.alpha >= 1) list.splice(0, n); // now the sheets are pages
    }
    // paper band and seal of the password beat
    const packed = A.band || B.band || 1, band = A.band ? 1 - clamp(t / .28) : B.band ? (still ? T : clamp((t - .7) / .3)) : 0;
    if (band > .01) {
      const p = pose[COVER], z = p.z + .013, c = Math.cos(p.rz), s = Math.sin(p.rz), q = 1 - soft(band), bx = p.x + .4 * packed * s, by = p.y - .4 * packed * c;
      list.push({ id: "band", m: model(bx, by, z + q * 1.2, 0, 0, p.rz, packed), size: [1.674, .3], /* so that a fold falls on a line of the grid */ bend: [0, 0, 0, .685], a: white, kind: 0, color: [.9, .357, .216], gloss: .6, alpha: clamp(band * 3), r: 0 });
      list.push({ id: "seal", m: model(bx, by, z + .012 + q * 1.6, 0, 0, p.rz + q * .8, packed), size: [.46, .46], bend: [0, 0, 0, 0], a: seal, kind: 1, gloss: 1, alpha: clamp(band * 3), r: .23 });
    }
    if (g.y > -VIEW) {
      const a = tex[screens[A.screen]], b = tex[screens[B.screen]]; list.push(...phone(g, a, b, A.screen === B.screen ? 0 : soft(clamp((T - .2) / .6)), white));
    }
    const dusk = soft(clamp((T - .3) / .65)), from = A.ground || PaperGL.BG, to = B.ground || PaperGL.BG;
    desk.render(list, eyeAt, SUN, from.map((c, k) => lerp(c, to[k], dusk)));

    // words follow the same clock
    beats.forEach((el, k) => {
      const at = +el.dataset.beat, to = +(el.dataset.until || at), d = cur < at ? at - cur : cur > to ? cur - to : 0;
      const v = calm.matches ? (d < .5 ? 1 : 0) : 1 - soft(clamp((d - .12) / .26));
      el.style.opacity = v.toFixed(3); el.style.translate = `0 ${((cur < at ? 1 : -1) * (1 - v) * 26).toFixed(2)}px`; el.classList.toggle("is-off", v < .02);
    });
    root.dataset.at = cur.toFixed(2);
    return list;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!seen || !K.length || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    if (last && now - last > 30 && now - last < 200) { if (slow < 2 && ++tick.bad > 30) { slow++; tick.bad = 0; dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]); desk.resize(dpr); dirty = true; } } else tick.bad = Math.max(0, tick.bad - 1);
    last = now;
    const g = 1 - Math.exp(-dt * 4);
    const going = !calm.matches && glide(pace, want, dt); if (calm.matches) pace.at = want; cur = pace.at;
    const moving = going || Math.abs(tx - mx) + Math.abs(ty - my) > .002 || (cur < .95 && !calm.matches);
    mx += (tx - mx) * g; my += (ty - my) * g;
    if (moving || dirty) { dirty = false; draw(now); }
  }
  tick.bad = 0;
  addEventListener("scroll", () => { scrolled(); }, { passive: true });
  addEventListener("resize", measure); new ResizeObserver(measure).observe(canvas); if (document.fonts) document.fonts.ready.then(measure);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) root.addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); document.documentElement.classList.remove("gl"); });

  const dir = root.dataset.sheets, shots = root.dataset.screens;
  measure(); cur = pace.at = want;
  Promise.all(sheets.map(s => load(`${dir}/${s.name}.webp`).then(im => { s.tex = texture(im); }))).then(() => {
    born = performance.now(); root.classList.add("is-ready"); dirty = true; requestAnimationFrame(tick); if (!calm.matches) idle(prepare);
    for (const side of ["left", "right"]) load(`${dir}/${side}.webp`).then(im => { tex[side] = texture(im); dirty = true; });
    screens.forEach(s => load(`${shots}/${s}.webp`).then(im => { tex[s] = texture(im); dirty = true; }));
  }).catch(() => document.documentElement.classList.remove("gl"));
  window.__desk = { get eye() { return eye; }, still(at, sec = 9, since = 99) { want = cur = pace.at = at; pace.speed = 0; born = (sec - since) * 1000; return draw(sec * 1000); }, ready: () => root.classList.contains("is-ready") && Object.keys(tex).length === screens.length + 2 };
})();
