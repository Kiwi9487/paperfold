// Paper on a desk: the small WebGL2 renderer shared by the scenes of the home page.
// It draws bendable sheets and rounded slabs with one soft light. No library.
(() => {
  "use strict";
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const model = (x, y, z, rx, ry, rz, s) => {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([e * c * s, f * c * s, -d * s, 0, (e * d * b - f * a) * s, (f * d * b + e * a) * s, c * b * s, 0, (e * d * a + f * b) * s, (f * d * a - e * b) * s, c * a * s, 0, x, y, z, 1]);
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 4);
  // For everything that follows the scroll: half the rush of `ease`, so a slow scroll gives a slow, even movement.
  const soft = t => t * t * (3 - 2 * t);
  // Following the scroll without steps: a spring that never overshoots. A mouse wheel comes in notches and gets a longer, softer
  // answer than a finger, which is already smooth. `s` holds { at, speed }.
  const FINGER = matchMedia("(pointer: coarse)").matches;
  const glide = (s, want, dt) => {
    const w = FINGER ? 20 : 9.5, d = s.at - want, k = Math.exp(-w * dt), c = s.speed + w * d; s.at = want + (d + c * dt) * k; s.speed = (s.speed - w * c * dt) * k;
    if (Math.abs(s.at - want) < 2e-4 && Math.abs(s.speed) < 2e-3) { s.at = want; s.speed = 0; return false; } return true;
  };
  const BG = [247 / 255, 241 / 255, 231 / 255], VIEW = 3.6, FOV = 28 * Math.PI / 180, DIST = VIEW / 2 / Math.tan(FOV / 2);

  // A light from direction v, with its orthographic view for the shadow map.
  const light = v => {
    const n = Math.hypot(...v), f = v.map(q => q / n), r0 = [f[2], 0, -f[0]], m = Math.hypot(...r0), r = r0.map(q => q / m);
    const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], S = 1 / 5.4, Z = 1 / 7;
    return { dir: f, vp: new Float32Array([r[0] * S, u[0] * S, -f[0] * Z, 0, r[1] * S, u[1] * S, -f[1] * Z, 0, r[2] * S, u[2] * S, -f[2] * Z, 0, 0, 0, 0, 1]) };
  };
  // Pictures are decoded away from the page and handed over one per frame, so that a scene can get ready
  // while someone is scrolling. Browsers that cannot turn a bitmap over get an ordinary image instead.
  const LAID = { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" };
  const turns = window.createImageBitmap ? createImageBitmap(new ImageData(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]), 1, 2), LAID).then(b => {
    const g = Object.assign(document.createElement("canvas"), { width: 1, height: 2 }).getContext("2d"); g.drawImage(b, 0, 0); return g.getImageData(0, 0, 1, 1).data[0] > 128;
  }).catch(() => false) : Promise.resolve(false);
  const picture = url => new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => ok(im), () => ok(im)); im.onerror = no; im.src = url; });
  const bitmap = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), LAID); };
  const pause = () => new Promise(ok => { requestAnimationFrame(ok); setTimeout(ok, 50); });
  let line = Promise.resolve();
  const load = async url => { const im = await (await turns ? bitmap(url).catch(() => picture(url)) : picture(url)); await (line = line.then(pause)); return im; };

  // Phone: a rounded slab in thin layers, then the screen.
  const phone = (g, a, b, mix, white) => {
    const out = [], n = 9;
    for (let j = 0; j < n; j++) { const e = Math.abs(j / (n - 1) - .5) * 2, sh = 1 - e * e * .012, col = e > .9 ? .1 : .24 - e * .08; out.push({ id: "phone", m: model(g.x, g.y, g.z + j * .011 * g.s, 0, 0, g.rz, g.s * sh), size: [1, 2.105], bend: [0, 0, 0, 0], a: white, kind: 0, color: [col, col, col * .95], gloss: 0, alpha: 1, r: .135 }); }
    out.push({ id: "phone", m: model(g.x, g.y, g.z + n * .011 * g.s, 0, 0, g.rz, g.s), size: [.94, 2.045], bend: [0, 0, 0, 0], a: a || white, b: b || white, mix, kind: 2, fit: [1, 1], gloss: .25, alpha: 1, r: .108 });
    return out;
  };

  // Laptop: base, keyboard and an open lid. Returns the list and the lid's place, for pages that settle on its screen.
  const LEAN = 1.24;
  const keyboard = () => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), box = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    c.width = 1160; c.height = 780; g.fillStyle = "#d3cdc1"; g.fillRect(0, 0, 1160, 780);
    g.fillStyle = "#b9b2a5"; box(72, 52, 1016, 402, 20); g.fill(); g.fillStyle = "#2a2c27";
    [[14, 1], [14, 1], [13, 1.12], [12, 1.2], [11, 1.3]].forEach(([n], r) => { const w = 1000 / n; for (let i = 0; i < n; i++) { box(80 + i * w + 3, 60 + r * 64, w - 6, 57, 8); g.fill(); } });
    [[1, 1.1], [2.2, 1], [3.3, 1], [4.4, 5], [9.5, 1], [10.6, 1], [11.7, 1], [12.8, 1.2]].forEach(([x, w]) => { box(80 + (x - 1) * 77 + 3, 380, w * 77 - 6, 64, 8); g.fill(); });
    g.fillStyle = "#c9c2b5"; box(385, 492, 390, 248, 18); g.fill(); g.strokeStyle = "#aea698"; g.lineWidth = 2.5; g.stroke();
    return c;
  };
  const laptop = (at, keys, screen, next, mix, white) => {
    const list = [], id = "laptop", plain = (m, size, r, color, more) => list.push({ id, m, size, bend: [0, 0, 0, 0], a: white, kind: 0, color, gloss: 0, alpha: 1, r, ...more });
    const slab = (m, size, r, thick, n, col) => { for (let i = 0; i < n; i++) { const e = i === 0 || i === n - 1 ? .86 : 1; plain(mul(m, model(0, 0, -thick + thick * i / (n - 1), 0, 0, 0, 1)), size, r, col.map(c => c * e)); } };
    const base = mul(model(at.x, at.y, 0, 0, 0, at.rz, 1), model(0, 0, .1, 0, 0, 0, 1)), lid = mul(base, mul(model(0, .99, .02, LEAN, 0, 0, 1), model(0, .97, 0, 0, 0, 0, 1)));
    slab(base, [2.96, 1.98], .1, .08, 5, [.80, .775, .73]);
    plain(mul(base, model(0, 0, .004, 0, 0, 0, 1)), [2.93, 1.95], .09, undefined, { a: keys, kind: 1, gloss: .2 });
    slab(lid, [2.96, 1.92], .1, .05, 4, [.15, .155, .14]);
    plain(mul(lid, model(0, .015, .006, 0, 0, 0, 1)), [2.82, 1.7625], .035, undefined, { a: screen || white, b: next || white, mix, kind: 2, fit: [1, 1], gloss: .15 });
    return { list, lid };
  };

  // A book. Shut, it is a flat block between two boards; open, the pages swing up out of the spine and then fall away
  // gently towards the fore edge: `rest` is that line, in page widths, u being the distance from the spine.
  const PAGE = [1, 1.414], BOARD = .02, rest = u => .03 + .124 * (1 - Math.exp(-u / .062)) - .05 * u * u;
  // Rows of points become triangles that carry their own normals: `at(i, j)` gives [place on the sheet, position].
  const net = (nx, ny, at) => {
    const p = [], out = new Float32Array(nx * ny * 48), sub = (a, b) => [a[2] - b[2], a[3] - b[3], a[4] - b[4]]; let n = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) p.push(at(i / nx, j / ny));
    const q = (i, j) => p[clamp(j, 0, ny) * (nx + 1) + clamp(i, 0, nx)];
    const normals = p.map((_, k) => { const i = k % (nx + 1), j = (k - i) / (nx + 1), e = sub(q(i + 1, j), q(i - 1, j)), f = sub(q(i, j + 1), q(i, j - 1)), v = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...v) || 1; return v.map(c => c / l); });
    const corner = (i, j) => { const k = j * (nx + 1) + i; out.set(p[k], n); out.set(normals[k], n + 5); n += 8; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) corner(i + a, j + b);
    return out;
  };
  // `o` is its place { x, y, z, rz, s } with the middle of the spine at x, y; `open` runs from 0, shut, to 1, lying flat; `thin` is how thick
  // each half is while it is shut; `rim` how far the boards have grown out over the pages. `leaves` turn one after another: { front, back, turn }.
  const book = (o, { left, right, cover, edge, white, leaves = [] }, color = [.86, .33, .2]) => {
    const { s, open = 1, thin = .035, rim = 1, alpha = 1 } = o, [w, h] = PAGE, fan = .035, list = [], turn = Math.PI * (1 - open), swell = soft(clamp((Math.PI - turn - .35) / 2.1)), high = u => lerp(thin, rest(u), swell);
    const whole = model(o.x, o.y, o.z, 0, 0, o.rz || 0, s), hinge = BOARD + thin, half = mul(whole, mul(model(0, 0, hinge, 0, turn, 0, 1), model(0, 0, -hinge, 0, 0, 0, 1)));
    const put = (side, m, more) => list.push({ id: "book", m: mul(side < 0 ? half : whole, m), bend: [0, 0, 0, 0], a: white, kind: 0, gloss: .3, alpha, r: 0, ...more }), at = (x, y, z, ry = 0) => model(x, y, z, 0, ry, 0, 1);
    const board = [lerp(1, 1.05, rim), lerp(1.414, 1.5, rim)], mid = lerp(.5, .562, rim);
    if (open < .9) put(-1, at(-mid, 0, -.0012, Math.PI), { size: board, a: cover || white, kind: 1, gloss: .5, r: .022 * rim }); // the front, printed
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) put(side, at(side * mid, 0, BOARD * i / 3), { size: board, color: color.map(c => c * (i < 3 ? .72 : 1)), r: .022 * rim });
    // the spine bends from one board to the other
    const inner = mid - board[0] / 2, cos = Math.cos(turn), sin = Math.sin(turn), from = [inner, 0], to = [-inner * cos - hinge * sin, hinge + inner * sin - hinge * cos], pull = .03 + .05 * (1 - open);
    put(1, at(0, 0, 0), { size: [.16, 1.49], color: color.map(c => c * .9), mesh: net(12, 1, (u, v) => {
      const a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3; return [1 - u, v, a * from[0] + b * (from[0] - pull) + c * (to[0] + pull * cos) + d * to[0], (.5 - v) * board[1], Math.max(.001, a * from[1] + b * from[1] + c * (to[1] - pull * sin) + d * to[1])];
    }) });
    for (const side of [-1, 1]) {
      const near = side > 0 ? u => u : u => 1 - u, block = (nx, f) => put(side, at(0, 0, BOARD), { size: PAGE, mesh: net(nx, 1, f), a: edge, kind: 1, gloss: 0, glow: .55 });
      block(26, (u, v) => { const t = near(u); return [.02 + .03 * t, v, side * t * (w + fan * swell * (1 - v)), -h / 2, v * high(t)]; });
      block(26, (u, v) => { const t = 1 - near(u); return [.02 + .03 * t, v, side * t * (w + fan * swell * (1 - v)), h / 2, v * high(t)]; });
      block(1, (u, v) => [.05 + u * .9, v, side * (w + fan * swell * (1 - v)), side * (u - .5) * h, v * high(1)]);
      put(side, at(0, 0, BOARD), { size: PAGE, mesh: net(26, 1, (u, v) => { const t = near(u); return [u, v, side * t * w, (v - .5) * h, high(t)]; }), a: (side < 0 ? left : right) || white, kind: 1 });
    }
    // The ribbon lies in the fold, hangs over the foot of the book and ends on the cloth.
    if (alpha >= 1) put(1, at(0, 0, BOARD), { size: PAGE, color: [.93, .74, .5], gloss: .8, mesh: net(4, 44, (u, v) => {
      const y = .69 - v * lerp(1.4, 1.72, rim), hang = clamp((-y - .7) / .05), far = clamp((-y - .72) / .3), x = .012 + u * .034;
      return [u, 1 - v, x + Math.sin(far * 2.4) * .05, y - (v === 1 ? Math.abs(u - .5) * -.05 : 0), lerp(high(x) + .005 * swell, .006 - BOARD, hang * hang * (3 - 2 * hang))];
    }) });
    // Every point of a turning leaf goes round the spine at its own distance, the fore edge a little behind, so no leaf can touch the next.
    leaves.forEach((l, i) => {
      if (open < .04) return; const up = .010 + .004 * (leaves.length - i), base = BOARD + high(0) + up;
      put(1, at(0, 0, 0), { size: PAGE, a: l.front || white, back: l.back || white, kind: 1, mesh: net(26, 1, (t, v) => {
        const z = high(t) - high(0), r = Math.hypot(t * w * .998, z), a = Math.atan2(z, t || 1e-6), k = soft(clamp(l.turn * 1.28 - .28 * t * t)), b = lerp(a, Math.PI - a, k);
        return [t, v, Math.cos(b) * r, (v - .5) * h, base + .008 * i * k + Math.sin(b) * r];
      }) });
    });
    return list;
  };

  // Drawn once: the cut edges of a block of pages, and the lining printed on the back of the cover.
  const drawn = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
  const cut = () => drawn(512, 128, g => { g.fillStyle = "#e9dfcd"; g.fillRect(0, 0, 512, 128); for (let y = 0; y < 128; y += 4) { g.fillStyle = `rgba(96,74,46,${.16 + .22 * Math.abs(Math.sin(y * 12.9))})`; g.fillRect(0, y, 512, 1.6); } });
  const lining = () => drawn(720, 1018, g => {
    const f = g.createLinearGradient(0, 0, 720, 1018); f.addColorStop(0, "#2f4a3b"); f.addColorStop(1, "#24382d"); g.fillStyle = f; g.fillRect(0, 0, 720, 1018);
    g.fillStyle = "#e8c9a8"; for (let i = -23; i <= 23; i++) { g.globalAlpha = i % 4 ? .28 : .8; g.fillRect(360 + i * 15.2 - (i % 4 ? .7 : 1.1), 0, i % 4 ? 1.4 : 2.2, 1018); }
  });

  // Paper cannot pass through paper. `items` are ordered from the table up; each one is lifted just enough to clear
  // everything below it. The clearance fades out beside a sheet instead of stopping at its edge, so lifts stay smooth.
  // An item is a pose { x, y, z, rx, ry, rz, s, k, ka, c } with a `size`; only z changes.
  const GAP = .013, SLOPE = 1.6, SX = 9, SY = 12;
  const surface = o => {
    let lifted = 0;
    const m = model(o.x, o.y, o.z, o.rx || 0, o.ry || 0, o.rz || 0, o.s), k = o.k || 0, c = o.c > .01 ? o.c : 0, dx = Math.cos(o.ka || 0), dy = Math.sin(o.ka || 0), hw = o.size[0] / 2, hh = o.size[1] / 2;
    const det = m[0] * m[5] - m[4] * m[1], s0 = -hw + .1 * o.size[0], flat = Math.abs(k) < .001;
    const at = (px, py) => { // a point of the sheet, in the world
      let a = px, b = py, h = 0;
      if (!flat) { const s = px * dx + py * dy, q = Math.sin(k * s) / k - s; a += dx * q; b += dy * q; h = (1 - Math.cos(k * s)) / k; }
      if (c > 0) { const t = Math.max(px - s0, 0); a = Math.min(px, s0) + Math.sin(c * t) / c; b = py; h = (1 - Math.cos(c * t)) / c; }
      return [m[0] * a + m[4] * b + m[8] * h + m[12], m[1] * a + m[5] * b + m[9] * h + m[13], m[2] * a + m[6] * b + m[10] * h + m[14]];
    };
    const height = (x, y, side) => { // of the sheet at x, y; beside the sheet it falls away (side -1) or climbs (side 1)
      let h = 0, a = 0, b = 0;
      for (let i = flat && !c ? 2 : 0; i < 3; i++) { // only a curved sheet needs a closer look
        const u = x - m[12] - m[8] * h, v = y - m[13] - m[9] * h; a = (u * m[5] - v * m[4]) / det; b = (v * m[0] - u * m[1]) / det;
        if (c > 0) { const t = clamp(c * (a - s0), 0, 1); h = (1 - Math.sqrt(1 - t * t)) / c; }
        else if (!flat) { const t = clamp(k * (a * dx + b * dy), -1, 1); h = (1 - Math.sqrt(1 - t * t)) / k; }
      }
      let px = a, py = b;
      if (c > 0) { const t = c * (a - s0); if (t > 0) px = s0 + (t < 1 ? Math.asin(t) / c : Math.PI / 2 / c + (t - 1) / c); }
      else if (!flat) { const w = a * dx + b * dy, t = k * w, s = Math.asin(clamp(t, -1, 1)) / k + (Math.abs(t) > 1 ? (t - Math.sign(t)) / k : 0); px += dx * (s - w); py += dy * (s - w); }
      const qx = clamp(px, -hw, hw), qy = clamp(py, -hh, hh);
      return at(qx, qy)[2] + lifted + side * SLOPE * Math.hypot(px - qx, py - qy) * o.s;
    };
    const pts = []; for (let i = 0; i < SX; i++) for (let j = 0; j < SY; j++) pts.push(at((i / (SX - 1) * 2 - 1) * hw, (j / (SY - 1) * 2 - 1) * hh));
    return { pts, k, tilt: Math.abs(o.rx || 0) + Math.abs(o.ry || 0), height, raise: d => { lifted += d; pts.forEach(p => { p[2] += d; }); }, x: o.x, y: o.y, rad: Math.hypot(hw, hh) * o.s + Math.abs(c) * .2, top: Math.max(...pts.map(p => p[2])), low: Math.min(...pts.map(p => p[2])) };
  };
  const stack = (items, spare = 0) => { // `spare`: how much more room than needed
    const done = [];
    for (const o of items) {
      const me = surface(o); let lift = Math.max(0, .004 + spare - me.low);
      for (const un of done) {
        const gap = GAP + spare + Math.min(.02, (me.k + un.k) * .03 + Math.abs(me.tilt - un.tilt) * .05); // curved sheets are only sampled, so give them more air
        const reach = un.top + gap - me.low; if (reach <= lift || Math.hypot(un.x - me.x, un.y - me.y) > un.rad + me.rad + (reach - lift) / SLOPE) continue;
        for (const p of me.pts) if (un.top + gap - p[2] > lift) lift = Math.max(lift, un.height(p[0], p[1], -1) + gap - p[2]);
        for (const p of un.pts) if (p[2] + gap - me.low > lift) lift = Math.max(lift, p[2] + gap - me.height(p[0], p[1], 1));
      }
      if (lift > 0) { o.z += lift; me.raise(lift); me.top += lift; }
      done.push(me);
    }
  };

  const create = canvas => {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const DEFORM = `
    uniform mat4 uM, uVP; uniform vec2 uSize; uniform vec4 uBend; uniform float uMesh; // bend, direction, curl, wrap
    in vec3 aP, aN; // only for folded sheets, which bring their own corners
    vec3 bent(vec2 q){ if(uMesh>.5) return aP;
      vec2 p=(q-.5)*uSize; vec3 r=vec3(p,0.);
      if(uBend.w>0.){ float e=abs(p.x)-uBend.w; if(e>0.) r=vec3(sign(p.x)*uBend.w,p.y,-e); return r; }
      float k=uBend.x;
      if(abs(k)>.001){ vec2 d=vec2(cos(uBend.y),sin(uBend.y)); float s=dot(p,d); float h=sin(k*s*.5); r=vec3(p+d*(sin(k*s)/k-s),2.*h*h/k); }
      if(uBend.z>.01){ // the cover lifts away from its spine
        float s=q.x*uSize.x, s0=.1*uSize.x, u=max(s-s0,0.), kc=uBend.z, h=sin(kc*u*.5);
        r=vec3(-.5*uSize.x+min(s,s0)+sin(kc*u)/kc,p.y,2.*h*h/kc);
      }
      return r;
    }`;
  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, "#version 300 es\nprecision highp float;" + s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, "aQ"); gl.bindAttribLocation(p, 1, "aP"); gl.bindAttribLocation(p, 2, "aN"); gl.linkProgram(p);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const RECT = `float rect(vec2 q,vec2 size,float r){ vec2 d=abs((q-.5)*size)-size*.5+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }`;
  const depthProg = program(`in vec2 aQ; out vec2 vQ; ${DEFORM} void main(){ vQ=aQ; gl_Position=uVP*uM*vec4(bent(aQ),1.); }`,
    `in vec2 vQ; uniform vec2 uSize; uniform float uR; ${RECT} void main(){ if(uR>0.&&rect(vQ,uSize,uR)>0.) discard; }`);
  const mainProg = program(`in vec2 aQ; out vec2 vQ; out vec3 vN,vW; ${DEFORM}
    void main(){ vQ=aQ; vec3 a=bent(aQ); vec4 w=uM*vec4(a,1.); vW=w.xyz;
      vec3 dx=bent(aQ+vec2(.01,0.))-a, dy=bent(aQ+vec2(0.,.01))-a; vN=mat3(uM)*(uMesh>.5?aN:cross(dx,dy)); gl_Position=uVP*w; }`,
    `in vec2 vQ; in vec3 vN,vW; out vec4 o;
    uniform sampler2D uA,uB,uShadow; uniform mat4 uLVP; uniform vec3 uL,uEye,uColor; uniform vec2 uSize,uFit; uniform float uMix,uKind,uR,uGloss,uAlpha,uGlow,uBack,uGrain,uWorn; ${RECT}
    float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f*=f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y); }
    const float FOLDS[7]=float[7](.1309,.41888,.70686,.80285,.89884,1.18682,1.4748); // the creases of the dart, as angles at its nose
    vec2 disk(float i,float n,float a){ float r=sqrt((i+.5)/n), t=i*2.399963+a; return r*vec2(cos(t),sin(t)); }
    float light(vec3 n){
      vec3 s=(uLVP*vec4(vW+n*.006,1.)).xyz*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
      float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); 
      vec3 q=mat3(uLVP)*n; vec2 G=clamp(-.5951*q.xy/q.z,-3.,3.); // how the depth of a leaning sheet changes across the samples
      float e=.0012+.001*(1.-abs(dot(n,uL))), b=0.,c=0.; for(float i=0.;i<9.;i++){ vec2 k=disk(i,9.,a)*.026; float d=texture(uShadow,s.xy+k).r; if(d<s.z+dot(G,k)-e){b+=d;c+=1.;} }
      if(c<.5) return 1.;
      float far=s.z-b/c, r=clamp(far*.34,.0011,.024), v=0.; for(float i=0.;i<24.;i++){ vec2 k=disk(i,24.,a)*r*1.25; v+=step(s.z+dot(G,k)-e,texture(uShadow,s.xy+k).r); }
      return mix(v/24.,1.,.62*smoothstep(.008,.1,far)); // the higher a sheet floats, the fainter its shadow
    }
    void main(){
      vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float al=uAlpha;
      if(uR>0.){ float d=rect(vQ,uSize,uR), w=fwidth(d); al*=1.-smoothstep(-w,0.,d); if(al<.01) discard; }
      vec3 c=uColor;
      if(uKind>.5){ vec2 q=(vQ-.5)*uFit+vec2(.5); if(uKind>1.5) q.y=1.-(1.-vQ.y)*uFit.y;
        vec3 t;
        if(uKind>1.5&&uMix>0.){ float x=q.x-1.+uMix; // screens push each other aside, as in the app
          vec3 l=textureGrad(uA,vec2(q.x+uMix*.3,q.y),dFdx(q),dFdy(q)).rgb*(1.-.35*uMix), r=textureGrad(uB,vec2(x,q.y),dFdx(q),dFdy(q)).rgb; t=mix(l*(1.-.25*exp(min(x,0.)*30.)),r,smoothstep(-.002,.002,x)); }
        else t=mix(texture(uA,q).rgb,texture(uB,q).rgb,uMix);
        c=gl_FrontFacing?t:uBack>.5?texture(uB,vec2(1.-q.x,q.y)).rgb:mix(vec3(.975,.95,.91),texture(uA,q,3.).rgb,.05); }
      if(uWorn>0.){ // where the sheet is creased, the print cracks and the paper shows
        vec2 p=vec2(abs(vQ.x-.5)*uSize.x,(1.-vQ.y)*uSize.y); float a=atan(p.x,p.y), l=length(p), d=9.; for(int i=0;i<7;i++) d=min(d,abs(sin(a-FOLDS[i]))*l);
        float w=max(.0016,fwidth(l)*.6), k=(1.-smoothstep(w*.4,w,d))*(.35+.65*noise(p*90.)); vec2 e=min(vQ,1.-vQ)*uSize; float rim=1.-smoothstep(w*.5,w*1.1,min(e.x,e.y));
        c=mix(c,vec3(1.,.965,.92),max(k*.55,rim*.8)*uWorn); }
      if(uGrain>0.){ vec2 g=vQ*uSize; float z=fwidth(g.x)+fwidth(g.y), f=1.-smoothstep(.002,.012,z); c*=1.+uGrain*smoothstep(.0012,.0026,z)*((noise(g*vec2(150.,190.))-.5)*.035*f+(noise(g*vec2(9.,34.)+4.)-.5)*.012); }
      float v=light(n), lit=dot(n,uL)/uL.z;
      if(uKind<1.5) c*=mix(clamp(.64+.36*lit,.5,1.04),1.,uGlow);
      vec3 e=normalize(uEye-vW), h=normalize(e+normalize(uL+vec3(.25,.1,0.)));
      if(gl_FrontFacing) c+=uGloss*vec3(1.,.96,.9)*pow(max(dot(n,h),0.),46.)*.13;
      c*=mix(mix(vec3(.70,.655,.615),vec3(.86),uKind>1.5?1.:uGlow),vec3(1.),v);
      o=vec4(c*al,al);
    }`);

  const GX = 22, GY = 28, grid = [], idx = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) grid.push(x / GX, y / GY);
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x; idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1); }
  const flat = gl.createVertexArray(), folded = gl.createVertexArray(), corners = gl.createBuffer(); gl.bindVertexArray(flat);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(folded); gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  [[0, 2, 0], [1, 3, 8], [2, 3, 20]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, at); });
  // One object: a bent sheet from the shared grid, or a folded one from its own triangles (8 numbers a corner: place on the sheet, position, normal).
  const shape = (o, u) => {
    gl.uniform1f(u.uMesh, o.mesh ? 1 : 0); gl.bindVertexArray(o.mesh ? folded : flat);
    if (o.mesh) { gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, o.mesh, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, o.mesh.length / 8); }
    else gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  };

  const SM = innerWidth < 700 ? 1024 : 2048, shadowTex = gl.createTexture(), shadowFb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = (src, blank) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(blank || [255, 251, 244, 255]));
    if (src) {
      const laid = window.ImageBitmap && src instanceof ImageBitmap; // already turned over
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !laid); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (laid) src.close();
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  const white = texture(null);

  let W = 0, H = 0;
  const camera = (cam, mx = 0, my = 0) => {
    const near = 1, far = 24, asp = W / H, f = 1 / Math.tan(FOV / 2) * cam.zoom;
    const proj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -cam.ox, -cam.oy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0]);
    const view = mul(model(0, 0, -DIST, -(cam.tilt + my * .05), 0, 0, 1), mul(model(0, 0, 0, 0, 0, cam.turn + mx * .06, 1), model(-(cam.x || 0), -(cam.y || 0), 0, 0, 0, 0, 1)));
    return { vp: mul(proj, view), eye: [0, 1, 2].map(j => view[j * 4 + 2] * DIST + [cam.x || 0, cam.y || 0, 0][j]) };
  };
  const render = (list, { vp, eye }, sun, ground = BG) => {
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depthProg.p);
    gl.uniformMatrix4fv(depthProg.u.uVP, false, sun.vp);
    for (const o of list) if (o.alpha > .6) { gl.uniformMatrix4fv(depthProg.u.uM, false, o.m); gl.uniform2fv(depthProg.u.uSize, o.size); gl.uniform4fv(depthProg.u.uBend, o.bend); gl.uniform1f(depthProg.u.uR, o.r); shape(o, depthProg.u); }

    const u = mainProg.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(...ground, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(mainProg.p);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLVP, false, sun.vp); gl.uniform3fv(u.uL, sun.dir); gl.uniform3fv(u.uEye, eye);
    gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uShadow, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    const put = o => {
      gl.uniformMatrix4fv(u.uM, false, o.m); gl.uniform2fv(u.uSize, o.size); gl.uniform4fv(u.uBend, o.bend); gl.uniform2fv(u.uFit, o.fit || [1, 1]);
      gl.uniform1f(u.uMix, o.mix || 0); gl.uniform1f(u.uKind, o.kind); gl.uniform1f(u.uR, o.r); gl.uniform1f(u.uGloss, o.gloss); gl.uniform1f(u.uGlow, o.glow || 0); gl.uniform1f(u.uBack, o.back ? 1 : 0); gl.uniform1f(u.uGrain, o.r || o.kind > 1 || o.size[0] > 9 ? 0 : 1); gl.uniform1f(u.uWorn, o.worn || 0); gl.uniform1f(u.uAlpha, o.alpha); gl.uniform3fv(u.uColor, o.color || [1, 1, 1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.back || o.b || o.a);
      shape(o, u);
    };
    put({ m: model(0, 0, 0, 0, 0, 0, 1), size: [40, 40], bend: [0, 0, 0, 0], a: white, kind: 0, color: ground, gloss: 0, alpha: 1, r: 0 });
    list.forEach(put);

  };
  const resize = dpr => { const r = canvas.getBoundingClientRect(); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } return r.width / r.height; };
  return { texture, white, camera, render, resize };
  };
  window.PaperGL = { create, BG, LEAN, stack, book, cut, lining, light, load, phone, laptop, keyboard, mul, model, clamp, lerp, ease, soft, out, glide, VIEW };
})();
