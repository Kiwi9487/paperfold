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

  guard(() => { // the reflowing page
    const box = $("[data-reader]"); if (!box) return; const size = $("#type-size"), find = $("#find"), page = $(".slate-page", box);
    size.addEventListener("input", () => page.style.setProperty("--type", size.value + "px"));
    find.addEventListener("click", () => find.setAttribute("aria-pressed", String(page.classList.toggle("is-finding"))));
  });

  guard(() => { // day and night
    const box = $("[data-daynight]"), dusk = $("#dusk"); if (!box) return; let held = false, touched = false;
    // the leaning line has to go a little past both edges
    const set = v => { v = clamp(v, 0, 100); dusk.value = v; box.style.setProperty("--x", (v * 1.14 - 7).toFixed(2) + "%"); };
    const at = e => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width * 100 + 7) / 1.14); };
    dusk.addEventListener("input", () => { touched = true; set(+dusk.value); });
    box.addEventListener("pointerdown", e => { if (e.target === dusk) return; held = touched = true; box.setPointerCapture(e.pointerId); at(e); });
    box.addEventListener("pointermove", e => { if (held) at(e); });
    for (const n of ["pointerup", "pointercancel"]) box.addEventListener(n, () => { held = false; });
    // until someone takes the edge, the day breaks with the scroll: from the green table to the light one below
    const fall = () => { if (touched) return; const r = box.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); set(calm.matches ? 50 : clamp((p - .3) / .42, 0, 1) * 100); };
    addEventListener("scroll", fall, { passive: true }); addEventListener("resize", fall); fall();
  });

  guard(() => { // one answer at a time
    const items = $$(".faq-item");
    items.forEach(i => i.addEventListener("toggle", () => { if (i.open) items.forEach(o => { if (o !== i) o.open = false; }); }));
  });
})();
