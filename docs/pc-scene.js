// Phone and PC on the same desk: pages leave one screen, cross the table and settle on the other.
// Drawn by paper-gl.js; a pure function of the clock, so the still for reduced motion is just one moment of it.
(() => {
  "use strict";
  const root = document.querySelector("[data-transfer]");
  if (!root || !window.PaperGL || !PaperGL.able) return;
  root.classList.add("is-live");
  PaperGL.later(root, () => {
    const canvas = root.querySelector("canvas"), calm = matchMedia("(prefers-reduced-motion: reduce)");
    const desk = PaperGL.create(canvas);
    if (!desk) return false;
    const { LEAN, light, load, loop, phone, laptop, keyboard, mul, model, clamp, lerp, ease, out, VIEW } = PaperGL, { texture, white } = desk, keys = texture(keyboard());
    const SUN = light([-.5, -.12, 1.15]), LOOP = 12;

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

    function draw() {
      const tall = asp < 1.15, t = clock % LOOP, list = [];
      const cam = tall ? { tilt: .72, zoom: .685 * clamp(asp / .66, .9, 1.4), turn: 0, ox: 0, oy: -.1 } : { tilt: .82, zoom: .82 * clamp(asp / 1.6, .72, 1), turn: 0, ox: 0, oy: -.185 };
      const lap = tall ? { x: .02, y: .74, rz: -.05 } : { x: 1.12, y: -.46, rz: -.1 }, ph = tall ? { x: -.78, y: -1.42, z: .02, rz: .12, s: 1.0 } : { x: -1.86, y: -.94, z: .02, rz: .13, s: 1.02 };
      const { list: machine, lid } = laptop(lap, keys, tex.pc, null, 0, white); list.push(...machine);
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
      if (!seen || document.hidden) { last = 0; return false; }
      const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
      if (gap > 30 && gap < 200) { if (slow < 2 && ++bad > 30) { slow++; bad = 0; measure(); } } else bad = Math.max(0, bad - 1);
      const g = 1 - Math.exp(-dt * 4), moving = Math.abs(tx - mx) + Math.abs(ty - my) > .002; mx += (tx - mx) * g; my += (ty - my) * g;
      if (jump !== null) { veil -= dt / .24; if (veil <= 0) { clock = jump; jump = null; } dirty = true; } // clear the table first, then start again
      else { veil = 1; if (playing) clock += dt; }
      if (playing || moving || dirty) { dirty = false; draw(); }
      const more = playing || moving || jump !== null; if (!more) last = 0; return more;
    }
    const go = loop(tick), wake = () => { dirty = true; if (root.classList.contains("is-ready")) go(); };
    const measure = () => { dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]); if (canvas.clientWidth) { asp = desk.resize(dpr); wake(); } };
    new ResizeObserver(measure).observe(canvas); measure();
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }, { rootMargin: "80px" }).observe(canvas); document.addEventListener("visibilitychange", wake);
    if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) root.addEventListener("pointermove", e => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = 1 - (e.clientY - r.top) / r.height * 2; wake(); });

    const pause = root.querySelector("[data-pause]");
    const play = on => { playing = on; pause.setAttribute("aria-pressed", String(!on)); wake(); };
    root.querySelectorAll("[data-send]").forEach(b => b.addEventListener("click", () => { const back = b.dataset.send === "back"; if (calm.matches) { clock = back ? 9 : 4.5; wake(); } else { root.dataset.way = b.dataset.send; const busy = pages.some(p => { const t = clock % LOOP; return t > p.from - .6 && t < p.from + TRIP + (p.back ? .4 : 2.6); }); jump = back ? 6.45 : .9; if (!busy) veil = 0; play(true); } }));
    pause.addEventListener("click", () => play(!playing)); if (calm.matches) { pause.hidden = true; clock = 4.5; }

    // Textures are only fetched when the section is getting close.
    const near = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; near.disconnect();
      const jobs = pages.map(p => [p.name, `${root.dataset.sheets}/${p.name}.webp`]).concat([["pc", `${root.dataset.screens}/pc-window.webp`], ["phone", `${root.dataset.screens}/pc.webp`]]);
      Promise.all([desk.ready, ...jobs.map(([k, u]) => load(u).then(im => { tex[k] = texture(im); }, () => {}))]).then(() => { root.classList.add("is-ready"); wake(); }, () => root.classList.remove("is-live"));
    }, { rootMargin: "1200px" });
    near.observe(root);
    window.__transfer = { still(t) { clock = t; veil = 1; return draw(); }, ready: () => root.classList.contains("is-ready") };
    return true;
  });
})();
