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
})();
