// Download pages: the delivery scene, the checksum copy button and the "started" note.
(() => {
  "use strict";
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.4L10 17.4L19 7.4"/></svg>';
  const art = document.querySelector(".pick-art");
  new ResizeObserver(() => art.style.setProperty("--s", Math.min(art.clientWidth / 590, art.clientHeight / 500, 1.55).toFixed(3))).observe(art);
  new IntersectionObserver(e => art.classList.toggle("is-live", e[0].isIntersecting)).observe(art);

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
      pack.insertAdjacentHTML("beforeend", `<span class="seal" aria-hidden="true">${TICK}</span>`);
      text.textContent = button.dataset.started; button.classList.add("is-started");
      timer = setTimeout(() => { text.textContent = label; button.classList.remove("is-started"); }, 5200);
    });
  });
})();
