/* =========================================================
   toast.js — Notifikasi ringan (aria-live polite).
   Motion hanya transform; teks tidak pernah di-fade.
   ========================================================= */
"use strict";

const Toast = (function () {
  const MAX = 3;
  const DURATION = 3200;

  function region() {
    let el = document.getElementById("toast-region");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast-region";
      el.className = "toast-region";
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function show(message, kind) {
    const box = region();
    while (box.children.length >= MAX) box.firstElementChild.remove();

    const toast = document.createElement("div");
    toast.className = "toast" + (kind ? " toast-" + kind : "");
    toast.innerHTML = iconSvg(kind === "warn" ? "alert" : "check", "toast-ico");
    const text = document.createElement("span");
    text.textContent = message;
    toast.appendChild(text);
    box.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 280);
    }, DURATION);
  }

  return { show };
})();
