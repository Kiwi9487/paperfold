// The end of the home page: the orange wall turns out to be the cover, seen from very close.
// It shrinks to a sheet on the table, folds into a dart and waits for someone to send it off.
// The download page picks it up from there (flight-scene.js).
(() => {
  "use strict";
  const root = document.querySelector("[data-takeoff]");
  if (!root || !window.PaperGL || !PaperGL.plane || !PaperGL.able) return;
  root.classList.add("is-live");
  PaperGL.later(root, () => {
    const canvas = root.querySelector("canvas"), calm = matchMedia("(prefers-reduced-motion: reduce)"), desk = PaperGL.create(canvas);
    if (!desk) return false;
    const { light, load, loop, plane, model, clamp, lerp, soft, glide } = PaperGL, pace = { at: 0, speed: 0 }, SUN = light([-.42, .3, 1.15]), A4 = [1, 1.414], GROUND = [.953, .765, .667], span = (v, a, b) => clamp((v - a) / (b - a));
    let asp = 2, cur = 0, want = 0, seen = false, last = 0, dirty = true, cover = null, lining = desk.texture(PaperGL.lining()), left = -9, slow = 0, bad = 0;

    function draw(now) {
      const tall = asp < 1, p = calm.matches ? 1 : cur, sec = now / 1000, small = soft(span(p, .02, .42)), lift = soft(span(p, .5, .95)), gone = span(sec - left, 0, 1.5);
      const close = Math.max(6.6, 4.9 * asp), at = tall ? { x: .06, y: .84, s: .94 } : { x: Math.min(1.78, .98 * asp), y: .02, s: 1.66 }, s = Math.exp(lerp(Math.log(close), Math.log(at.s), small));
      const wait = calm.matches ? 0 : lift, way = Math.sin(Math.PI * small), // it swings out to the right, so that the mark on the cover does not pass behind the buttons
        o = { x: lerp(tall ? .29 * close : .08 * close, at.x, small) + (tall ? 0 : way * .62 * asp), y: lerp(.3 * close, at.y, small) - (tall ? .3 * lift : way * .3), z: lerp(.02, .7, lift), rx: lift * .22, ry: lift * -.12, rz: lerp(-.1 * small, -.72, lift), s: s * lerp(1, tall ? .82 : .9, lift) };
      o.x += Math.sin(sec * .7) * .04 * wait; o.y += Math.cos(sec * .55) * .035 * wait; o.z += Math.sin(sec * 1.1) * .04 * wait; o.ry += Math.sin(sec * .8) * .13 * wait; o.rx += Math.cos(sec * .7) * .05 * wait;
      if (gone > 0 && gone < 1) { const back = Math.sin(Math.min(1, gone * 4) * Math.PI / 2) * .18, go = Math.pow(span(gone, .2, 1), 2) * 6 - back; o.x += go * .75; o.y += go * .7; o.z += Math.max(0, go) * .22; }
      const away = gone >= 1 && sec - left < 4.5, list = [];
      if (sec - left >= 4.5 && sec - left < 6) { const e = 1 - soft((sec - left - 4.5) / 1.5); o.x -= e * 4.4 * asp / 1.6; o.y -= e * 2.6; }
      if (!away) list.push({ id: "cover", m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: A4, bend: [0, 0, 0, 0], mesh: plane(A4, span(p, .4, .84)), a: cover || desk.white, back: lining, worn: span(p, .42, .8), kind: 1, gloss: .5 * small, alpha: 1, r: 0 });
      desk.render(list, desk.camera({ tilt: .34 * small, zoom: tall ? .8 * clamp(asp / .46, .9, 1.7) : 1, turn: 0, ox: 0, oy: 0 }), SUN, GROUND);
      return list;
    }

    const measure = () => { if (canvas.clientWidth) { asp = desk.resize(Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow])); scrolled(); wake(); } };
    const scrolled = () => { const r = root.getBoundingClientRect(); want = clamp(-r.top / Math.max(1, r.height - canvas.clientHeight)); seen = r.top < innerHeight && r.bottom > 0; };
    function tick(now) {
      if (!seen || document.hidden) { last = 0; return false; }
      const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
      if (gap > 30 && gap < 200) { if (slow < 2 && ++bad > 30) { slow++; bad = 0; measure(); } } else bad = Math.max(0, bad - 1);
      const moving = !calm.matches && glide(pace, want, dt); if (calm.matches) pace.at = want; cur = pace.at;
      const more = moving || (!calm.matches && cur > .5); // once it is a plane it keeps hovering
      if (more || dirty) { dirty = false; draw(now); }
      if (!more) last = 0; return more;
    }
    const go = loop(tick), wake = () => { dirty = true; if (root.classList.contains("is-ready")) go(); };
    addEventListener("scroll", () => { scrolled(); if (seen) wake(); }, { passive: true }); document.addEventListener("visibilitychange", wake); addEventListener("resize", measure); new ResizeObserver(measure).observe(canvas);
    root.querySelectorAll(".close-get a").forEach(a => a.addEventListener("click", () => { if (!calm.matches && cur > .7) left = performance.now() / 1000; }));
    const near = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; near.disconnect();
      Promise.all([load(`${root.dataset.sheets}/cover.webp`), desk.ready]).then(([im]) => { cover = desk.texture(im); measure(); cur = pace.at = want; root.classList.add("is-ready"); wake(); }, () => root.classList.remove("is-live"));
    }, { rootMargin: "1400px" });
    near.observe(root);
    window.__takeoff = { still(p, sec = 9, since) { cur = want = pace.at = p; pace.speed = 0; left = since === undefined ? -9 : sec - since; return draw(sec * 1000); }, ready: () => !!cover };
    return true;
  });
})();
