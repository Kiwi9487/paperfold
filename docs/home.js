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

  // Chinese has no spaces, so a browser breaks a line in the middle of a word. Here it is told where words end.
  guard(() => {
    if (!document.documentElement.lang.startsWith("zh") || !window.Intl || !Intl.Segmenter) return;
    const words = new Intl.Segmenter("zh", { granularity: "word" });
    $$("main :is(h1, h2, h3, h4, p, li, dd, summary span)").forEach(el => {
      if (el.closest("[aria-hidden=true], .slate-page") || (/H1|H2/.test(el.nodeName) && el.querySelector("br"))) return;
      [...el.childNodes].forEach(n => {
        if (n.nodeType !== 3 || !/[\u4e00-\u9fff]{2}/.test(n.data)) return;
        const parts = [], out = document.createDocumentFragment();
        for (const { segment: p } of words.segment(n.data)) { // brackets hold on to what they enclose, and a single character stays with a short word before it
          const last = parts[parts.length - 1];
          if (last && (/[「『（《“‘【([]$/.test(last) || /^[，。、；：？！」』）》”’】)\]%…]/.test(p) || (p.length < 2 && last.length < 4 || /^[\u4e00-\u9fff]$/.test(p) && last.length < 5) && !/[，。、；：？！\s]$/.test(last))) parts[parts.length - 1] += p; else parts.push(p);
        }
        const han = /[\u2e80-\u9fff\uff00-\uffef]/;
        parts.forEach((p, i) => { if (i && (han.test(parts[i - 1].slice(-1)) || han.test(p[0]))) out.append(document.createElement("wbr")); out.append(p); });
        if (/flex|grid/.test(getComputedStyle(el).display)) { const all = document.createElement("span"); all.append(out); n.replaceWith(all); } else n.replaceWith(out); // Firefox would make every word an item of its own
      });
      el.classList.add("by-word");
    });
  });

  // The page that reflows. First its letters fly in from the printed page beside it; after that, whenever the size of the type
  // changes, every letter travels to its new place, like movable type.
  guard(() => {
    const box = $("[data-reader]"); if (!box) return;
    const size = $("#type-size"), find = $("#find"), stage = $(".flow", box), page = $(".slate-page", box), flow = $(".slate-flow", box), canvas = $("canvas", page), g = canvas.getContext("2d"), mark = $("[data-page]", box), turns = $$("[data-turn]", box);
    const pieces = root => { // every letter and every picture, with its node
      const list = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n; (n = walk.nextNode());) {
        if (n.nodeName === "IMG") list.push({ img: n }); else if (n.nodeType === 3) { const by = n.parentNode.closest("h4, .cap"), head = by && by.nodeName === "H4"; for (let i = 0; i < n.length; i++) if (n.data[i].trim()) list.push({ node: n, i, ch: n.data[i], head: !!head, em: by ? head ? 1.42 : .82 : 1 }); }
      }
      return list;
    };
    const letters = pieces(flow), spot = document.createRange(), soft = t => t * t * (3 - 2 * t);
    const rect = l => { if (l.img) return l.img.getBoundingClientRect(); spot.setStart(l.node, l.i); spot.setEnd(l.node, l.i + 1); return [...spot.getClientRects()].pop() || spot.getBoundingClientRect(); }; // after a hyphen there are two boxes, the letter is in the last
    let width = 0, step = 1, pages = 1, at = 0, first = 0, run = 0, touched = false, faces = null;

    const measure = () => { // where everything is now, relative to the page, and the column it is in
      const r = page.getBoundingClientRect(), pad = parseFloat(getComputedStyle(page).paddingLeft), f = flow.getBoundingClientRect(), type = +size.value;
      return letters.map(l => { const q = rect(l); return { x: q.left - f.left + pad, y: q.top - r.top, col: Math.max(0, Math.round((q.left - f.left - width / 2 + q.width / 2) / step)), s: l.img ? q.width : type * l.em }; });
    };
    const show = (n, still) => {
      at = clamp(n, 0, pages - 1); if (still) flow.style.transition = "none"; flow.style.translate = `${-at * step}px 0`; if (still) { flow.offsetWidth; flow.style.transition = ""; }
      mark.textContent = `${at + 1} / ${pages}`; box.style.setProperty("--read", (at + 1) / pages); turns[0].disabled = !at; turns[1].disabled = at === pages - 1;
    };
    const lay = () => { // set the columns, then open the page that holds the letter we were reading from
      const cs = getComputedStyle(page), pad = parseFloat(cs.paddingLeft); width = page.clientWidth - 2 * pad; step = width + 2 * pad;
      flow.style.columnWidth = width + "px"; flow.style.columnGap = 2 * pad + "px"; page.style.setProperty("--type", size.value + "px");
      flow.style.translate = `${-at * step}px 0`; const spots = measure(); pages = Math.max(...spots.map(s => s.col)) + 1; show(spots[first].col, true); return spots;
    };
    const onPage = spots => spots.map(s => ({ x: s.x - at * step, y: s.y, s: s.s, col: s.col }));
    const font = ctx => { const text = getComputedStyle(page), of = [`400 40px ${text.fontFamily}`, `600 40px ${getComputedStyle($("h4", flow)).fontFamily}`]; return { color: text.color, of, rise: of.map(f => { ctx.font = f; return ctx.measureText("Hx").fontBoundingBoxAscent / 40; }), drop: of.map(f => { ctx.font = f; return ctx.measureText("Hx").fontBoundingBoxDescent / 40; }) }; };
    const sheet = (c, W, H) => { const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(W * dpr), h = Math.round(H * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return dpr; };
    // one letter or picture with its top left corner at x, y, turned by a
    let set = null; const put = (ctx, l, x, y, s, dpr, a = 0) => {
      const c = Math.cos(a) * dpr, d = Math.sin(a) * dpr;
      if (l.img) { ctx.setTransform(c, d, -d, c, x * dpr, y * dpr); ctx.drawImage(l.img, 0, 0, s, s * l.img.naturalHeight / (l.img.naturalWidth || 1)); return; }
      const k = +l.head; if (set !== k) { set = k; ctx.font = faces.of[k]; } const z = s / 40; ctx.setTransform(c * z, d * z, -d * z, c * z, x * dpr, y * dpr); ctx.fillText(l.ch, 0, faces.rise[k] * 40);
    };
    const wipe = (ctx, c) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.fillStyle = faces.color; ctx.globalAlpha = 1; set = null; };

    const setType = () => {
      const before = calm.matches || !width ? null : letters.map(l => ({ x: l.x, y: l.y, s: l.s })), goal = onPage(lay());
      const land = () => { letters.forEach((l, i) => Object.assign(l, goal[i])); page.classList.remove("is-setting"); };
      cancelAnimationFrame(run); if (!before) return land();
      const W = page.clientWidth, H = page.clientHeight, dpr = sheet(canvas, W, H); faces = font(g);
      const seen = letters.map((l, i) => i).filter(i => [before[i], goal[i]].some(p => p.x > -40 && p.x < W + 40 && p.y < H + 40)), t0 = performance.now(), SPAN = 420, LAG = 160;
      const draw = now => {
        const t = now - t0; wipe(g, canvas);
        for (const i of seen) {
          const l = letters[i], a = before[i], b = goal[i], k = clamp((t - LAG * clamp(b.y / H, 0, 1)) / SPAN, 0, 1), e = 1 - (1 - k) ** 3;
          l.x = a.x + (b.x - a.x) * e; l.y = a.y + (b.y - a.y) * e; l.s = a.s + (b.s - a.s) * e; put(g, l, l.x, l.y, l.s, dpr);
        }
        if (t < SPAN + LAG) run = requestAnimationFrame(draw); else land();
      };
      letters.forEach((l, i) => { l.x = before[i].x; l.y = before[i].y; l.s = before[i].s; }); page.classList.add("is-setting"); draw(t0);
    };
    const keep = spots => letters.forEach((l, i) => { l.x = spots[i].x - at * step; l.y = spots[i].y; l.s = spots[i].s; });
    const turn = d => { cancelAnimationFrame(run); page.classList.remove("is-setting"); touched = true; show(at + d); const spots = measure(); first = Math.max(0, spots.findIndex(s => s.col === at)); keep(spots); };

    // the printed page holds the same text, set in two narrow columns
    const print = document.createElement("div"), sample = flow.cloneNode(true), head = document.createElement("i"), lang = page.lang;
    print.className = "print"; print.setAttribute("aria-hidden", "true"); sample.className = "print-flow"; sample.lang = lang; sample.removeAttribute("style"); head.append(document.createElement("span"), "12"); head.firstChild.textContent = $("h4", flow).textContent;
    print.append(head, sample); stage.prepend(print);
    const origins = pieces(sample);
    const fit = () => { // as large as the sheet allows
      let v = 3.3; const room = () => sample.scrollHeight <= sample.clientHeight + 1 && sample.scrollWidth <= sample.clientWidth + 1; do { sample.style.setProperty("--set", v + "cqh"); v -= .06; } while (!room() && v > 1.1);
    };

    const pour = () => { // the letters leave the sheet in reading order and settle in the reader
      const over = document.createElement("canvas"), ctx = over.getContext("2d"), M = 60, R = stage.getBoundingClientRect(), W = R.width + 2 * M, H = R.height + 2 * M;
      over.className = "pour"; over.style.cssText = `left:${-M}px;top:${-M}px;width:${W}px;height:${H}px`; const dpr = sheet(over, W, H); faces = font(ctx);
      // measure the sheet while it lies straight, then turn every place with it
      const angle = parseFloat(getComputedStyle(print).rotate) * Math.PI / 180 || 0, base = parseFloat(getComputedStyle(sample).fontSize); print.style.rotate = "none";
      const p = print.getBoundingClientRect(), cx = p.left + p.width / 2, cy = p.top + p.height / 2, cos = Math.cos(angle), sin = Math.sin(angle);
      const from = origins.map(l => { const q = rect(l), dx = q.left - cx, dy = q.top - cy, s = l.img ? q.width : parseFloat(getComputedStyle(l.node.parentNode).fontSize); return { x: cx + dx * cos - dy * sin - R.left + M, y: cy + dx * sin + dy * cos - R.top + M, s }; });
      print.style.rotate = ""; const r = page.getBoundingClientRect(), ox = r.left - R.left + M, oy = r.top - R.top + M, n = letters.length, mid = [ox + r.width / 2, oy + r.height / 2];
      const goal = letters.map(l => ({ x: l.x + ox, y: l.y + oy, s: l.s, off: l.x > width * 1.05 })); // the rest of the text goes on the pages behind
      const q = $(".slate", stage).getBoundingClientRect(), L = q.left - R.left + M, T = q.top - R.top + M, inside = (x, y) => x > L - 4 && x < L + q.width && y > T - 12 && y < T + q.height;
      // a line travels as one: its letters leave almost together, however many lines they come from
      let line = -1, first = 0; const when = goal.map((b, i) => { if (!i || Math.abs(b.y - goal[i - 1].y) > 3 && b.x < goal[i - 1].x || letters[i].img || letters[i - 1].img) { line++; first = i; } return [line, i - first]; }), rows = line + 1;
      const under = letters.map((l, i) => inside(from[i].x, from[i].y) || l.img && inside(from[i].x + from[i].s, from[i].y));
      const SPAN = 950, LAG = 2300, STEP = 5; let t0 = 0; stage.append(over); box.classList.add("is-pouring");
      const draw = now => {
        t0 ||= now; const t = now - t0; wipe(ctx, over);
        for (let i = 0; i < n; i++) {
          const l = letters[i], a = from[i], b = goal[i], k = clamp((t - LAG * when[i][0] / rows - when[i][1] * STEP) / SPAN, 0, 1), e = soft(k), up = Math.sin(Math.PI * e) ** 2, x = a.x + ((b.off ? mid[0] : b.x) - a.x) * e, y = a.y + ((b.off ? mid[1] : b.y) - a.y) * soft(e) - up * 34;
          // what lies under the reader comes out from behind it, and what belongs on a later page goes in behind it
          const alpha = b.off ? l.img ? clamp(1 - k * 3, 0, 1) : +!inside(x, y) : under[i] ? clamp(k * 5 - .4, 0, 1) : 1; if (alpha <= 0) continue; ctx.globalAlpha = alpha * (1 - .45 * up);
          put(ctx, l, x, y, a.s + (b.s - a.s) * e, dpr, angle * (1 - e));
        }
        if (t < SPAN + LAG + 200) return run = requestAnimationFrame(draw);
        over.remove(); box.classList.remove("is-pouring", "is-waiting");
        setTimeout(() => { if (!touched) { size.value = +size.value + (innerWidth < 700 ? 3 : 4); setType(); } }, 900);
      };
      run = requestAnimationFrame(draw);
    };

    box.classList.add("is-paged"); size.value = innerWidth < 700 ? 16 : 18;
    const settle = () => { if (!page.clientWidth) return; cancelAnimationFrame(run); page.classList.remove("is-setting"); if (box.classList.contains("is-pouring")) { $(".pour", stage)?.remove(); box.classList.remove("is-pouring", "is-waiting"); } keep(lay()); fit(); };
    settle(); new ResizeObserver(settle).observe(page); if (document.fonts) document.fonts.ready.then(settle); $$("img", flow).forEach(i => { if (!i.complete) i.addEventListener("load", settle); });
    const go = () => { touched = true; if (box.classList.contains("is-pouring") || box.classList.contains("is-waiting")) settle(), box.classList.remove("is-waiting"); };
    size.addEventListener("input", () => { go(); setType(); });
    turns.forEach(b => b.addEventListener("click", () => { go(); turn(+b.dataset.turn); }));
    find.addEventListener("click", () => { go(); find.setAttribute("aria-pressed", String(page.classList.toggle("is-finding"))); });
    if (!calm.matches && window.IntersectionObserver) { box.classList.add("is-waiting"); new IntersectionObserver((e, eye) => { if (!e[0].isIntersecting) return; eye.disconnect(); if (!touched) setTimeout(() => { if (!touched) pour(); }, 250); }, { threshold: .6 }).observe(page); }
  });

  guard(() => { // the ledger is ruled and filled in line by line, once, when the sheet is in view
    const list = $(".ledger dl"); if (!list || calm.matches) return; list.classList.add("is-blank");
    new IntersectionObserver((e, eye) => { if (!e[0].isIntersecting) return; eye.disconnect(); list.classList.add("is-ruled"); }, { threshold: .35 }).observe(list);
  });

  guard(() => { // a light behind the privacy sheet brings out its watermark: it passes with the scroll, and follows the mouse where there is one
    const sheet = $(".ledger-grid"); if (!sheet || calm.matches) return;
    sheet.insertAdjacentHTML("beforeend", '<span class="light light--glow" aria-hidden="true"><i><i></i></i></span><span class="light light--rings" aria-hidden="true"><i><i><b><i class="rings"></i></b></i></i></span>');
    const [glow, view] = $$(".light > i", sheet), rings = $(".rings", sheet);
    const x = { at: 0, speed: 0 }, y = { at: 50, speed: 0 }, lit = { at: 0, speed: 0 }; let to = [0, 50, 0], run = 0, last = 0, held = false;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000 || .016), on = [x, y, lit].map((s, i) => PaperGL.glide(s, to[i], dt)); last = now;
      glow.style.transform = view.style.transform = `translate(${x.at.toFixed(2)}%, ${y.at.toFixed(2)}%)`; rings.style.transform = `translate(${(-x.at).toFixed(2)}%, ${(-y.at).toFixed(2)}%)`;
      glow.style.opacity = clamp(lit.at, 0, 1).toFixed(3); view.style.opacity = (clamp(lit.at, 0, 1) * .8).toFixed(3); run = on.some(Boolean) ? requestAnimationFrame(step) : 0;
    };
    const aim = (...p) => { to = p; if (!run) { last = performance.now(); run = requestAnimationFrame(step); } };
    const pass = () => { if (held) return; const r = sheet.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); sheet.classList.toggle("is-lit", p > 0 && p < 1); if (p > 0 && p < 1) aim(p * 130 - 8, 96 - p * 62, clamp(Math.sin(Math.PI * p) * 1.5 - .35, 0, 1)); };
    addEventListener("scroll", pass, { passive: true }); pass();
    if (matchMedia("(hover: hover)").matches) {
      sheet.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = sheet.getBoundingClientRect(); held = true; aim((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, 1); });
      sheet.addEventListener("pointerleave", () => { held = false; pass(); });
    }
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
    box.addEventListener("pointerdown", e => { if (e.target === dusk) return; cancelAnimationFrame(run); run = 0; held = touched = true; box.setPointerCapture(e.pointerId); at(e); });
    box.addEventListener("pointermove", e => { if (held) at(e); });
    for (const n of ["pointerup", "pointercancel"]) box.addEventListener(n, () => { held = false; });
    // until someone takes the edge, the day breaks with the scroll; it is always light by the time the page moves on
    const pace = { at: 0, speed: 0 }; let run = 0, before = 0, goal = 0;
    const follow = now => { const on = PaperGL.glide(pace, goal, Math.min(.05, (now - before) / 1000 || .016)); before = now; set(pace.at * 100); run = on && !held ? requestAnimationFrame(follow) : 0; };
    const lead = (to, from) => { goal = to; if (run) return; if (from !== undefined) pace.at = from; if (Math.abs(pace.at - goal) > 1e-4) { before = performance.now(); run = requestAnimationFrame(follow); } };
    const fall = () => {
      const stage = box.parentNode.getBoundingClientRect(), hold = stage.height - box.offsetHeight, gone = -stage.top;
      if (calm.matches) { if (!touched) set(50); return; }
      const p = hold > 20 ? gone / hold : (innerHeight - stage.top) / (innerHeight + stage.height) * 2.95 - .85;
      if (!touched) lead(clamp((p - .04) / .8, 0, 1)); else if (p > .86 && !held) lead(Math.max(+dusk.value / 100, clamp((p - .86) / .14, 0, 1)), +dusk.value / 100);
    };
    addEventListener("scroll", fall, { passive: true }); addEventListener("resize", fall); fall();
  });

  guard(() => { // one answer at a time
    const items = $$(".faq-item");
    items.forEach(i => i.addEventListener("toggle", () => { if (i.open) items.forEach(o => { if (o !== i) o.open = false; }); }));
  });
})();
