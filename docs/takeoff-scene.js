// The end of the home page: the orange wall turns out to be the cover, seen from very close.
// It comes loose, settles on the table as a sheet, folds into a dart and waits. Whoever presses a button throws it: it circles
// the words, carries them off in its wake and flies on, and the download page picks it up in the very same place (flight-scene.js).
(() => {
  "use strict";
  const root = document.querySelector("[data-takeoff]");
  if (!root || !window.PaperGL || !PaperGL.plane || !PaperGL.able) return;
  root.classList.add("is-live");
  PaperGL.later(root, () => {
    const canvas = root.querySelector("canvas"), calm = matchMedia("(prefers-reduced-motion: reduce)"), desk = PaperGL.create(canvas);
    if (!desk) return false;
    const { light, load, loop, plane, relay, model, clamp, lerp, soft, glide } = PaperGL, pace = { at: 0, speed: 0 }, aim = { at: 0, speed: 0 }, A4 = [1, 1.414], GROUND = [.953, .765, .667], span = (v, a, b) => clamp((v - a) / (b - a));
    const THROW = 1.55, links = [...root.querySelectorAll(".close-get a")], words = root.querySelector(".wrap");
    let asp = 2, cur = 0, want = 0, seen = false, last = 0, dirty = true, cover = null, lining = desk.texture(PaperGL.lining()), left = -9, slow = 0, bad = 0, ready = 0, pieces = null, SUN = light(relay.sun);

    const turned = (a, b) => { while (a - b > Math.PI) a -= 2 * Math.PI; while (a - b < -Math.PI) a += 2 * Math.PI; return a; };
    const blend = (a, b, w) => { const o = {}; for (const k in b) o[k] = lerp(k === "rz" ? turned(a[k], b[k]) : a[k] ?? b[k], b[k], w); return o; };
    // Where a point at height z has to be to show at a place of the screen (-1 to 1, from the lower left corner).
    const spot = ([sx, sy, z], vp) => {
      const row = (n, s) => [vp[n] - s * vp[3], vp[4 + n] - s * vp[7], -(vp[8 + n] - s * vp[11]) * z - (vp[12 + n] - s * vp[15])], [a, b, e] = row(0, sx), [c, d, f] = row(1, sy), q = a * d - b * c;
      return [(e * d - b * f) / q, (a * f - e * c) / q, z];
    };
    const shown = (o, vp) => { const w = vp[3] * o.x + vp[7] * o.y + vp[11] * o.z + vp[15]; return [(vp[0] * o.x + vp[4] * o.y + vp[8] * o.z + vp[12]) / w, (vp[1] * o.x + vp[5] * o.y + vp[9] * o.z + vp[13]) / w]; };
    const curve = (pts, v) => { // a smooth line through points
      const n = pts.length - 1, f = clamp(v) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, P = j => pts[clamp(j, 0, n)], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
    };

    // Everything that can be said about a moment: `p` is the scroll, `sec` the clock, `t` the time since the throw.
    const rest = tall => ({ tilt: .34, zoom: tall ? .8 * clamp(asp / .46, .9, 1.7) : 1, turn: 0, ox: 0, oy: 0 });
    const waiting = (p, sec, held) => {
      const tall = asp < 1, small = soft(span(p, .02, .42)), lift = soft(span(p, .5, .95)), fit = tall ? 1 : clamp(asp / 1.75, .7, 1);
      const close = Math.max(6.6, 4.9 * asp), at = tall ? { x: .06, y: .84, s: .94 } : { x: canvas.clientHeight < 480 ? 1.04 * asp : Math.min(1.78, 1.02 * asp), y: .02, s: 1.66 * fit }, s = Math.exp(lerp(Math.log(close), Math.log(at.s), small));
      const wait = calm.matches ? 0 : lift, way = Math.sin(Math.PI * small), // it swings out to the right, so that the mark on the cover does not pass behind the buttons
        o = { x: lerp(tall ? .29 * close : .08 * close, at.x, small) + (tall ? 0 : way * .62 * asp), y: lerp(.3 * close, at.y, small) - (tall ? .3 * lift : way * .3), z: lerp(.02, .7, lift), rx: lift * .22, ry: lift * -.12, rz: lerp(-.1 * small, -.72, lift), s: s * lerp(1, tall ? .82 : .9, lift) };
      o.x += Math.sin(sec * .7) * .04 * wait; o.y += Math.cos(sec * .55) * .035 * wait; o.z += Math.sin(sec * 1.1) * .04 * wait; o.ry += Math.sin(sec * .8) * .13 * wait; o.rx += Math.cos(sec * .7) * .05 * wait;
      // a hand on a button takes aim: the dart is drawn back a little and trembles
      const back = held * lift; o.x -= .17 * back; o.y -= .15 * back; o.rx += .1 * back; o.ry += Math.sin(sec * 21) * .012 * back;
      return { o, small, lift };
    };
    // The way around the words, in places of the screen and heights above the table.
    const path = (tall, from, to) => tall
      ? [from, [from[0] - .1, from[1] - .05, .75], [.5, .58, 1.05], [.4, .8, 1.25], [-.1, .84, 1.45], [-.62, .42, 1.6], [-.6, -.26, 1.6], [-.06, -.62, 1.5], [.5, -.3, 1.4], [.24, .3, 1.25], to]
      : [from, [from[0] - .05, from[1] - .1, .75], [.72, .26, 1.05], [.62, .6, 1.25], [.2, .72, 1.45], [-.42, .56, 1.6], [-.76, .06, 1.7], [-.58, -.46, 1.6], [-.24, -.44, 1.4], to];
    const thrown = (t, p, sec) => {
      const part = relay.part(), { cam: next, dart } = relay.at(asp / part), tall = asp < 1, one = rest(tall), base = waiting(p, sec, 1).o, two = { ...next, zoom: next.zoom * part, oy: 1 - part };
      const look = q => { const c = {}, w = soft(span(q, .15, 1)); for (const k in one) c[k] = lerp(one[k], two[k], w); return c; }, clock = q => q < .16 ? .06 * soft(q / .16) : lerp(.06, 1, 1 - Math.pow(1 - (q - .16) / .84, 1.7));
      const start = shown(base, desk.camera(one).vp), pts = path(tall, [...start, base.z], [...shown(dart, desk.camera(two).vp), dart.z]);
      const where = q => { const e = clamp(q), vp = desk.camera(look(e)).vp; return spot(curve(pts, clock(e)), vp); };
      const heading = q => { const a = where(Math.max(.17, q - .05)), b = where(Math.max(.2, q + .05)); return b.map((v, i) => v - a[i]); }; // drawn back first, without turning round
      const q = t / THROW, d = heading(q), was = heading(q - .07), at = where(q);
      const rz = turned(Math.atan2(-d[0], d[1]), lerp(-.72, 2 * Math.PI + dart.rz, soft(span(q, .1, 1)))), /* once round, always the same way */ old = Math.atan2(-was[0], was[1]), turn = turned(rz, old) - old;
      let o = { x: at[0], y: at[1], z: at[2], rz, rx: Math.atan2(d[2], Math.hypot(d[0], d[1])) * .7, ry: clamp(-turn * 1.1, -.85, .85), s: lerp(base.s, dart.s, soft(span(q, .1, .9))) };
      o = blend({ ...base, x: o.x, y: o.y, z: o.z, s: o.s }, o, soft(span(q, .1, .3))); o = blend(o, { ...dart, x: o.x, y: o.y, z: o.z, s: o.s }, soft(span(q, .74, 1)));
      return { o: q >= 1 ? { ...dart } : o, cam: look(clamp(q)), flex: -14 * Math.sin(Math.PI * span(q, .1, .5)) };
    };

    // The words are lifted by the wake, letter by letter, in the moment the dart comes past.
    const cut = () => {
      const h = words.querySelector("h2"), kept = h.innerHTML; let list = [];
      h.setAttribute("aria-label", h.textContent); const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
      for (const n of texts) { const row = document.createDocumentFragment(); for (const w of n.data.split(/(\s+)/)) { if (!w.trim()) { row.append(w); continue; } const box = document.createElement("span"); box.style.whiteSpace = "nowrap"; box.setAttribute("aria-hidden", "true"); for (const ch of w) { const i = document.createElement("i"); i.textContent = ch; i.className = "flies"; box.append(i); list.push(i); } row.append(box); } n.replaceWith(row); }
      list.push(...links);
      const R = canvas.getBoundingClientRect(), way = Array.from({ length: 70 }, (_, i) => { const t = i / 69 * THROW, f = thrown(t, 1, 9), [x, y] = shown(f.o, desk.camera(f.cam).vp); return { t, x: (x + 1) / 2 * R.width, y: (1 - y) / 2 * R.height }; });
      const reach = Math.min(R.width, R.height);
      pieces = { kept, h, list: list.map((el, i) => {
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2 - R.left, y = r.top + r.height / 2 - R.top; let best = 1e9, k = 0; way.forEach((w, j) => { const d = Math.hypot(w.x - x, w.y - y); if (d < best) { best = d; k = j; } });
        const a = way[Math.max(0, k - 2)], b = way[Math.min(69, k + 2)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, wild = Math.sin(i * 12.9898) * 43758.5453, r1 = wild - Math.floor(wild), r2 = (r1 * 7.13) % 1, button = links.includes(el);
        return { el, at: clamp(way[k].t - .1 + r2 * .07, .2, THROW - .64), dx: ((b.x - a.x) / l * .3 + (r1 - .5) * .12) * reach, dy: ((b.y - a.y) / l * .22 - .14 - r2 * .1) * reach, rot: (r1 - .5) * (button ? 26 : 150), tip: (r2 - .5) * (button ? 50 : 130), grow: button ? .06 : .3 };
      }) };
    };
    const blow = t => { for (const { el, at, dx, dy, rot, tip, grow } of pieces.list) { const q = span(t, at, at + .62), e = q * q * (1.6 - .6 * q); el.style.transform = q ? `translate(${(dx * e).toFixed(1)}px, ${(dy * e).toFixed(1)}px) perspective(700px) rotateX(${(tip * e).toFixed(1)}deg) rotateZ(${(rot * e).toFixed(1)}deg) scale(${(1 + grow * e).toFixed(3)})` : ""; el.style.opacity = (1 - soft(span(q, .35, 1))).toFixed(3); } };
    // The words are part of the page, not of the scene. So that the dart passes above them, its outline is laid over them once more.
    const over = document.createElement("canvas"), ink = over.getContext("2d"); over.className = "close-over"; over.setAttribute("aria-hidden", "true");
    const above = ({ mesh, m }, vp) => {
      const W = canvas.width, H = canvas.height, P = [], full = PaperGL.mul(vp, m); if (over.width !== W || over.height !== H) { over.width = W; over.height = H; }
      for (let i = 0; i < mesh.length; i += 8) { const [x, y, z] = [mesh[i + 2], mesh[i + 3], mesh[i + 4]], w = full[3] * x + full[7] * y + full[11] * z + full[15]; P.push([((full[0] * x + full[4] * y + full[8] * z + full[12]) / w + 1) / 2 * W, (1 - (full[1] * x + full[5] * y + full[9] * z + full[13]) / w) / 2 * H]); }
      const xs = P.map(q => q[0]), ys = P.map(q => q[1]), l = Math.max(0, Math.floor(Math.min(...xs)) - 1), t = Math.max(0, Math.floor(Math.min(...ys)) - 1), w = Math.min(W, Math.max(...xs) + 2) - l, h = Math.min(H, Math.max(...ys) + 2) - t;
      ink.globalCompositeOperation = "source-over"; ink.clearRect(0, 0, W, H); if (w <= 0 || h <= 0) return; ink.beginPath();
      for (let i = 0; i < P.length; i += 3) { const [a, b, c] = [P[i], P[i + 1], P[i + 2]], ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; ink.moveTo(...a); ink.lineTo(...(ccw ? b : c)); ink.lineTo(...(ccw ? c : b)); ink.closePath(); }
      ink.fill(); ink.globalCompositeOperation = "source-in"; ink.drawImage(canvas, l, t, w, h, l, t, w, h);
    };
    const settle = () => { left = -9; over.remove(); if (pieces) { pieces.h.innerHTML = pieces.kept; pieces.h.removeAttribute("aria-label"); links.forEach(a => { a.style.transform = a.style.opacity = ""; }); pieces = null; } root.classList.remove("is-thrown"); };

    function draw(now) {
      const sec = now / 1000, t = sec - left, off = left > 0, p = calm.matches ? 1 : cur, w = waiting(p, sec, calm.matches ? 0 : clamp(aim.at)); let { o } = w, cam = { ...rest(asp < 1) }, flex = calm.matches ? 0 : Math.sin(sec * 1.7) * 1.6 * w.lift; cam.tilt *= w.small;
      if (off) { const f = thrown(t, p, left); o = f.o; cam = f.cam; flex = f.flex; }
      const fold = span(p, .4, .84), curl = fold ? 0 : .42 * Math.sin(Math.PI * soft(span(p, .06, .41))); // on its way down the sheet bends, and lies flat when it lands
      const list = [{ id: "cover", m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: A4, bend: [curl, 1.1, 0, 0], ...(fold && { mesh: plane(A4, fold, flex) }), a: cover || desk.white, back: lining, worn: span(p, .42, .8), kind: 1, gloss: .5 * w.small, alpha: 1, r: 0 }];
      const eye = desk.camera(cam); desk.render(list, eye, SUN, GROUND);
      if (off && pieces) { if (!over.parentNode) words.after(over); above(list[0], eye.vp); blow(t); }
      return list;
    }

    const measure = () => { if (canvas.clientWidth) { asp = desk.resize(Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow])); scrolled(); wake(); } };
    const scrolled = () => { const r = root.getBoundingClientRect(); want = clamp(-r.top / Math.max(1, r.height - canvas.clientHeight)); seen = r.top < innerHeight && r.bottom > 0; };
    function tick(now) {
      if (!seen || document.hidden) { last = 0; return false; }
      const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
      if (gap > 30 && gap < 200) { if (slow < 2 && left < 0 && ++bad > 30) { slow++; bad = 0; measure(); } } else bad = Math.max(0, bad - 1);
      const moving = !calm.matches && glide(pace, want, dt); if (calm.matches) pace.at = want; cur = pace.at; glide(aim, ready, dt);
      const more = moving || (!calm.matches && cur > .4); // once it is a plane it keeps hovering
      if (more || dirty) { dirty = false; draw(now); }
      if (left > 0 && now / 1000 - left >= THROW) hand();
      if (!more) last = 0; return more;
    }
    const go = loop(tick), wake = () => { dirty = true; if (root.classList.contains("is-ready")) go(); };

    // The throw, and the hand-over: the last picture goes along, so that the next page can show it before it has drawn anything itself.
    let target = "";
    const hand = () => {
      if (!target) return; const to = target; target = "";
      try {
        const part = relay.part(), k = Math.min(1, 1600 / canvas.width), c = document.createElement("canvas"), h = canvas.height * part; c.width = Math.round(canvas.width * k); c.height = Math.round(h * k);
        draw(performance.now()); c.getContext("2d").drawImage(canvas, 0, 0, canvas.width, h, 0, 0, c.width, c.height); sessionStorage.setItem(relay.key, Date.now() + c.toDataURL("image/webp", .94));
      } catch (e) { /* then the next page starts without it */ }
      location.href = to;
    };
    const send = (e, a) => {
      if (calm.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !root.classList.contains("is-ready")) return;
      e.preventDefault(); if (target) return hand(); // pressed twice: no more waiting
      const r = root.getBoundingClientRect(), end = r.top + scrollY + r.height - canvas.clientHeight; target = a.href;
      document.querySelector(".bar")?.classList.add("is-away"); root.classList.add("is-thrown");
      const start = () => { if (left > 0 || !target) return; pace.at = cur = want = 1; cut(); left = performance.now() / 1000; wake(); setTimeout(hand, THROW * 1000 + 700); };
      if (cur > .93 && Math.abs(scrollY - end) < 3) start();
      else { scrollTo({ top: end, behavior: "smooth" }); const t0 = performance.now(), look = () => { if (cur > .985 && Math.abs(scrollY - end) < 3 || performance.now() - t0 > 1500) start(); else setTimeout(look, 30); }; look(); }
    };
    for (const a of links) {
      a.addEventListener("click", e => send(e, a));
      for (const [name, on] of [["pointerenter", 1], ["focus", 1], ["pointerleave", 0], ["blur", 0]]) a.addEventListener(name, e => { if (e.pointerType !== "touch") { ready = on; wake(); } });
    }
    addEventListener("pageshow", e => { if (e.persisted) { target = ""; settle(); measure(); } });

    addEventListener("scroll", () => { scrolled(); if (seen) wake(); }, { passive: true }); document.addEventListener("visibilitychange", wake); addEventListener("resize", measure); new ResizeObserver(measure).observe(canvas);
    const near = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; near.disconnect();
      Promise.all([load(`${root.dataset.sheets}/cover.webp`), desk.ready]).then(([im]) => { cover = desk.texture(im); measure(); cur = pace.at = want; root.classList.add("is-ready"); wake(); }, () => root.classList.remove("is-live"));
      // what the next page needs, so that it is there at once
      const sheets = root.dataset.sheets, own = document.querySelector('script[src*="paper-plane"]').getAttribute("src"), page = links[0].getAttribute("href").split("#")[0];
      for (const href of [page, ...["download.css", "flight-scene.js", "download.js"].map(f => own.replace("paper-plane.js", f)), `${sheets}/map.webp`, `${sheets.replace("sheets", "screens")}/home-light.webp`, `${sheets.replace("sheets", "screens")}/pc-window.webp`]) document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href }));
    }, { rootMargin: "1400px" });
    near.observe(root);
    window.__takeoff = { still(p, sec = 9, since) { cur = want = pace.at = p; pace.speed = 0; if (since === undefined) settle(); else { if (!pieces) cut(); left = sec - since; } return draw(sec * 1000); }, ready: () => !!cover, THROW };
    return true;
  });
})();
