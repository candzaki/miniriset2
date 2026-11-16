/* =========================================================
   simulation.js — Perilaku interaktif Virtual Lab + penyimpanan data
   ========================================================= */
"use strict";

/* ---------- Penyimpanan data percobaan ---------- */
const LabStore = (function () {
  const KEY = "vl-secang-data";
  let data = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { data = []; }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }
  load();

  return {
    getAll: () => data.slice(),
    add(result) {
      // cegah duplikat identik (suhu + pelarut + rasio sama)
      const exists = data.some((d) =>
        d.temp === result.temp && d.solvent === result.solvent && d.ratio === result.ratio
      );
      if (exists) return false;
      data.push(result);
      data.sort((a, b) => a.temp - b.temp || (a.solvent < b.solvent ? -1 : 1));
      persist();
      return true;
    },
    remove(index) {
      data.splice(index, 1);
      persist();
    },
    clear() {
      data = [];
      persist();
    }
  };
})();

/* ---------- Interaksi Virtual Lab ---------- */
const Simulation = (function () {
  let lastResult = null;
  let prevResult = null;
  let saved = false;
  let settleTimer = null;

  const els = {};

  function cache() {
    els.tempRange = document.getElementById("temp-range");
    els.tempValue = document.getElementById("temp-value");
    els.liquid = document.getElementById("beaker-liquid");
    els.beakerLabel = document.getElementById("beaker-label");
    els.status = document.getElementById("lab-status");
    els.results = document.getElementById("lab-results");
    els.spectrumPanel = document.getElementById("spectrum-panel");
    els.spectrumCanvas = document.getElementById("spectrum-canvas");
    els.btnRun = document.getElementById("btn-run");
    els.btnSave = document.getElementById("btn-save");
    els.btnReset = document.getElementById("btn-reset");
    els.resA = document.getElementById("res-A");
    els.resLamda = document.getElementById("res-lamda");
    els.resL = document.getElementById("res-L");
    els.resA2 = document.getElementById("res-a");
    els.resB = document.getElementById("res-b");
    els.resKS = document.getElementById("res-KS");
    els.resYield = document.getElementById("res-yield");
    els.deltaRow = document.getElementById("delta-row");
  }

  function selectedSolvent() {
    const r = document.querySelector('input[name="solvent"]:checked');
    return r ? r.value : "water";
  }
  function selectedRatio() {
    const r = document.querySelector('input[name="ratio"]:checked');
    return r ? r.value : "1:15";
  }

  function setStatus(key, cls, map) {
    els.status.textContent = fill(t(key), map || {});
    els.status.className = "lab-status " + cls;
  }

  function hideDelta() {
    if (!els.deltaRow) return;
    els.deltaRow.classList.add("hidden");
    els.deltaRow.innerHTML = "";
  }

  function deltaChip(label, delta, decimals) {
    const epsilon = Math.pow(10, -decimals) / 2;
    const value = Math.abs(delta) < epsilon ? 0 : delta;
    const chip = document.createElement("span");
    chip.className = "delta-chip " + (value > 0 ? "up" : value < 0 ? "down" : "flat");
    chip.appendChild(document.createTextNode(label + " "));
    const strong = document.createElement("b");
    strong.textContent = (value > 0 ? "+" : "") + value.toFixed(decimals);
    chip.appendChild(strong);
    return chip;
  }

  function renderDelta() {
    if (!els.deltaRow) return;
    if (!prevResult || !lastResult) {
      hideDelta();
      return;
    }
    els.deltaRow.innerHTML = "";

    const title = document.createElement("span");
    title.className = "delta-title";
    title.textContent = t("lab.deltaTitle");

    const vs = document.createElement("span");
    vs.className = "delta-vs";
    vs.textContent = fill(t("lab.deltaVs"), { T: prevResult.temp });

    els.deltaRow.appendChild(title);
    els.deltaRow.appendChild(vs);
    els.deltaRow.appendChild(deltaChip(t("lab.deltaA"), lastResult.a - prevResult.a, 1));
    els.deltaRow.appendChild(deltaChip(t("lab.deltaKS"), lastResult.KS - prevResult.KS, 2));
    els.deltaRow.appendChild(deltaChip(t("lab.deltaYield"), lastResult.yield - prevResult.yield, 1));
    els.deltaRow.classList.remove("hidden");
  }

  function syncPresets() {
    document.querySelectorAll(".temp-preset").forEach((btn) => {
      const on = Number(btn.dataset.temp) === Number(els.tempRange.value);
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function idleLiquid() {
    els.liquid.style.height = "0%";
    els.liquid.style.background = "#f3d9c4";
  }

  function resetStage() {
    lastResult = null;
    prevResult = null;
    saved = false;
    clearTimeout(settleTimer);
    els.results.classList.remove("fresh");
    els.spectrumPanel.classList.remove("fresh");
    hideDelta();
    els.btnSave.disabled = true;
    els.results.classList.add("hidden");
    els.spectrumPanel.classList.add("hidden");
    idleLiquid();
    els.beakerLabel.textContent = t("lab.beakerIdle");
    setStatus("lab.statusIdle", "", {});
  }

  // Animasi "matang" kartu metrik (warna saja, teks tidak di-fade).
  function markFreshResults() {
    clearTimeout(settleTimer);
    els.results.classList.remove("fresh");
    els.spectrumPanel.classList.remove("fresh");
    void els.results.offsetWidth;
    els.results.classList.add("fresh");
    els.spectrumPanel.classList.add("fresh");
    settleTimer = setTimeout(() => {
      els.results.classList.remove("fresh");
      els.spectrumPanel.classList.remove("fresh");
    }, 1600);
  }

  function run() {
    const T = Number(els.tempRange.value);
    const solv = selectedSolvent();
    const ratio = selectedRatio();
    const previous = lastResult;

    saved = false;
    els.btnSave.disabled = true;
    els.results.classList.add("hidden");
    els.spectrumPanel.classList.add("hidden");

    // isi pelarut dingin, lalu naikkan level saat warna ekstrak terbentuk
    idleLiquid();
    els.liquid.style.height = "30%";
    els.beakerLabel.textContent = T + " °C";
    setStatus("lab.statusRunning", "running", { T });

    setTimeout(() => {
      const result = Model.compute(T, solv, ratio);
      lastResult = result;
      prevResult = previous;

      // isi gelas kimia dengan warna ekstrak
      els.liquid.style.background = result.color;
      els.liquid.style.height = "62%";
      els.beakerLabel.textContent = result.temp + " °C";

      // tampilkan metrik (angka berjalan)
      Effects.countUp(els.resA, result.A, 3);
      Effects.countUp(els.resLamda, result.lamdaMax, 0);
      Effects.countUp(els.resL, result.L, 1);
      Effects.countUp(els.resA2, result.a, 1);
      Effects.countUp(els.resB, result.b, 1);
      Effects.countUp(els.resKS, result.KS, 2);
      Effects.countUp(els.resYield, result.yield, 1);

      els.results.classList.remove("hidden");
      els.spectrumPanel.classList.remove("hidden");
      els.btnSave.disabled = false;
      markFreshResults();

      setStatus("lab.statusDone", "done", { T });

      drawCurrentSpectrum(result);
      renderDelta();
    }, 900);
  }

  function drawCurrentSpectrum(result) {
    const pts = Model.spectrumSeries(result);
    Charts.multiSpectrum(els.spectrumCanvas, [
      { label: result.temp + " °C · " + tl(result.solventShort) + " · " + result.ratio, color: result.color, points: pts }
    ], { xLabel: t("chart.spectrumWl"), yLabel: "A" });
  }

  function save() {
    if (!lastResult) return;
    const added = LabStore.add(lastResult);
    if (added) {
      saved = true;
      els.btnSave.disabled = true;
      window.dispatchEvent(new CustomEvent("datachange", { detail: { added: lastResult } }));
      setStatus("lab.statusSaved", "done", { T: lastResult.temp });
      Toast.show(t("toast.saved"));
    } else {
      setStatus("lab.statusDup", "done", { T: lastResult.temp });
      Toast.show(t("toast.duplicate"), "warn");
    }
  }

  function syncTempColor() {
    const T = Number(els.tempRange.value);
    const result = Model.compute(T, selectedSolvent(), selectedRatio());
    els.tempRange.style.setProperty("--thumb-color", result.color);
  }

  function buildPresets() {
    const box = document.getElementById("temp-presets");
    if (!box) return;
    box.innerHTML = "";
    Model.TEMPS.forEach((T) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "temp-preset";
      btn.dataset.temp = T;
      btn.textContent = T + "°";
      btn.style.setProperty("--preset-c", Model.compute(T, "water", "1:15").color);
      btn.title = fill(t("lab.presetTip"), { T });
      btn.setAttribute("aria-label", btn.title);
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        els.tempRange.value = String(T);
        els.tempRange.dispatchEvent(new Event("input", { bubbles: true }));
      });
      box.appendChild(btn);
    });
  }

  function bind() {
    buildPresets();
    els.tempRange.addEventListener("input", () => {
      els.tempValue.textContent = els.tempRange.value;
      syncTempColor();
      syncPresets();
    });
    document.querySelectorAll('input[name="solvent"], input[name="ratio"]').forEach((el) => {
      el.addEventListener("change", syncTempColor);
    });
    els.btnRun.addEventListener("click", run);
    els.btnSave.addEventListener("click", save);
    els.btnReset.addEventListener("click", resetStage);
    window.addEventListener("themechange", () => {
      if (lastResult) drawCurrentSpectrum(lastResult);
    });
    syncTempColor();
    syncPresets();
  }

  return { init: function () { cache(); bind(); resetStage(); }, run, resetStage, save };
})();
