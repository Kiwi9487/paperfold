// Download pages: the checksum copy button and the "started" note.
(() => {
  "use strict";
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.4L10 17.4L19 7.4"/></svg>';

  document.querySelectorAll(".copy").forEach(button => {
    const label = button.textContent; let timer = 0;
    button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(button.dataset.copy); } catch (e) { getSelection().selectAllChildren(button.previousElementSibling); return; }
      button.textContent = button.dataset.done; clearTimeout(timer); timer = setTimeout(() => { button.textContent = label; }, 2200);
    });
  });

  document.querySelectorAll(".pack-get").forEach(button => {
    const text = button.querySelector("span"), label = text.textContent, pack = button.closest(".pack"); let timer = 0;
    text.setAttribute("role", "status");
    button.addEventListener("click", () => {
      pack.querySelector(".seal")?.remove(); clearTimeout(timer);
      dispatchEvent(new CustomEvent("paperfold:download", { detail: pack.id })); // the scene sends a dart off
      pack.insertAdjacentHTML("beforeend", `<span class="seal" aria-hidden="true">${TICK}</span>`);
      text.textContent = button.dataset.started; button.classList.add("is-started");
      timer = setTimeout(() => { text.textContent = label; button.classList.remove("is-started"); }, 5200);
    });
  });

  // The leaflet opens. In a row it unfolds like an accordion from its left edge; otherwise panel by panel from the top.
  const leaflet = document.querySelector("[data-leaflet]"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  if (leaflet && !calm.matches && window.IntersectionObserver) {
    const panels = [...leaflet.children], row = () => panels[3].offsetTop === panels[0].offsetTop, DEG = Math.PI / 180;
    const fold = t => { // 0 folded, 1 flat
      const a = (1 - t) * 74 * DEG, w = panels[0].offsetWidth;
      panels.forEach((p, i) => {
        const back = i % 2, x = i * w * (Math.cos(a) - 1), z = back ? -w * Math.sin(a) : 0;
        p.style.transform = t < 1 ? `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${((back ? -1 : 1) * a).toFixed(4)}rad)` : ""; p.style.setProperty("--dim", ((1 - t) * (back ? .1 : .34)).toFixed(3));
      });
    };
    const open = () => {
      const t0 = performance.now(), step = now => { const t = Math.min(1, Math.max(0, (now - t0 - 120) / 1350)); fold(1 - (1 - t) ** 3.4); if (t < 1) requestAnimationFrame(step); };
      leaflet.classList.replace("is-folded", "is-open"); requestAnimationFrame(step);
    };
    if (row()) {
      leaflet.classList.add("is-folded"); fold(0);
      new IntersectionObserver((e, eye) => { if (e[0].isIntersecting) { eye.disconnect(); if (row()) open(); else { fold(1); leaflet.classList.replace("is-folded", "is-open"); } } }, { rootMargin: "0px 0px -28% 0px" }).observe(leaflet);
      addEventListener("resize", () => { if (!row()) fold(1); });
    } else {
      leaflet.classList.add("hangs");
      const eye = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); e.target.classList.replace("is-folded", "is-open"); }), { rootMargin: "0px 0px -14% 0px" });
      panels.forEach(p => { p.classList.add("is-folded"); eye.observe(p); });
    }
  }
})();
