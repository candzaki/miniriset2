/* compare-print.cjs — gerbang F-A: yang tercetak harus lembar LKPD, dari tab
   mana pun, dan sama dengan oracle.

   Aturan cetaknya (css/style.css:2194-2223) menyembunyikan .section dan hanya
   menampilkan #section-lkpd. Ini cuma bekerja bila React tetap me-mount
   kedelapan section saat tidak aktif — kalau satu saja ikut di-unmount,
   pratinjau cetak dari tab lain menjadi KOSONG dan tidak ada tes lain yang
   menangkapnya.

   Dua lapis, karena teks PDF tidak bisa dibaca langsung:
     1. DOM di bawah Emulation.setEmulatedMedia("print") — persis yang
        diraster printToPDF. Yang dibandingkan: section mana yang terlihat dan
        SELURUH teks badan dokumen.
     2. Struktur PDF-nya sendiri: jumlah halaman, operator teks (Tj), dan
        jumlah kotak (re). Teksnya sendiri berupa CID dengan font subset, jadi
        "LKPD" tidak bisa dicari sebagai string — jumlahnya bisa.

   Run: node tests/compare-print.cjs [tab...] */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");
const TABS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["beranda", "teori", "lab", "indikator", "video", "data", "kuis", "lkpd"];

const Q = `(function(){
  const norm = (s) => String(s == null ? "" : s).replace(/\\s+/g, " ").trim();
  const vis = Array.prototype.filter.call(
    document.querySelectorAll("section.section"),
    (s) => getComputedStyle(s).display !== "none"
  ).map((s) => s.id);
  const note = document.querySelector(".lkpd-auto-note");
  const sheet = document.getElementById("lkpd-container");
  return JSON.stringify({
    visible: vis.join(","),
    /* innerText mengikuti media yang sedang di-emulasi: teks section lain
       yang display:none tidak masuk, jadi ini sekaligus bukti F-A. */
    bodyText: norm(document.body.innerText),
    sheetText: norm(sheet ? sheet.innerText : null),
    lkpdRows: document.querySelectorAll("#lkpd-tbody tr").length,
    lkpdCells: document.querySelectorAll("#lkpd-tbody td").length,
    autoNoteDisplay: note ? getComputedStyle(note).display : "TIADA",
    firstRow: norm((document.querySelector("#lkpd-tbody tr") || {}).innerText),
  });
})()`;

function pdfStructure(buf) {
  const s = buf.toString("latin1");
  const pages = Number((s.match(/\/Type\s*\/Pages[^>]*?\/Count\s+(\d+)/s) || [])[1] || 0);
  let i = 0, tj = 0, rect = 0, streams = 0;
  while ((i = s.indexOf("stream", i)) !== -1) {
    let start = i + 6;
    if (s[start] === "\r") start++;
    if (s[start] === "\n") start++;
    const end = s.indexOf("endstream", start);
    if (end === -1) break;
    try {
      const txt = zlib.inflateSync(buf.subarray(start, end)).toString("latin1");
      streams++;
      tj += (txt.match(/Tj\b/g) || []).length;
      rect += (txt.match(/\bre\b/g) || []).length;
    } catch {
      /* bukan stream flate (font subset / gambar) */
    }
    i = end + 9;
  }
  return { pages, tj, rect, streams, bytes: buf.length };
}

function printProbe(url, port, tab, seed) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlprint-"));
  const pdf = path.join(dir, "out.pdf");
  const out = path.join(dir, "q.json");
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_LANG: "id", VL_THEME: "light", VL_TAB: tab, VL_SEED: seed,
        VL_SETTLE: "1800", VL_PRINT: "1", VL_PDF: pdf, VL_Q: Q, VL_OUT: out,
        VL_PROFILE: path.join(dir, "chrome"),
      },
      stdio: ["ignore", "inherit", "inherit"],
      maxBuffer: 1 << 26,
    });
    const dom = JSON.parse(fs.readFileSync(out, "utf8"));
    if (typeof dom === "string") throw new Error("probe mengembalikan string: " + dom.slice(0, 200));
    return { dom, pdf: pdfStructure(fs.readFileSync(pdf)) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

const SEED = process.env.VL_SEED ?? "tests/fixtures/demo-rows.json";
let beda = 0;
const vanBodies = new Map();

for (const tab of TABS) {
  const a = printProbe(VANILLA, 9451, tab, SEED);
  const b = printProbe(REACT, 9452, tab, SEED);
  vanBodies.set(tab, a.dom.bodyText);

  const masalah = [];
  if (a.dom.visible !== "section-lkpd") masalah.push(`oracle mencetak section ${a.dom.visible || "(kosong!"}`);
  if (b.dom.visible !== "section-lkpd") masalah.push(`react mencetak section ${b.dom.visible || "(kosong!"}`);
  for (const k of ["visible", "lkpdRows", "lkpdCells", "autoNoteDisplay", "firstRow"]) {
    if (String(a.dom[k]) !== String(b.dom[k])) masalah.push(`${k}: ${a.dom[k]} vs ${b.dom[k]}`);
  }
  if (a.dom.bodyText !== b.dom.bodyText) {
    masalah.push(`teks cetak beda (${a.dom.bodyText.length} vs ${b.dom.bodyText.length} char)`);
    let i = 0;
    while (i < Math.min(a.dom.bodyText.length, b.dom.bodyText.length) && a.dom.bodyText[i] === b.dom.bodyText[i]) i++;
    masalah.push(`  sejak ${i}: vanilla=${JSON.stringify(a.dom.bodyText.slice(i, i + 80))} react=${JSON.stringify(b.dom.bodyText.slice(i, i + 80))}`);
  }
  for (const k of ["pages", "tj", "rect"]) {
    if (a.pdf[k] !== b.pdf[k]) masalah.push(`pdf ${k}: ${a.pdf[k]} vs ${b.pdf[k]}`);
  }
  if (!a.dom.bodyText) masalah.push("bodyText oracle kosong — tes ini jadi vacuous");

  if (masalah.length) {
    beda++;
    console.log(`BEDA  ${tab}: ${masalah.join("; ")}`);
  } else {
    console.log(`ok    ${tab.padEnd(10)} ${a.pdf.pages} hal · ${a.pdf.tj} teks · ${a.pdf.rect} kotak · ${a.dom.bodyText.length} char · ${a.dom.lkpdRows} baris tabel`);
  }
}

/* Bukti F-A yang sesungguhnya: teks cetak dari kedelapan tab harus SAMA.
   Kalau React me-unmount section yang tidak aktif, tab lain menghasilkan
   teks lebih pendek (atau kosong) dan ini jatuh. */
const uniq = [...new Set([...vanBodies.values()])];
console.log(`\n${TABS.length} tab dicetak dari dua origin, ${beda} berbeda.`);
if (uniq.length === 1) {
  console.log(`Teks cetak identik dari semua tab (${uniq[0].length} char) — F-A terjaga.`);
} else {
  console.log(`F-A LANGGAR: teks cetak berbeda antar tab (${uniq.length} varian):`);
  for (const [t, x] of vanBodies) console.log(`   ${t.padEnd(10)} ${x.length} char`);
}
process.exit(beda || uniq.length !== 1 ? 1 : 0);
