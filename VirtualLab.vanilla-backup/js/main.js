/* =========================================================
   main.js — Bootstrap, navigasi, render konten dinamis,
   tabel & grafik data.
   ========================================================= */
"use strict";

/* Ramp warna seri suhu; versi gelap lebih terang karena cokelat tua lenyap di latar gelap. */
const TEMP_COLORS = {
  light: { 40: "#e8b04b", 50: "#e8853b", 60: "#d95f3b", 70: "#b83a2a", 80: "#6e3a1e" },
  dark: { 40: "#e8b04b", 50: "#ef9440", 60: "#e8703f", 70: "#e04b35", 80: "#d63a2a" }
};

function tempColor(temp) {
  const ramp = document.documentElement.getAttribute("data-theme") === "dark" ? TEMP_COLORS.dark : TEMP_COLORS.light;
  return ramp[temp] || ramp[70];
}

function renderKeywords() {
  document.getElementById("home-keywords").textContent = tl(CONTENT.keywords);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Video YouTube ---------- */
function renderYouTube() {
  const grid = document.getElementById("yt-grid");
  if (!grid) return;
  grid.innerHTML = "";
  (CONTENT.youtube || []).forEach((v) => {
    const a = document.createElement("a");
    a.className = "yt-card";
    a.href = "https://www.youtube.com/watch?v=" + v.id;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", tl(v.title) + " — " + t("vid.watch"));
    a.innerHTML =
      '<div class="yt-thumb">' +
        '<img src="https://img.youtube.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.style.display=\'none\'">' +
        '<div class="yt-play"><span>' + iconSvg("play") + '</span></div>' +
      '</div>' +
      '<div class="yt-body">' +
        '<span class="yt-tag">' + escapeHtml(tl(v.tag)) + '</span>' +
        '<h5>' + escapeHtml(tl(v.title)) + '</h5>' +
        '<p>' + escapeHtml(v.channel) + '</p>' +
      '</div>';
    grid.appendChild(a);
  });
}

/* ---------- Teori ---------- */
let theoryTocObserver = null;

function renderTheory() {
  const box = document.getElementById("theory-container");
  box.innerHTML = "";

  CONTENT.theory.forEach((sec) => {
    const card = document.createElement("div");
    card.className = "theory-card";
    card.id = "theory-" + sec.id;

    const h = document.createElement("h3");
    const ico = document.createElement("span");
    ico.className = "theory-ico";
    ico.setAttribute("aria-hidden", "true");
    ico.innerHTML = iconSvg(sec.icon);
    const title = document.createElement("span");
    title.textContent = tl(sec.title);
    h.appendChild(ico);
    h.appendChild(title);
    card.appendChild(h);

    sec.blocks.forEach((block) => {
      if (block.type === "p") {
        const p = document.createElement("p");
        p.textContent = tl(block);
        card.appendChild(p);
      } else if (block.type === "chem") {
        const c = document.createElement("div");
        c.className = "chem";
        c.textContent = tl(block);
        card.appendChild(c);
      } else if (block.type === "list") {
        const ul = document.createElement("ul");
        block.items.forEach((it) => {
          const li = document.createElement("li");
          li.textContent = tl(it);
          ul.appendChild(li);
        });
        card.appendChild(ul);
      } else if (block.type === "triple") {
        const wrap = document.createElement("div");
        wrap.className = "triple-rep";
        [["macro", "rep-box macro"], ["submicro", "rep-box submicro"], ["symbolic", "rep-box symbolic"]].forEach(([k, cls]) => {
          const rb = document.createElement("div");
          rb.className = cls;
          const h5 = document.createElement("h5");
          h5.textContent = tl(block[k].title);
          const p = document.createElement("p");
          p.textContent = tl(block[k].body);
          rb.appendChild(h5);
          rb.appendChild(p);
          wrap.appendChild(rb);
        });
        card.appendChild(wrap);
      } else if (block.type === "image") {
        const fig = document.createElement("figure");
        fig.className = "figure";
        const img = document.createElement("img");
        img.src = block.src;
        img.alt = tl(block.alt);
        img.loading = "lazy";
        const cap = document.createElement("figcaption");
        cap.textContent = tl(block.caption);
        fig.appendChild(img);
        fig.appendChild(cap);
        card.appendChild(fig);
      }
    });

    box.appendChild(card);
  });

  renderTheoryToc();
  renderTheoryGlossary();
  renderTheoryRefs();
}

function renderTheoryToc() {
  const toc = document.getElementById("theory-toc");
  if (!toc) return;
  toc.innerHTML = "";

  const heading = document.createElement("h4");
  heading.textContent = t("theory.tocTitle");
  toc.appendChild(heading);

  const list = document.createElement("ol");
  CONTENT.theory.forEach((sec, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toc-btn";
    btn.dataset.target = "theory-" + sec.id;

    const num = document.createElement("span");
    num.className = "toc-num";
    num.textContent = String(i + 1).padStart(2, "0");
    const label = document.createElement("span");
    label.textContent = tl(sec.title);

    btn.appendChild(num);
    btn.appendChild(label);
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setActiveToc(btn.dataset.target);
    });

    li.appendChild(btn);
    list.appendChild(li);
  });
  toc.appendChild(list);
  initTheoryToc();
}

function setActiveToc(id) {
  document.querySelectorAll(".toc-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === id);
  });
}

function initTheoryToc() {
  if (theoryTocObserver) theoryTocObserver.disconnect();
  if (!("IntersectionObserver" in window)) return;
  theoryTocObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) setActiveToc(en.target.id);
    });
  }, { rootMargin: "-28% 0px -58% 0px", threshold: 0 });
  document.querySelectorAll('.theory-card[id^="theory-"]').forEach((card) => theoryTocObserver.observe(card));
}

function renderTheoryGlossary() {
  const box = document.getElementById("theory-glossary");
  if (!box) return;
  box.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = t("theory.glossaryTitle");
  const hint = document.createElement("p");
  hint.className = "extra-hint";
  hint.textContent = t("theory.glossaryHint");
  box.appendChild(heading);
  box.appendChild(hint);

  const grid = document.createElement("div");
  grid.className = "glossary";
  CONTENT.glossary.forEach((item) => {
    const details = document.createElement("details");
    details.className = "gloss-item";

    const summary = document.createElement("summary");
    const term = document.createElement("span");
    term.textContent = tl(item.term);
    const chev = document.createElement("span");
    chev.className = "gloss-chev";
    chev.textContent = "+";
    chev.setAttribute("aria-hidden", "true");
    summary.appendChild(term);
    summary.appendChild(chev);

    const def = document.createElement("p");
    def.textContent = tl(item.def);

    details.appendChild(summary);
    details.appendChild(def);
    grid.appendChild(details);
  });
  box.appendChild(grid);
}

function renderTheoryRefs() {
  const box = document.getElementById("theory-refs");
  if (!box) return;
  box.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = t("theory.refsTitle");
  const list = document.createElement("ol");
  list.className = "ref-list";
  CONTENT.theoryRefs.forEach((ref) => {
    const li = document.createElement("li");
    li.textContent = tl(ref);
    list.appendChild(li);
  });
  const note = document.createElement("p");
  note.className = "extra-hint";
  note.textContent = t("theory.refsNote");

  box.appendChild(heading);
  box.appendChild(list);
  box.appendChild(note);
}

/* ---------- LKPD ---------- */
function renderLKPD() {
  const box = document.getElementById("lkpd-container");
  const L = CONTENT.lkpd;
  box.innerHTML = "";

  const h3 = document.createElement("h3");
  h3.textContent = tl(L.heading);
  box.appendChild(h3);

  const subject = document.createElement("p");
  subject.style.color = "var(--muted)";
  subject.textContent = tl(L.subject);
  box.appendChild(subject);

  [["identity", "identity"], ["class", "class"], ["date", "date"]].forEach(([k]) => {
    const line = document.createElement("div");
    line.style.display = "flex";
    line.style.gap = "8px";
    const label = document.createElement("strong");
    label.textContent = tl(L[k]);
    const ans = document.createElement("span");
    ans.className = "answer-line";
    ans.style.flex = "1";
    line.appendChild(label);
    line.appendChild(ans);
    box.appendChild(line);
  });

  // Tujuan
  const objH = document.createElement("h4");
  objH.textContent = tl(L.objective.title);
  box.appendChild(objH);
  const objP = document.createElement("p");
  objP.textContent = tl(L.objective.body);
  box.appendChild(objP);

  // Hipotesis
  const hypH = document.createElement("h4");
  hypH.textContent = tl(L.hypothesis.title);
  box.appendChild(hypH);
  const hypP = document.createElement("p");
  hypP.textContent = tl(L.hypothesis.body);
  box.appendChild(hypP);
  const hypBox = document.createElement("div");
  hypBox.className = "answer-box";
  box.appendChild(hypBox);

  // Alat & bahan
  const toolsH = document.createElement("h4");
  toolsH.textContent = tl(L.tools.title);
  box.appendChild(toolsH);
  const toolsUl = document.createElement("ul");
  L.tools.items.forEach((it) => {
    const li = document.createElement("li");
    li.textContent = tl(it);
    toolsUl.appendChild(li);
  });
  box.appendChild(toolsUl);

  // Prosedur
  const procH = document.createElement("h4");
  procH.textContent = tl(L.procedure.title);
  box.appendChild(procH);
  const procOl = document.createElement("ol");
  L.procedure.steps.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = tl(s);
    procOl.appendChild(li);
  });
  box.appendChild(procOl);

  // Tabel pengamatan
  const tblH = document.createElement("h4");
  tblH.textContent = tl(L.dataTable.title);
  box.appendChild(tblH);
  const cap = document.createElement("p");
  cap.textContent = tl(L.dataTable.caption);
  box.appendChild(cap);

  const autoNote = document.createElement("p");
  autoNote.className = "lkpd-auto-note";
  autoNote.textContent = t("lkpd.autoNote");
  box.appendChild(autoNote);

  const table = document.createElement("table");
  table.className = "lkpd-table";
  const thead = document.createElement("thead");
  const tr = document.createElement("tr");
  tl(L.dataTable.headers).forEach((h) => {
    const th = document.createElement("th");
    th.textContent = h;
    tr.appendChild(th);
  });
  thead.appendChild(tr);
  table.appendChild(thead);
  const tbody = document.createElement("tbody");
  tbody.id = "lkpd-tbody";
  table.appendChild(tbody);
  const tableScroll = document.createElement("div");
  tableScroll.className = "lkpd-table-scroll";
  tableScroll.appendChild(table);
  box.appendChild(tableScroll);
  fillLkpdTable();

  // Analisis
  const anH = document.createElement("h4");
  anH.textContent = tl(L.analysis.title);
  box.appendChild(anH);
  const anOl = document.createElement("ol");
  L.analysis.questions.forEach((q) => {
    const li = document.createElement("li");
    const qp = document.createElement("p");
    qp.textContent = tl(q);
    li.appendChild(qp);
    const ab = document.createElement("div");
    ab.className = "answer-box";
    li.appendChild(ab);
    anOl.appendChild(li);
  });
  box.appendChild(anOl);

  // Kesimpulan
  const conH = document.createElement("h4");
  conH.textContent = tl(L.conclusion.title);
  box.appendChild(conH);
  const conP = document.createElement("p");
  conP.textContent = tl(L.conclusion.body);
  box.appendChild(conP);
  const conBox = document.createElement("div");
  conBox.className = "answer-box";
  box.appendChild(conBox);
}

function fillLkpdTable() {
  const tbody = document.getElementById("lkpd-tbody");
  if (!tbody) return;
  const rows = LabStore.getAll();
  const total = Math.max(CONTENT.lkpd.dataTable.rows, rows.length);
  tbody.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const r = rows[i];
    const tr = document.createElement("tr");
    const values = r
      ? [r.temp, null, r.A.toFixed(3), r.L.toFixed(1), r.a.toFixed(1), r.b.toFixed(1), r.KS.toFixed(2), r.yield.toFixed(1)]
      : [null, null, null, null, null, null, null, null];

    values.forEach((v, ci) => {
      const td = document.createElement("td");
      if (r && ci === 1) {
        const sw = document.createElement("span");
        sw.className = "color-swatch";
        sw.style.background = r.color;
        sw.title = r.color;
        td.appendChild(sw);
      } else if (v != null) {
        td.textContent = v;
      } else {
        td.innerHTML = "&nbsp;";
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  }
}

/* ---------- Data & Grafik ---------- */
let rowSettleTimer = null;

function renderDataTable(added) {
  const tbody = document.getElementById("data-tbody");
  const empty = document.getElementById("data-empty");
  const table = document.getElementById("data-table");
  const rows = LabStore.getAll();
  tbody.innerHTML = "";

  if (!rows.length) {
    empty.classList.remove("hidden");
    table.classList.add("hidden");
    updateDataActions();
    return;
  }
  empty.classList.add("hidden");
  table.classList.remove("hidden");

  rows.forEach((r, i) => {
    const tr = document.createElement("tr");
    if (added && r.temp === added.temp && r.solvent === added.solvent && r.ratio === added.ratio) {
      tr.classList.add("row-in");
    }
    const cells = [r.temp, tl(r.solventShort), r.ratio, r.A.toFixed(3), r.lamdaMax,
      r.L, r.a, r.b, r.KS, r.yield];
    cells.forEach((v) => {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    });

    const colorTd = document.createElement("td");
    const swatch = document.createElement("span");
    swatch.className = "color-swatch";
    swatch.style.background = r.color;
    swatch.title = r.color;
    colorTd.appendChild(swatch);
    tr.appendChild(colorTd);

    const delTd = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.textContent = "✕";
    delBtn.title = t("data.del");
    delBtn.addEventListener("click", () => {
      LabStore.remove(i);
      onDataChange();
      Toast.show(t("toast.deleted"), "warn");
    });
    delTd.appendChild(delBtn);
    tr.appendChild(delTd);

    tbody.appendChild(tr);
  });

  if (added) {
    clearTimeout(rowSettleTimer);
    rowSettleTimer = setTimeout(() => {
      document.querySelectorAll("#data-tbody tr.row-in").forEach((tr) => tr.classList.remove("row-in"));
    }, 1400);
  }
  updateDataActions();
}

function drawComparisonCharts() {
  const rows = LabStore.getAll();

  const mkSeries = (yFn) => {
    const bySolvent = {};
    rows.forEach((r) => {
      if (!bySolvent[r.solvent]) bySolvent[r.solvent] = [];
      bySolvent[r.solvent].push(r);
    });
    const colors = { water: "#a0352a", etanol50: "#2e7d4f" };
    return Object.keys(bySolvent).map((key) => ({
      label: tl(Model.SOLVENTS[key].short),
      color: colors[key] || "#a0352a",
      points: bySolvent[key].sort((a, b) => a.temp - b.temp).map((r) => ({ x: r.temp, y: yFn(r) }))
    }));
  };

  const xAxis = t("chart.tempAxis");
  Charts.lineChart(document.getElementById("chart-a"), mkSeries((r) => r.a),
    { xLabel: xAxis, yLabel: "a*", xMin: 38, xMax: 82 });
  Charts.lineChart(document.getElementById("chart-yield"), mkSeries((r) => r.yield),
    { xLabel: xAxis, yLabel: t("chart.yieldAxis"), xMin: 38, xMax: 82 });
  Charts.lineChart(document.getElementById("chart-ks"), mkSeries((r) => r.KS),
    { xLabel: xAxis, yLabel: "K/S", xMin: 38, xMax: 82, aspect: 3 });

  // Spektrum referensi 5 suhu (akuades 1:15)
  const spectra = Model.demoData().map((r) => ({
    label: r.temp + " °C",
    color: tempColor(r.temp),
    points: Model.spectrumSeries(r)
  }));
  Charts.multiSpectrum(document.getElementById("chart-spectra"), spectra,
    { xLabel: t("chart.spectrumWl"), yLabel: t("chart.Aaxis"), aspect: 2.7 });
}

/* ---------- Ringkasan, rekomendasi, ekspor ---------- */
function renderDataStats() {
  const box = document.getElementById("data-stats");
  if (!box) return;
  const rows = LabStore.getAll();
  if (!rows.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  const meanA = rows.reduce((sum, r) => sum + r.A, 0) / rows.length;
  const meanYield = rows.reduce((sum, r) => sum + r.yield, 0) / rows.length;
  const best = rows.reduce((a, b) => (b.A > a.A ? b : a), rows[0]);

  const tiles = [
    { k: t("data.statCount"), v: String(rows.length), s: t("data.subSaved") },
    { k: t("data.statMeanA"), v: meanA.toFixed(3), s: t("data.subAll") },
    { k: t("data.statBestA"), v: best.A.toFixed(3), s: best.temp + " °C" },
    { k: t("data.statMeanYield"), v: meanYield.toFixed(1) + "%", s: t("data.subAll") }
  ];

  box.innerHTML = tiles.map((tile) =>
    '<div class="stat-tile">' +
      '<span class="stat-k">' + escapeHtml(tile.k) + '</span>' +
      '<strong class="stat-v">' + escapeHtml(tile.v) + '</strong>' +
      '<span class="stat-s">' + escapeHtml(tile.s) + '</span>' +
    '</div>'
  ).join("");
  box.classList.remove("hidden");
}

function renderOptimum() {
  const box = document.getElementById("data-opt");
  if (!box) return;
  const rows = LabStore.getAll();
  if (!rows.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  const best = rows.reduce((a, b) => (b.A > a.A ? b : a), rows[0]);
  const body = fill(t("data.optBody"), { T: best.temp, A: best.A.toFixed(3) });
  const meta = tl(best.solventShort) + " · " + best.ratio + " · " + t("data.optNote");

  box.innerHTML =
    '<span class="opt-icon" aria-hidden="true">' + iconSvg("target") + '</span>' +
    '<div>' +
      '<h3>' + escapeHtml(t("data.optTitle")) + '</h3>' +
      '<p>' + escapeHtml(body) + '</p>' +
      '<p class="opt-meta">' + escapeHtml(meta) + '</p>' +
    '</div>';
  box.classList.remove("hidden");
}

function updateDataActions() {
  const rows = LabStore.getAll();
  const empty = rows.length === 0;
  const exportBtn = document.getElementById("btn-export-csv");
  const clearBtn = document.getElementById("btn-clear-data");
  if (exportBtn) exportBtn.disabled = empty;
  if (clearBtn) clearBtn.disabled = empty;
}

function exportCSV() {
  const rows = LabStore.getAll();
  if (!rows.length) return;

  const headers = [
    t("tbl.temp"), t("tbl.solvent"), t("tbl.ratio"), t("tbl.A"), t("tbl.lamda"),
    t("tbl.L"), t("tbl.a"), t("tbl.b"), t("tbl.KS"), t("tbl.yield"), t("tbl.color")
  ];
  const cell = (v) => {
    const s = String(v);
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [headers.map(cell).join(",")];
  rows.forEach((r) => {
    lines.push([
      r.temp, tl(r.solventShort), r.ratio, r.A.toFixed(3), r.lamdaMax,
      r.L.toFixed(1), r.a.toFixed(1), r.b.toFixed(1), r.KS.toFixed(2), r.yield.toFixed(1), r.color
    ].map(cell).join(","));
  });

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = "vl-secang-data-" + stamp + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  Toast.show(t("toast.exported"));
}

function onDataChange(e) {
  renderDataTable(e && e.detail ? e.detail.added : undefined);
  drawComparisonCharts();
  renderDataStats();
  renderOptimum();
  fillLkpdTable();
  updateDataActions();
}

/* ---------- Indikator: larutan sehari-hari ---------- */
function renderHousehold() {
  const box = document.getElementById("ph-household");
  if (!box) return;
  box.innerHTML = "";

  CONTENT.household.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "house-item";
    btn.title = tl(item.name) + " · pH " + item.ph;

    const chip = document.createElement("span");
    chip.className = "house-chip";
    chip.style.setProperty("--phc", Indicator.phColor(item.ph));
    chip.setAttribute("aria-hidden", "true");

    const info = document.createElement("span");
    info.className = "house-info";
    const name = document.createElement("span");
    name.className = "house-name";
    name.textContent = tl(item.name);
    const note = document.createElement("span");
    note.className = "house-note";
    note.textContent = tl(item.note);
    info.appendChild(name);
    info.appendChild(note);

    const ph = document.createElement("span");
    ph.className = "house-ph";
    ph.textContent = fill(t("ind.housePh"), { pH: item.ph });

    btn.appendChild(chip);
    btn.appendChild(info);
    btn.appendChild(ph);
    btn.addEventListener("click", () => {
      const slider = document.getElementById("ph-range");
      if (!slider) return;
      slider.value = String(Math.round(item.ph));
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    });
    box.appendChild(btn);
  });
}

/* ---------- Video: poin utama ---------- */
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function renderVideoKeyPoints() {
  const list = document.getElementById("video-keypoints");
  if (!list) return;
  list.innerHTML = "";
  const video = document.getElementById("explainer-video");

  CONTENT.videoKeyPoints.forEach((kp) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kp-btn";

    const time = document.createElement("span");
    time.className = "kp-time";
    time.textContent = formatTime(kp.t);
    const label = document.createElement("span");
    label.className = "kp-label";
    label.textContent = tl(kp.label);

    btn.appendChild(time);
    btn.appendChild(label);
    btn.setAttribute("aria-label", fill(t("vid.atTime"), { t: formatTime(kp.t) }));
    btn.addEventListener("click", () => {
      if (!video) return;
      const seek = () => {
        try { video.currentTime = kp.t; } catch (e) {}
        const playing = video.play();
        if (playing && playing.catch) playing.catch(() => {});
      };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    });

    li.appendChild(btn);
    list.appendChild(li);
  });
}

/* ---------- Hero: spektrum mini & swatch suhu ---------- */
function renderHeroSwatches() {
  const box = document.getElementById("hero-swatches");
  if (!box) return;
  box.innerHTML = "";

  Model.TEMPS.forEach((T) => {
    const color = Model.compute(T, "water", "1:15").color;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hero-swatch";
    btn.dataset.temp = T;
    btn.style.background = color;
    btn.title = fill(t("home.presetTip"), { T });
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", () => {
      goToSection("lab");
      const range = document.getElementById("temp-range");
      if (!range) return;
      range.value = String(T);
      range.dispatchEvent(new Event("input", { bubbles: true }));
    });
    box.appendChild(btn);
  });
}

function drawHeroSpectrum() {
  const canvas = document.getElementById("hero-spectrum");
  if (!canvas) return;
  const base = Model.compute(70, "water", "1:15");
  Charts.multiSpectrum(canvas, [
    { label: "70 °C", color: base.color, points: Model.spectrumSeries(base) }
  ], { xLabel: "", yLabel: "", aspect: 2.35 });
}

/* ---------- Navigasi ---------- */
let navTimer = null;

function goToSection(sec) {
  const next = document.getElementById("section-" + sec);
  if (!next) return;

  const btns = Array.from(document.querySelectorAll(".nav-btn"));
  const current = document.querySelector(".section.active");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  clearTimeout(navTimer);
  document.querySelectorAll(".section.leaving").forEach((s) => s.classList.remove("leaving"));

  const fromIndex = current
    ? btns.findIndex((b) => b.dataset.section === current.id.replace("section-", ""))
    : -1;
  const toIndex = btns.findIndex((b) => b.dataset.section === sec);
  const shift = toIndex < fromIndex ? -1 : 1;
  document.querySelector(".app-main").style.setProperty("--tab-shift", shift * 22 + "px");

  btns.forEach((b) => b.classList.toggle("active", b.dataset.section === sec));
  window.dispatchEvent(new CustomEvent("navchange"));

  const show = (instantScroll) => {
    document.querySelectorAll(".section.leaving").forEach((s) => s.classList.remove("leaving"));
    document.querySelectorAll(".section").forEach((s) => s.classList.toggle("active", s === next));
    if (sec === "data") onDataChange();
    window.dispatchEvent(new CustomEvent("navchange"));
    window.scrollTo({ top: 0, behavior: instantScroll || reduce ? "auto" : "smooth" });
  };

  if (!current || current === next || reduce) {
    show(false);
    return;
  }

  current.classList.remove("active");
  current.classList.add("leaving");
  navTimer = setTimeout(() => show(true), 180);
}

function bindNav() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => goToSection(btn.dataset.section));
  });
  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => goToSection(el.dataset.goto));
  });
  document.querySelectorAll("[data-top]").forEach((el) => {
    el.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  });
}

function bindRangeProgress() {
  document.querySelectorAll('input[type="range"]').forEach((el) => {
    const sync = () => {
      const min = Number(el.min || 0);
      const max = Number(el.max || 100);
      const pct = max > min ? ((Number(el.value) - min) / (max - min)) * 100 : 0;
      el.style.setProperty("--range-pct", pct + "%");
    };
    el.addEventListener("input", sync);
    sync();
  });
}

function bindDataControls() {
  const loadDemo = () => {
    Model.demoData().forEach((r) => LabStore.add(r));
    onDataChange();
  };
  document.getElementById("btn-load-demo").addEventListener("click", loadDemo);
  const emptyDemo = document.getElementById("btn-empty-demo");
  if (emptyDemo) emptyDemo.addEventListener("click", loadDemo);

  document.getElementById("btn-export-csv").addEventListener("click", exportCSV);

  document.getElementById("btn-clear-data").addEventListener("click", () => {
    if (!LabStore.getAll().length) return;
    if (!confirm(t("data.confirmClear"))) return;
    LabStore.clear();
    onDataChange();
    Toast.show(t("toast.cleared"), "warn");
  });

  const fillBtn = document.getElementById("btn-fill-lkpd");
  if (fillBtn) {
    fillBtn.addEventListener("click", () => {
      const rows = LabStore.getAll();
      fillLkpdTable();
      Toast.show(rows.length ? t("lkpd.filled") : t("lkpd.fillEmpty"), rows.length ? "success" : "warn");
    });
  }

  document.getElementById("btn-print-lkpd").addEventListener("click", () => window.print());
}

function bindLang() {
  const btn = document.getElementById("lang-toggle");
  let busy = false;

  btn.addEventListener("click", () => {
    if (busy) return;
    const next = currentLang === "id" ? "en" : "id";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    if (reduce) {
      setLang(next);
      return;
    }

    busy = true;
    root.classList.add("lang-transition");

    if (document.startViewTransition) {
      // Snapshot lama tetap terlihat selama DOM ditukar → tanpa kedip.
      const vt = document.startViewTransition(() => setLang(next));
      vt.finished.finally(() => {
        root.classList.remove("lang-transition");
        busy = false;
      });
      return;
    }

    // Fallback: redup lembut, tukar di tengah, lalu pulih.
    root.classList.add("lang-swap");
    setTimeout(() => {
      setLang(next);
      requestAnimationFrame(() => {
        root.classList.remove("lang-swap", "lang-transition");
        busy = false;
      });
    }, 160);
  });

  window.addEventListener("langchange", () => {
    document.documentElement.lang = currentLang;
    document.querySelector(".lang-id").classList.toggle("active", currentLang === "id");
    document.querySelector(".lang-en").classList.toggle("active", currentLang === "en");
    renderKeywords();
    renderTheory();
    renderLKPD();
    Quiz.render();
    renderDataTable();
    drawComparisonCharts();
    renderDataStats();
    renderOptimum();
    renderYouTube();
    renderHousehold();
    renderVideoKeyPoints();
    renderHeroSwatches();
    Simulation.resetStage();
    // Lebar label nav berubah → indikator perlu diposisikan ulang.
    window.dispatchEvent(new CustomEvent("navchange"));
  });
}

function init() {
  applyStaticTranslations();
  hydrateIcons();
  document.documentElement.lang = currentLang;
  document.querySelector(".lang-id").classList.add("active");
  renderKeywords();
  renderTheory();
  renderLKPD();
  Quiz.render();
  renderDataTable();
  drawComparisonCharts();
  renderDataStats();
  renderOptimum();
  renderYouTube();
  renderHousehold();
  renderVideoKeyPoints();
  renderHeroSwatches();
  drawHeroSpectrum();
  bindNav();
  bindRangeProgress();
  bindDataControls();
  bindLang();
  window.addEventListener("datachange", onDataChange);
  window.addEventListener("themechange", () => {
    drawComparisonCharts();
    drawHeroSpectrum();
  });

  let heroResizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(heroResizeTimer);
    heroResizeTimer = setTimeout(drawHeroSpectrum, 180);
  });

  Simulation.init();
  Indicator.init();
  Effects.init();
  Molecule3D.start();
}

document.addEventListener("DOMContentLoaded", init);
