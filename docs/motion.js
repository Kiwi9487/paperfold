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

  // Download hero scene is drawn at 520 x 440 and scaled to its column.
  guard(() => {
    const art = document.querySelector(".download-hero-art");
    if (!art || !art.querySelector(".dl-stage") || !("ResizeObserver" in window)) return;
    const fit = () => {
      const width = art.clientWidth;
      if (width) art.style.setProperty("--s", Math.min(1.08, width / 520).toFixed(3));
    };
    new ResizeObserver(fit).observe(art);
    fit();
  });

  // FAQ: one answer open at a time; answers fade and unfold instead of
  // jumping. Works without motion too (the animation just has no length).
  guard(() => {
    const lists = document.querySelectorAll(".faq-list");
    if (!lists.length || !("animate" in Element.prototype)) return;
    const still = () => reduceQuery.matches;
    const running = new WeakMap();
    const stop = (item) => {
      const list = running.get(item);
      if (list) list.forEach((animation) => animation.cancel());
      running.delete(item);
    };
    const close = (item) => {
      if (!item.open) return;
      stop(item);
      const answer = item.querySelector(".faq-answer");
      if (!answer || still()) {
        item.open = false;
        return;
      }
      item.classList.add("is-closing");
      const height = answer.getBoundingClientRect().height;
      const fold = answer.animate(
        [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
        { duration: 300, easing: "cubic-bezier(.4, 0, .2, 1)" }
      );
      running.set(item, [fold]);
      fold.onfinish = () => {
        item.open = false;
        item.classList.remove("is-closing");
        running.delete(item);
      };
      fold.oncancel = () => item.classList.remove("is-closing");
    };
    const open = (item) => {
      stop(item);
      item.classList.remove("is-closing");
      item.open = true;
      const answer = item.querySelector(".faq-answer");
      if (!answer || still()) return;
      const height = answer.getBoundingClientRect().height;
      const unfold = answer.animate(
        [{ height: "0px" }, { height: `${height}px` }],
        { duration: 420, easing: "cubic-bezier(.16, 1, .3, 1)" }
      );
      const text = Array.from(answer.children).map((child, index) =>
        child.animate(
          [
            { opacity: 0, transform: "translateY(-8px)", filter: "blur(2px)" },
            { opacity: 1, transform: "none", filter: "blur(0)" },
          ],
          { duration: 460, delay: 70 + index * 50, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" }
        )
      );
      running.set(item, [unfold, ...text]);
    };
    lists.forEach((list) => {
      const items = Array.from(list.querySelectorAll("details.faq-item"));
      items.forEach((item) => {
        const summary = item.querySelector("summary");
        if (!summary) return;
        summary.addEventListener("click", (event) => {
          event.preventDefault();
          const closing = item.classList.contains("is-closing");
          if (item.open && !closing) {
            close(item);
            return;
          }
          items.forEach((other) => {
            if (other !== item) close(other);
          });
          open(item);
        });
      });
      // Only one open even if the page (or find-in-page) opened several.
      let seen = false;
      items.forEach((item) => {
        if (item.open && seen) item.open = false;
        if (item.open) seen = true;
        item.addEventListener("toggle", () => {
          if (!item.open || running.has(item)) return;
          items.forEach((other) => {
            if (other !== item && other.open) other.open = false;
          });
        });
      });
    });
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
        const card = button.closest(".download-card");
        if (card) {
          let seal = card.querySelector(".download-seal");
          if (!seal) {
            seal = document.createElement("span");
            seal.className = "download-seal";
            seal.setAttribute("aria-hidden", "true");
            seal.innerHTML = tick.replace("glyph--small", "");
            card.appendChild(seal);
          }
          card.classList.remove("is-unsealing", "is-sealed");
          void seal.offsetWidth;
          card.classList.add("is-sealed");
        }
        if (!button.classList.contains("is-started")) {
          button.classList.add("is-started");
          swap(button.dataset.started, tick);
          live.textContent = button.dataset.started;
        }
        timer = setTimeout(() => {
          if (card) {
            card.classList.add("is-unsealing");
            setTimeout(() => card.classList.remove("is-sealed", "is-unsealing"), 520);
          }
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

      // Download hero: run the delivery loop only while it is on screen,
      // with a little pointer depth for the phone and the PC window.
      guard(() => {
        const art = document.querySelector(".download-hero-art");
        if (!art || !art.querySelector(".dl-stage")) return;
        const live = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
                if (!art.classList.contains("is-live")) {
                  // Let the reveal finish before the first slip leaves.
                  setTimeout(() => art.classList.add("is-live"), art.dataset.started ? 0 : 900);
                  art.dataset.started = "1";
                }
              } else if (entry.intersectionRatio === 0) {
                art.classList.remove("is-live");
              }
            });
          },
          { threshold: [0, 0.25, 0.5] }
        );
        live.observe(art);
        if (finePointer.matches && window.matchMedia("(min-width: 961px)").matches) {
          const stage = art.querySelector(".dl-stage");
          let frame = 0;
          let x = 0;
          let y = 0;
          const write = () => {
            frame = 0;
            stage.style.setProperty("--mx", x.toFixed(3));
            stage.style.setProperty("--my", y.toFixed(3));
          };
          const hero = art.closest(".download-hero") || art;
          hero.addEventListener(
            "pointermove",
            (event) => {
              const rect = art.getBoundingClientRect();
              if (!rect.width) return;
              x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
              y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
              if (!frame) frame = requestAnimationFrame(write);
            },
            { passive: true }
          );
          hero.addEventListener("pointerleave", () => {
            x = 0;
            y = 0;
            if (!frame) frame = requestAnimationFrame(write);
          });
        }
      });

      // Download cards tilt toward the pointer like a ticket held up to
      // the light; setup steps fill their thread as the reader goes down.
      guard(() => {
        if (finePointer.matches) {
          document.querySelectorAll(".download-card").forEach((card) => {
            let frame = 0;
            let event = null;
            const write = () => {
              frame = 0;
              if (!event) return;
              const rect = card.getBoundingClientRect();
              const x = (event.clientX - rect.left) / rect.width;
              const y = (event.clientY - rect.top) / rect.height;
              card.style.setProperty("--ry", `${((x - 0.5) * 5).toFixed(2)}deg`);
              card.style.setProperty("--rx", `${((0.5 - y) * 4).toFixed(2)}deg`);
              card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
              card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
            };
            card.addEventListener("pointerenter", () => card.classList.add("is-tilting"));
            card.addEventListener(
              "pointermove",
              (moveEvent) => {
                event = moveEvent;
                if (!frame) frame = requestAnimationFrame(write);
              },
              { passive: true }
            );
            card.addEventListener("pointerleave", () => {
              card.classList.remove("is-tilting");
              card.style.removeProperty("--rx");
              card.style.removeProperty("--ry");
            });
          });
        }

        const steps = document.querySelector(".download-steps");
        if (!steps) return;
        const items = Array.from(steps.querySelectorAll(".download-step"));
        let queued = false;
        const update = () => {
          queued = false;
          const rect = steps.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          if (rect.bottom < -200 || rect.top > vh + 200) return;
          const line = vh * 0.62;
          items.forEach((item, index) => {
            const icon = item.querySelector(".download-step-icon");
            const iconRect = (icon || item).getBoundingClientRect();
            item.classList.toggle("is-reached", iconRect.top + iconRect.height * 0.5 < line);
            const next = items[index + 1]?.querySelector(".download-step-icon");
            if (!next) return;
            // The segment runs from below this icon to above the next one.
            const start = iconRect.bottom + 10;
            const end = next.getBoundingClientRect().top - 10;
            const fill = Math.max(0, Math.min(1, (line - start) / Math.max(1, end - start)));
            item.style.setProperty("--fill", fill.toFixed(3));
            item.style.setProperty("--bead", fill > 0.01 && fill < 0.99 ? "1" : "0");
          });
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








  // ==== BINDERY: EPUB <-> PDF stage ====
  // The Bindery: an interactive EPUB <-> PDF stage. The tabs, the lock
  // animation, the reflow reader and its type/search controls all work without
  // the scroll-reveal motion; reduced-motion readers simply skip the timing.
  guard(() => {
    const section = document.querySelector("[data-bindery]");
    if (!section) return;
    const still = reduceQuery.matches;
    const animated = motionAllowed && !still;
    const tabs = Array.from(section.querySelectorAll("[data-bind-tab]"));
    const details = Array.from(section.querySelectorAll("[data-bind-detail]"));
    const scenes = Array.from(section.querySelectorAll("[data-bind-scene]"));
    const table = section.querySelector("[data-bind-table]");
    const announce = section.querySelector("[data-bind-announce]");
    let mode = section.dataset.bindMode === "reflow" ? "reflow" : "bind";
    let bindFrame = 0;
    let bindTimer = 0;

    const bindScene = () => section.querySelector('[data-bind-scene="bind"]');

    // Arm and replay the binding: the cover closes (pre-state from CSS), then
    // the cover opens, the sheet slides out and the marks appear in sequence.
    const playBind = () => {
      const scene = bindScene();
      if (!scene) return;
      cancelAnimationFrame(bindFrame);
      clearTimeout(bindTimer);
      section.classList.add("is-live");
      if (!animated) {
        scene.classList.add("is-binding");
        return;
      }
      // If the scene has already settled, snap it back to the closed pre-state
      // with transitions disabled, then replay from there. Removing and adding
      // "is-binding" only a frame apart otherwise leaves the cover/sheet almost
      // in place, so the replay visibly does nothing.
      if (scene.classList.contains("is-binding")) {
        section.classList.add("is-resetting");
        scene.classList.remove("is-binding");
        void scene.offsetWidth;
        bindFrame = requestAnimationFrame(() => {
          section.classList.remove("is-resetting");
          bindFrame = requestAnimationFrame(() => {
            scene.classList.add("is-binding");
            bindTimer = window.setTimeout(() => {
              bindTimer = 0;
            }, 2600);
          });
        });
        return;
      }
      scene.classList.remove("is-binding");
      void scene.offsetWidth;
      bindFrame = requestAnimationFrame(() => {
        bindFrame = requestAnimationFrame(() => {
          scene.classList.add("is-binding");
          bindTimer = window.setTimeout(() => {
            // Keep the settled state; the next replay removes it first.
            bindTimer = 0;
          }, 2600);
        });
      });
    };

    const syncTabs = () => {
      tabs.forEach((tab) => {
        const active = tab.dataset.bindTab === mode;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.tabIndex = active ? 0 : -1;
      });
      details.forEach((panel) => {
        const active = panel.dataset.bindDetail === mode;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
      scenes.forEach((scene) => {
        const active = scene.dataset.bindScene === mode;
        scene.hidden = !active;
        scene.classList.toggle("is-active", active);
      });
      if (announce) {
        const tab = tabs.find((item) => item.dataset.bindTab === mode);
        announce.textContent = tab ? tab.querySelector(".bind-tab-title")?.textContent || "" : "";
      }
    };

    const activate = (next, { force = false } = {}) => {
      if (next !== "bind" && next !== "reflow") return;
      if (next === mode && !force) {
        if (next === "bind") playBind();
        return;
      }
      mode = next;
      section.dataset.bindMode = mode;
      syncTabs();
      if (mode === "bind") {
        requestAnimationFrame(playBind);
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab.dataset.bindTab));
      tab.addEventListener("keydown", (event) => {
        let targetIndex = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") targetIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") targetIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") targetIndex = 0;
        else if (event.key === "End") targetIndex = tabs.length - 1;
        if (targetIndex === null) return;
        event.preventDefault();
        const next = tabs[targetIndex];
        activate(next.dataset.bindTab);
        next.focus();
      });
    });

    const replay = section.querySelector("[data-bind-replay]");
    if (replay) replay.addEventListener("click", () => activate("bind", { force: true }));

    // Clicking the bound book itself also re-opens it; a quiet extra for pointer users.
    const bookEl = section.querySelector(".bind-book");
    if (bookEl) {
      bookEl.addEventListener("click", () => {
        if (section.dataset.bindMode === "bind") activate("bind", { force: true });
      });
    }

    syncTabs();

    // Reader: type size, reflow / keep-pages and search.
    guard(() => {
      const reader = section.querySelector("[data-reader]");
      if (!reader) return;
      const fontButtons = Array.from(reader.querySelectorAll("[data-reader-font]"));
      const sizeLabel = reader.querySelector("[data-reader-size-label]");
      const layoutButtons = Array.from(reader.querySelectorAll("[data-reader-layout]"));
      const panels = Array.from(reader.querySelectorAll("[data-reader-panel]"));
      const searchButton = reader.querySelector("[data-reader-search]");
      const status = reader.querySelector("[data-reader-status]");
      const hits = Array.from(reader.querySelectorAll(".reader-hit"));
      const sizeLabels = (reader.dataset.sizeLabels || "S,M,L").split(",").map((item) => item.trim());
      const sizePrefix = reader.dataset.sizePrefix || "Type size";
      const statusSep = reader.dataset.statusSep || ": ";
      const matchUnit = reader.dataset.matchUnit || "matches";
      hits.forEach((hit, index) => hit.style.setProperty("--hit-i", String(index)));
      const maxSize = Math.max(0, sizeLabels.length - 1);
      let sizeIndex = Math.min(1, maxSize);
      let layout = "reflow";
      let searching = false;
      let statusTimer = 0;

      const setStatus = (text, clearAfter = 0) => {
        if (!status) return;
        clearTimeout(statusTimer);
        status.textContent = text;
        if (clearAfter > 0) {
          statusTimer = window.setTimeout(() => {
            if (status.textContent === text) status.textContent = "";
          }, clearAfter);
        }
      };
      const sizeText = () => `${sizePrefix}${statusSep}${sizeLabels[sizeIndex] ?? ""}`;
      const syncFontButtons = () => {
        fontButtons.forEach((button) => {
          const delta = parseInt(button.dataset.readerFont || "0", 10);
          const atEdge = (delta < 0 && sizeIndex <= 0) || (delta > 0 && sizeIndex >= maxSize);
          button.disabled = layout !== "reflow" || atEdge;
        });
        if (sizeLabel) sizeLabel.textContent = sizeLabels[sizeIndex] ?? "";
      };
      const setSearch = (on, { announceCount = true } = {}) => {
        searching = Boolean(on) && layout === "reflow";
        reader.classList.toggle("is-searching", searching);
        searchButton.setAttribute("aria-pressed", searching ? "true" : "false");
        if (searching) {
          if (announceCount) setStatus(`${hits.length} ${matchUnit}`);
        } else if (layout === "reflow") {
          setStatus("");
        }
      };
      const applyLayout = (next) => {
        layout = next === "fixed" ? "fixed" : "reflow";
        reader.dataset.layout = layout;
        layoutButtons.forEach((button) => {
          const active = button.dataset.readerLayout === layout;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", active ? "true" : "false");
        });
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.readerPanel !== layout;
        });
        setSearch(false);
        setStatus("");
        if (searchButton) searchButton.disabled = layout !== "reflow";
        if (layout === "fixed") reader.classList.remove("is-searching");
        syncFontButtons();
      };
      const applySize = (next, { announce = true } = {}) => {
        sizeIndex = Math.max(0, Math.min(maxSize, next));
        reader.dataset.size = String(sizeIndex);
        syncFontButtons();
        if (announce) setStatus(sizeText(), 2400);
      };

      fontButtons.forEach((button) => {
        button.addEventListener("click", () => {
          if (layout !== "reflow") return;
          const delta = parseInt(button.dataset.readerFont || "0", 10);
          setSearch(false);
          applySize(sizeIndex + delta);
        });
      });
      layoutButtons.forEach((button) => {
        button.addEventListener("click", () => {
          if (button.dataset.readerLayout === layout) return;
          applyLayout(button.dataset.readerLayout || "reflow");
        });
      });
      if (searchButton) {
        searchButton.addEventListener("click", () => {
          if (layout !== "reflow") return;
          if (searching) {
            setSearch(false);
          } else {
            setSearch(true);
          }
        });
      }
      applyLayout("reflow");
      applySize(1, { announce: false });
    });

    // Pointer depth for the bind table on fine pointers, subtle only.
    if (animated && finePointer.matches && window.matchMedia("(min-width: 1000px)").matches && table) {
      let frame = 0;
      let tx = 0;
      let ty = 0;
      const write = () => {
        frame = 0;
        table.style.setProperty("--mx", tx.toFixed(3));
        table.style.setProperty("--my", ty.toFixed(3));
      };
      table.addEventListener(
        "pointermove",
        (event) => {
          const rect = table.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
          ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
          if (!frame) frame = requestAnimationFrame(write);
        },
        { passive: true }
      );
      const rest = () => {
        tx = 0;
        ty = 0;
        if (!frame) frame = requestAnimationFrame(write);
      };
      table.addEventListener("pointerleave", rest);
      table.addEventListener("pointercancel", rest);
      window.addEventListener("blur", rest);
    }

    // Reveal the heading stitch when the heading arrives, and run the binding
    // once when the workbench first enters the viewport.
    const head = section.querySelector(".bindery-head");
    let played = false;
    const startTable = () => {
      section.classList.add("is-live");
      if (played) return;
      played = true;
      if (mode === "bind") playBind();
    };
    if ("IntersectionObserver" in window) {
      if (head) {
        const headObserver = new IntersectionObserver(
          (entries, observer) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            section.classList.add("is-live");
            observer.disconnect();
          },
          { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
        );
        headObserver.observe(head);
      }
      const tableObserver = new IntersectionObserver(
        (entries, observer) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          startTable();
          observer.disconnect();
        },
        { threshold: 0.28, rootMargin: "0px 0px -8% 0px" }
      );
      tableObserver.observe(table || section);
    } else {
      startTable();
    }
  });

  // ==== /BINDERY ====

  // If setup failed in a way the guard above did not catch, never leave
  // scroll-reveal content hidden.
  window.addEventListener("pageshow", () => {
    if (failed) root.classList.remove("has-motion");
  });
})();
