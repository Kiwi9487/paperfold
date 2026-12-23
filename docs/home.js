// Small behaviours of the home page below the desk scene.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const guard = f => { try { f(); } catch (e) { console.error(e); } };

  guard(() => { // header steps aside on the way down
    const bar = $(".bar"), menu = $(".menu"), desk = $("[data-desk]"); let y0 = scrollY; // download pages have no desk
    const on = () => {
      const y = scrollY, d = y - y0; if (Math.abs(d) < 6 && y > 10) return;
      bar.classList.toggle("is-away", d > 0 && y > innerHeight * .5 && !menu.open);
      if (desk) bar.classList.toggle("is-solid", y > desk.offsetTop + desk.offsetHeight - innerHeight * 1.7 || menu.open); y0 = y;
    };
    addEventListener("scroll", on, { passive: true });
    if (desk) menu.addEventListener("toggle", () => bar.classList.toggle("is-solid", menu.open || scrollY > desk.offsetHeight));
    $$(".menu a").forEach(a => a.addEventListener("click", () => { menu.open = false; }));
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
    document.addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    // "Features" lands on the first tool, which is one screen into the pinned desk
    $$('a[href="#tools"]').forEach(a => a.addEventListener("click", e => { if (!document.documentElement.classList.contains("gl")) return; e.preventDefault(); scrollTo({ top: desk.offsetTop + innerHeight * 2 }); }));
  });

  // The page that reflows. When the size of the type changes, every letter travels to its new place, like movable type.
  guard(() => {
    const box = $("[data-reader]"); if (!box) return;
    const size = $("#type-size"), find = $("#find"), page = $(".slate-page", box), flow = $(".slate-flow", box), canvas = $("canvas", page), g = canvas.getContext("2d"), mark = $("[data-page]", box), turns = $$("[data-turn]", box);
    const letters = []; // every letter of the text, with its node
    const walk = document.createTreeWalker(flow, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) for (let i = 0; i < n.length; i++) if (n.data[i].trim()) letters.push({ node: n, i, ch: n.data[i], head: !!n.parentNode.closest("h4"), x: 0, y: 0, s: 1 });
    let width = 0, step = 1, pages = 1, at = 0, first = 0, run = 0, touched = false;

    const spot = document.createRange();
    const measure = () => { // where every letter is now, relative to the page, and the column it is in
      const r = page.getBoundingClientRect(), pad = parseFloat(getComputedStyle(page).paddingLeft), f = flow.getBoundingClientRect(), type = +size.value;
      return letters.map(l => { spot.setStart(l.node, l.i); spot.setEnd(l.node, l.i + 1); const q = spot.getClientRects()[0] || spot.getBoundingClientRect(); return { x: q.left - f.left + pad, y: q.top - r.top, col: Math.max(0, Math.round((q.left - f.left - width / 2 + q.width / 2) / step)), s: type * (l.head ? 1.42 : 1) }; });
    };
    const show = (n, still) => {
      at = clamp(n, 0, pages - 1); if (still) flow.style.transition = "none"; flow.style.translate = `${-at * step}px 0`; if (still) { flow.offsetWidth; flow.style.transition = ""; }
      mark.textContent = `${at + 1} / ${pages}`; turns[0].disabled = !at; turns[1].disabled = at === pages - 1;
    };
    const lay = () => { // set the columns, then open the page that holds the letter we were reading from
      const cs = getComputedStyle(page), pad = parseFloat(cs.paddingLeft); width = page.clientWidth - 2 * pad; step = width + 2 * pad;
      flow.style.columnWidth = width + "px"; flow.style.columnGap = 2 * pad + "px"; page.style.setProperty("--type", size.value + "px");
      flow.style.translate = `${-at * step}px 0`; const spots = measure(); pages = Math.max(...spots.map(s => s.col)) + 1; show(spots[first].col, true); return spots;
    };
    const setType = () => {
      const before = calm.matches || !width ? null : letters.map(l => ({ x: l.x, y: l.y, s: l.s })), spots = lay(), goal = spots.map(s => ({ x: s.x - at * step, y: s.y, s: s.s }));
      const land = () => { letters.forEach((l, i) => Object.assign(l, goal[i])); page.classList.remove("is-setting"); };
      cancelAnimationFrame(run); if (!before) return land();
      const dpr = Math.min(2, devicePixelRatio || 1), W = page.clientWidth, H = page.clientHeight; if (canvas.width !== W * dpr || canvas.height !== H * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
      const text = getComputedStyle(page), face = [`400 40px ${text.fontFamily}`, `600 40px ${getComputedStyle($("h4", flow)).fontFamily}`], rise = face.map(f => { g.font = f; return g.measureText("Hx").fontBoundingBoxAscent / 40; });
      const seen = letters.map((l, i) => i).filter(i => [before[i], goal[i]].some(p => p.x > -40 && p.x < W + 40 && p.y < H + 40)), t0 = performance.now(), SPAN = 420, LAG = 160;
      const draw = now => {
        const t = now - t0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.fillStyle = text.color; let head = null;
        for (const i of seen) {
          const l = letters[i], a = before[i], b = goal[i], k = clamp((t - LAG * clamp(b.y / H, 0, 1)) / SPAN, 0, 1), e = 1 - (1 - k) ** 3;
          l.x = a.x + (b.x - a.x) * e; l.y = a.y + (b.y - a.y) * e; l.s = a.s + (b.s - a.s) * e;
          if (head !== l.head) { head = l.head; g.font = face[+head]; }
          const z = l.s / 40 * dpr; g.setTransform(z, 0, 0, z, l.x * dpr, l.y * dpr); g.fillText(l.ch, 0, rise[+head] * 40);
        }
        if (t < SPAN + LAG) run = requestAnimationFrame(draw); else land();
      };
      letters.forEach((l, i) => { l.x = before[i].x; l.y = before[i].y; l.s = before[i].s; }); page.classList.add("is-setting"); draw(t0);
    };
    const turn = d => { cancelAnimationFrame(run); page.classList.remove("is-setting"); touched = true; show(at + d); const spots = measure(); first = Math.max(0, spots.findIndex(s => s.col === at)); letters.forEach((l, i) => { l.x = spots[i].x - at * step; l.y = spots[i].y; l.s = spots[i].s; }); };

    box.classList.add("is-paged"); if (innerWidth < 700) size.value = 18;
    const settle = () => { if (!page.clientWidth) return; cancelAnimationFrame(run); page.classList.remove("is-setting"); const spots = lay(); letters.forEach((l, i) => { l.x = spots[i].x - at * step; l.y = spots[i].y; l.s = spots[i].s; }); };
    settle(); new ResizeObserver(settle).observe(page); if (document.fonts) document.fonts.ready.then(settle);
    size.addEventListener("input", () => { touched = true; setType(); });
    turns.forEach(b => b.addEventListener("click", () => turn(+b.dataset.turn)));
    find.addEventListener("click", () => find.setAttribute("aria-pressed", String(page.classList.toggle("is-finding"))));
    // it shows what it can do once, when it comes into view
    if (!calm.matches) new IntersectionObserver((e, eye) => { if (!e[0].isIntersecting) return; eye.disconnect(); setTimeout(() => { if (touched) return; size.value = +size.value + 7; setType(); }, 700); }, { threshold: .75 }).observe(page);
  });

  guard(() => { // the ledger is ruled and filled in line by line, once, when the sheet is in view
    const list = $(".ledger dl"); if (!list || calm.matches) return; list.classList.add("is-blank");
    new IntersectionObserver((e, eye) => { if (!e[0].isIntersecting) return; eye.disconnect(); list.classList.add("is-ruled"); }, { threshold: .35 }).observe(list);
  });

  guard(() => { // day and night
    const box = $("[data-daynight]"), dusk = $("#dusk"); if (!box) return; let held = false, touched = false;
    const film = matchMedia("(hover: none), (pointer: coarse), (max-width: 760px)").matches && !calm.matches; // on a phone nobody drags it: the day breaks by itself
    // the leaning line has to go a little past both edges
    const set = v => { v = clamp(v, 0, 100); dusk.value = v; box.style.setProperty("--x", (v * 1.14 - 7).toFixed(2) + "%"); };
    if (film) {
      box.classList.add("is-film"); dusk.remove(); set(0);
      let run = 0, t = 0, last = 0, day = false;
      const step = now => { // night to day in two seconds, and it stays day until the sheet has left the screen
        t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; const p = clamp((t - .35) / 2.1, 0, 1); set((p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2) * 100);
        run = p < 1 ? requestAnimationFrame(step) : 0;
      };
      const look = () => {
        const r = box.parentNode.getBoundingClientRect();
        if (r.top > innerHeight * .98 || r.bottom < 0) { if (day) { cancelAnimationFrame(run); run = t = last = 0; day = false; set(r.bottom < 0 ? 100 : 0); } }
        else if (!day && (r.top < innerHeight * .12 && r.bottom > innerHeight * .9)) { day = true; if (+box.style.getPropertyValue("--x").slice(0, -1) < 100) run = requestAnimationFrame(step); }
      };
      addEventListener("scroll", look, { passive: true }); look(); return;
    }
    const at = e => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width * 100 + 7) / 1.14); };
    dusk.addEventListener("input", () => { touched = true; set(+dusk.value); });
    box.addEventListener("pointerdown", e => { if (e.target === dusk) return; held = touched = true; box.setPointerCapture(e.pointerId); at(e); });
    box.addEventListener("pointermove", e => { if (held) at(e); });
    for (const n of ["pointerup", "pointercancel"]) box.addEventListener(n, () => { held = false; });
    // until someone takes the edge, the day breaks with the scroll; it is always light by the time the page moves on
    const fall = () => {
      const stage = box.parentNode.getBoundingClientRect(), hold = stage.height - box.offsetHeight, gone = -stage.top;
      if (calm.matches) { if (!touched) set(50); return; }
      const p = hold > 20 ? gone / hold : (innerHeight - stage.top) / (innerHeight + stage.height) * 2.95 - .85;
      if (!touched) set(clamp((p - .08) / .74, 0, 1) * 100); else if (p > .86) set(Math.max(+dusk.value, clamp((p - .86) / .14, 0, 1) * 100));
    };
    addEventListener("scroll", fall, { passive: true }); addEventListener("resize", fall); fall();
  });

  guard(() => { // one answer at a time
    const items = $$(".faq-item");
    items.forEach(i => i.addEventListener("toggle", () => { if (i.open) items.forEach(o => { if (o !== i) o.open = false; }); }));
  });
})();
