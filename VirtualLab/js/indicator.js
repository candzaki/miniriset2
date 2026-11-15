/* =========================================================
   indicator.js — Simulasi indikator asam–basa kayu secang:
   warna ekstrak berubah terhadap pH (slider + strip pH).
   ========================================================= */
"use strict";

const Indicator = (function () {

  // Titik jangkar warna indikator secang (pH → warna).
  const ANCHORS = [
    [1,  [242, 193, 78]],   // kuning (asam kuat)
    [3,  [242, 140, 30]],   // oranye
    [5,  [232, 93, 46]],    // oranye-merah
    [7,  [192, 57, 43]],    // merah (netral)
    [9,  [181, 53, 138]],   // magenta/ungu muda
    [11, [125, 60, 152]],   // ungu
    [13, [91, 44, 111]]     // violet (basa kuat)
  ];

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  }

  function phColor(pH) {
    pH = Math.max(1, Math.min(14, Number(pH)));
    for (let i = 0; i < ANCHORS.length - 1; i++) {
      const [p0, c0] = ANCHORS[i];
      const [p1, c1] = ANCHORS[i + 1];
      if (pH >= p0 && pH <= p1) {
        const t = (pH - p0) / (p1 - p0);
        const r = c0[0] + (c1[0] - c0[0]) * t;
        const g = c0[1] + (c1[1] - c0[1]) * t;
        const b = c0[2] + (c1[2] - c0[2]) * t;
        return rgbToHex(r, g, b);
      }
    }
    return rgbToHex.apply(null, ANCHORS[ANCHORS.length - 1][1]);
  }

  /** Tinta teks di atas warna chip: putih atau hitam, whichever kontrasnya lebih tinggi. */
  function inkOn(hex) {
    const n = parseInt(String(hex).replace("#", ""), 16);
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const l = 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
    return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? "#ffffff" : "#1a120c";
  }

  function describeKey(pH) {
    pH = Number(pH);
    if (pH <= 3) return "ind.acidStrong";
    if (pH <= 6) return "ind.acidWeak";
    if (pH === 7) return "ind.neutral";
    if (pH <= 10) return "ind.baseWeak";
    return "ind.baseStrong";
  }

  function buildStrip() {
    const strip = document.getElementById("ph-strip");
    if (!strip) return;
    strip.innerHTML = "";
    const scale = document.createElement("div");
    scale.className = "ph-scale";
    for (let ph = 1; ph <= 14; ph++) {
      const seg = document.createElement("button");
      seg.type = "button";
      seg.className = "ph-seg";
      seg.dataset.ph = ph;
      seg.style.setProperty("--phc", phColor(ph));
      seg.style.setProperty("--phc-ink", inkOn(phColor(ph)));
      seg.setAttribute("aria-label", "pH " + ph);
      const num = document.createElement("span");
      num.className = "ph-num";
      num.textContent = ph;
      seg.appendChild(num);
      seg.addEventListener("click", () => {
        const slider = document.getElementById("ph-range");
        slider.value = ph;
        slider.dispatchEvent(new Event("input"));
      });
      scale.appendChild(seg);
    }
    strip.appendChild(scale);
  }

  function update() {
    const slider = document.getElementById("ph-range");
    const pH = Number(slider.value);
    const color = phColor(pH);

    document.getElementById("ph-value").textContent = pH;
    document.getElementById("ph-beaker-label").textContent = "pH " + pH;
    const chip = document.getElementById("ph-color-value");
    chip.textContent = color;
    chip.style.setProperty("--ph-now", color);
    slider.style.setProperty("--thumb-color", color);

    const liquid = document.getElementById("ph-liquid");
    liquid.style.background = color;
    liquid.style.height = "70%";

    const desc = document.getElementById("ph-description");
    desc.textContent = t(describeKey(pH));
    desc.style.setProperty("--ph-now", color);

    document.querySelectorAll(".ph-seg").forEach((seg) => {
      const on = Number(seg.dataset.ph) === pH;
      seg.classList.toggle("active", on);
      seg.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function init() {
    buildStrip();
    const slider = document.getElementById("ph-range");
    slider.addEventListener("input", update);
    window.addEventListener("langchange", update);
    update();
  }

  return { init, phColor };
})();
