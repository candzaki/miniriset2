/* =========================================================
   effects.js — Perilaku antarmuka: indikator nav, progres gulir,
   penghitung angka, dan toggle tema terang/gelap.
   (vanilla JS, tanpa dependensi)
   ========================================================= */
"use strict";

const Effects = (function () {

  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Indikator nav geser ---------- */
  function initNavIndicator() {
    const nav = document.getElementById("app-nav");
    const ind = document.getElementById("nav-indicator");
    if (!nav || !ind) return;
    const place = () => {
      const btn = nav.querySelector(".nav-btn.active");
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      ind.style.left = (r.left - n.left + nav.scrollLeft) + "px";
      ind.style.top = (r.top - n.top) + "px";
      ind.style.width = r.width + "px";
      ind.style.height = r.height + "px";
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    nav.addEventListener("scroll", place, { passive: true });
    window.addEventListener("navchange", place);
  }

  /* ---------- Garis progres gulir ---------- */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- Penghitung angka ---------- */
  function countUp(el, target, decimals, dur) {
    decimals = decimals == null ? 0 : decimals;
    dur = dur || 800;
    if (reduceMotion()) { el.textContent = target.toFixed(decimals); return; }
    const start = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    })(start);
  }

  /* ---------- Tema terang/gelap ---------- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    let theme = "light";
    try { theme = localStorage.getItem("vl-secang-theme") || "light"; } catch (e) {}
    applyTheme(theme);

    let busy = false;
    const commit = (next) => {
      applyTheme(next);
      try { localStorage.setItem("vl-secang-theme", next); } catch (e) {}
      // redraw charts with new theme colors
      window.dispatchEvent(new CustomEvent("themechange"));
    };

    btn.addEventListener("click", () => {
      if (busy) return;
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";

      if (!document.startViewTransition || reduceMotion()) {
        commit(next);
        return;
      }

      // Tema baru menyapu sebagai lingkaran dari tombol tema.
      const root = document.documentElement;
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty("--theme-x", x + "px");
      root.style.setProperty("--theme-y", y + "px");
      root.style.setProperty("--theme-r", radius + "px");

      busy = true;
      root.classList.add("theme-transition");
      const vt = document.startViewTransition(() => commit(next));
      vt.finished.finally(() => {
        root.classList.remove("theme-transition");
        busy = false;
      });
    });
  }
  function applyTheme(theme) {
    const dark = theme === "dark";
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");

    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    if (typeof iconSvg === "function") {
      btn.innerHTML = iconSvg(dark ? "sun" : "moon", "theme-ico");
    } else {
      btn.textContent = dark ? "☀️" : "🌙";
    }
  }

  function init() {
    initNavIndicator();
    initScrollProgress();
    initTheme();
  }

  return { init, countUp, reduceMotion };
})();
