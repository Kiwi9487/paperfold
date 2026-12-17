(() => {
  "use strict";

  const root = document.documentElement;
  const motionAllowed = root.classList.contains("has-motion");
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let failed = false;

  const guard = (fn) => {
    try {
      fn();
    } catch (error) {
      failed = true;
      root.classList.remove("has-motion");
      console.error(error);
    }
  };

  // The mobile menu should close after a jump, an outside tap or Escape.
  guard(() => {
    const menu = document.querySelector(".mobile-menu");
    if (!menu) return;
    const summary = menu.querySelector("summary");
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.open = false;
      });
    });
    document.addEventListener("pointerdown", (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        summary?.focus();
      }
    });
  });

  // Header elevation and the quiet active-section marker.
  guard(() => {
    const header = document.querySelector(".site-header");
    const links = Array.from(
      document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-links a[href^="#"]')
    );
    const ids = Array.from(new Set(links.map((link) => link.getAttribute("href").slice(1))));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let queued = false;

    const update = () => {
      queued = false;
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
      if (!sections.length) return;

      const marker = window.innerHeight * 0.34;
      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      }
      for (const link of links) {
        if (current && link.getAttribute("href") === `#${current}`) {
          link.setAttribute("aria-current", "location");
        } else if (link.getAttribute("aria-current") === "location") {
          link.removeAttribute("aria-current");
        }
      }
    };

    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
  });

  // Download page: copy a checksum, and acknowledge a started download
  // without leaving the page (the file opens in the browser's download bar).
  guard(() => {
    const tick = '<svg class="glyph glyph--small" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.4L10 17.4L19 7.4" fill="none" stroke="currentColor" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    document.querySelectorAll(".download-copy[data-copy]").forEach((button) => {
      const label = button.textContent;
      let timer = 0;
      const done = () => {
        button.textContent = button.dataset.done || label;
        button.classList.add("is-done");
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.textContent = label;
          button.classList.remove("is-done");
        }, 2200);
      };
      button.addEventListener("click", () => {
        const value = button.dataset.copy;
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(value).then(done, () => {});
          return;
        }
        const area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          if (document.execCommand("copy")) done();
        } finally {
          area.remove();
        }
      });
    });

    document.querySelectorAll(".download-card .btn[data-started]").forEach((button) => {
      const textNode = Array.from(button.childNodes).find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
      );
      const icon = button.querySelector(".btn-icon");
      if (!textNode || !icon) return;
      const label = document.createElement("span");
      label.className = "btn-label";
      label.textContent = textNode.textContent.trim();
      button.replaceChild(label, textNode);
      const original = label.textContent;
      const originalIcon = icon.innerHTML;
      const live = document.createElement("span");
      live.className = "visually-hidden";
      live.setAttribute("role", "status");
      button.after(live);
      let timer = 0;
      const swap = (text, html) => {
        label.classList.add("is-swapping");
        setTimeout(() => {
          label.textContent = text;
          icon.innerHTML = html;
          label.classList.remove("is-swapping");
        }, 180);
      };
      button.addEventListener("click", () => {
        clearTimeout(timer);
        if (!button.classList.contains("is-started")) {
          button.classList.add("is-started");
          swap(button.dataset.started, tick);
          live.textContent = button.dataset.started;
        }
        timer = setTimeout(() => {
          button.classList.remove("is-started");
          swap(original, originalIcon);
          live.textContent = "";
        }, 5200);
      });
    });
  });

  if (motionAllowed && !reduceQuery.matches) {
    guard(() => {
      if (!("IntersectionObserver" in window)) {
        root.classList.remove("has-motion");
        return;
      }

      // Scroll-triggered entrances. The default document is fully visible if
      // JavaScript is unavailable; only the opted-in motion state hides them
      // until they intersect.
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

      // Draw the icon family once, in tiles, when its panel comes into view.
      const panel = document.querySelector(".icon-panel");
      if (panel) {
        panel.querySelectorAll(".icon-tile").forEach((tile, tileIndex) => {
          tile.style.setProperty("--icon-delay", `${tileIndex * 55}ms`);
          tile.querySelectorAll("path").forEach((path, pathIndex) => {
            path.style.setProperty("--path-delay", `${pathIndex * 40}ms`);
          });
        });
        const iconObserver = new IntersectionObserver(
          (entries, observer) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            panel.classList.add("is-drawn");
            observer.disconnect();
          },
          { threshold: 0.35 }
        );
        iconObserver.observe(panel);
      }

      // Depth for the hero product composition. It is deliberately small:
      // the phones tilt a couple of degrees at most and return to rest on leave.
      if (finePointer.matches && window.matchMedia("(min-width: 961px)").matches) {
        const hero = document.querySelector(".hero-visual");
        if (hero) {
          let targetX = 0;
          let targetY = 0;
          let frame = 0;
          const write = () => {
            frame = 0;
            hero.style.setProperty("--mx", targetX.toFixed(3));
            hero.style.setProperty("--my", targetY.toFixed(3));
          };
          hero.addEventListener(
            "pointermove",
            (event) => {
              const rect = hero.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
              targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
              if (!frame) frame = requestAnimationFrame(write);
            },
            { passive: true }
          );
          const rest = () => {
            targetX = 0;
            targetY = 0;
            if (!frame) frame = requestAnimationFrame(write);
          };
          hero.addEventListener("pointerleave", rest);
          hero.addEventListener("pointercancel", rest);
          window.addEventListener("blur", rest);
        }

        // The final call-to-action has a soft spotlight that follows the pointer.
        const cta = document.querySelector(".cta");
        if (cta) {
          let targetX = 0;
          let targetY = 0;
          let frame = 0;
          const write = () => {
            frame = 0;
            cta.style.setProperty("--gx", targetX.toFixed(3));
            cta.style.setProperty("--gy", targetY.toFixed(3));
          };
          cta.addEventListener(
            "pointermove",
            (event) => {
              const rect = cta.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
              targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
              if (!frame) frame = requestAnimationFrame(write);
            },
            { passive: true }
          );
          const rest = () => {
            targetX = 0;
            targetY = 0;
            if (!frame) frame = requestAnimationFrame(write);
          };
          cta.addEventListener("pointerleave", rest);
          cta.addEventListener("pointercancel", rest);
          window.addEventListener("blur", rest);
        }
      }

      // Craft section: day turns to night as it scrolls in (see --night in
      // site.css). Only progress is written; CSS does the drawing.
      guard(() => {
        const craft = document.querySelector(".craft");
        if (!craft || !craft.querySelector(".craft-shot--day")) return;
        const phoneEl = craft.querySelector(".craft-phone");
        let queued = false;
        const update = () => {
          queued = false;
          const rect = craft.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          if (rect.bottom < -200 || rect.top > vh + 200) return;
          // Follow the phone itself: on narrow screens it sits well below
          // the heading, and dusk should happen where the reader is looking.
          const phone = phoneEl.getBoundingClientRect();
          const night = Math.max(0, Math.min(1, (vh * 0.86 - phone.top) / (vh * 0.5)));
          craft.style.setProperty("--night", night.toFixed(3));
        };
        const queue = () => {
          if (queued) return;
          queued = true;
          requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
      });

      // PC section: run the pairing / transfer choreography only while the
      // composition is on screen, and give the two paper sheets a small
      // pointer + scroll depth. The settled state is the CSS default, so
      // reduced-motion and no-JS readers always get the readable composition.
      guard(() => {
        const stage = document.querySelector(".pc-stage");
        if (!stage || !("IntersectionObserver" in window)) return;
        const section = document.getElementById("pc");
        const liveObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
                stage.classList.add("is-live");
              } else if (entry.intersectionRatio <= 0.04) {
                stage.classList.remove("is-live");
              }
            });
          },
          { threshold: [0, 0.04, 0.28, 0.5] }
        );
        liveObserver.observe(stage);

        if (finePointer.matches && window.matchMedia("(min-width: 700px)").matches) {
          let targetX = 0;
          let targetY = 0;
          let frame = 0;
          const write = () => {
            frame = 0;
            stage.style.setProperty("--mx", targetX.toFixed(3));
            stage.style.setProperty("--my", targetY.toFixed(3));
          };
          stage.addEventListener(
            "pointermove",
            (event) => {
              const rect = stage.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
              targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
              if (!frame) frame = requestAnimationFrame(write);
            },
            { passive: true }
          );
          const rest = () => {
            targetX = 0;
            targetY = 0;
            if (!frame) frame = requestAnimationFrame(write);
          };
          stage.addEventListener("pointerleave", rest);
          stage.addEventListener("pointercancel", rest);
          window.addEventListener("blur", rest);
        }

        if (section) {
          let queued = false;
          const update = () => {
            queued = false;
            const rect = section.getBoundingClientRect();
            if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
            const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight));
            stage.style.setProperty("--sy", progress.toFixed(3));
          };
          const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(update);
          };
          update();
          window.addEventListener("scroll", queue, { passive: true });
          window.addEventListener("resize", queue);
        }
      });
    });
  }

  // If setup failed in a way the guard above did not catch, never leave
  // scroll-reveal content hidden.
  window.addEventListener("pageshow", () => {
    if (failed) root.classList.remove("has-motion");
  });
})();
