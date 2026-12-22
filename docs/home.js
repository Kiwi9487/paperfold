// Small behaviours of the home page below the desk scene.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const guard = f => { try { f(); } catch (e) { console.error(e); } };

  guard(() => { // header steps aside on the way down
    const bar = $(".bar"), menu = $(".menu"), desk = $("[data-desk]"); let y0 = scrollY;
    const on = () => {
      const y = scrollY, d = y - y0; if (Math.abs(d) < 6 && y > 10) return;
      bar.classList.toggle("is-away", d > 0 && y > innerHeight * .5 && !menu.open);
      bar.classList.toggle("is-solid", y > desk.offsetTop + desk.offsetHeight - innerHeight || menu.open); y0 = y;
    };
    addEventListener("scroll", on, { passive: true });
    menu.addEventListener("toggle", () => bar.classList.toggle("is-solid", menu.open || scrollY > desk.offsetHeight));
    $$(".menu a").forEach(a => a.addEventListener("click", () => { menu.open = false; }));
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
    document.addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    // "Features" lands on the first tool, which is one screen into the pinned desk
    $$('a[href="#tools"]').forEach(a => a.addEventListener("click", e => { if (!document.documentElement.classList.contains("gl")) return; e.preventDefault(); scrollTo({ top: desk.offsetTop + innerHeight * 2 }); }));
  });

  guard(() => { // the reflowing page
    const box = $("[data-reader]"), size = $("#type-size"), find = $("#find"), page = $(".slate-page", box);
    size.addEventListener("input", () => page.style.setProperty("--type", size.value + "px"));
    find.addEventListener("click", () => find.setAttribute("aria-pressed", String(page.classList.toggle("is-finding"))));
  });

  guard(() => { // day and night
    const box = $("[data-daynight]"), dusk = $("#dusk"); let held = false, touched = false;
    const set = v => { v = clamp(v, 0, 100); dusk.value = v; box.style.setProperty("--x", v.toFixed(2) + "%"); };
    const at = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    dusk.addEventListener("input", () => { touched = true; set(+dusk.value); });
    box.addEventListener("pointerdown", e => { if (e.target === dusk) return; held = touched = true; box.setPointerCapture(e.pointerId); at(e); });
    box.addEventListener("pointermove", e => { if (held) at(e); });
    for (const n of ["pointerup", "pointercancel"]) box.addEventListener(n, () => { held = false; });
    // until someone takes the edge, dusk falls with the scroll
    const fall = () => { if (touched) return; const r = box.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); set(calm.matches ? 50 : 100 - clamp((p - .22) / .56, 0, 1) * 100); };
    addEventListener("scroll", fall, { passive: true }); addEventListener("resize", fall); fall();
  });

  guard(() => { // phone and PC
    const box = $(".pc-visual"), stage = $(".pc-stage");
    const fit = () => box.style.setProperty("--fit", (box.clientWidth / stage.offsetWidth).toFixed(4));
    new ResizeObserver(fit).observe(box); fit();
    new IntersectionObserver(es => es.forEach(e => stage.classList.toggle("is-live", e.intersectionRatio > (stage.classList.contains("is-live") ? .04 : .28))), { threshold: [0, .04, .28, .5] }).observe(stage);
    if (!fine.matches) return;
    const put = (x, y) => { stage.style.setProperty("--mx", x.toFixed(3)); stage.style.setProperty("--my", y.toFixed(3)); };
    box.addEventListener("pointermove", e => { const r = box.getBoundingClientRect(); put(clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)); });
    box.addEventListener("pointerleave", () => put(0, 0));
  });

  guard(() => { // one answer at a time
    const items = $$(".faq-item");
    items.forEach(i => i.addEventListener("toggle", () => { if (i.open) items.forEach(o => { if (o !== i) o.open = false; }); }));
  });
})();
