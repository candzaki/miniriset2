/* compare-dom.cjs — bandingkan pohon DOM tiap section React vs oracle vanilla.

   Generator markup cuma terbukti benar kalau strukturnya sama, bukan kalau
   "kelihatannya mirip". Yang dibandingkan: (1) tag + kelas + id + teks, per
   elemen, berurutan; (2) TEKS YANG DIGAMBAR (innerText) per baris — karena JSX
   diam-diam membuang spasi antar-elemen yang di HTML hanya berupa indentasi.
   Perbedaan pada wadah dinamis (theory-list, data-tbody, hero-swatches)
   diharapkan dan dicatat sebagai HARUS-DIISI, bukan sebagai kesalahan markup. */
const { execFileSync } = require("child_process");
const { diffLines } = require("diff");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PORT_BASE = Number(process.env.DOM_PORT || 9460);

/* Seed default: tanpa baris, tabel Data hanya kerangka (66 node) dan gate
   ini menyatakan "identik" tanpa membandingkan satu sel pun. Kosong tetap
   bisa diuji: VL_SEED="". */
const SEED = process.env.VL_SEED ?? "tests/fixtures/mixed-rows.json";

const SIG_EXPR = `(() => {
  const SKIP_TEXT = new Set(["", " "]);
  function norm(s) { return String(s || "").replace(/\\s+/g, " ").trim(); }
  /* Teks YANG DIGAMBAR: baris dipertahankan, spasi/tab dalam satu baris
     dirapatkan ke satu — persis yang dilakukan HTML pada indentasi sumber.
     Ini penangkap kelas bug generator markup: JSX membuang teks antar-elemen
     yang hanya berisi baris baru, jadi <strong>Catatan:</strong>\\n<span>Data…
     kehilangan spasinya dan halaman berbunyi "Catatan:Data…". Skenario itu
     TIDAK terlihat pada pohon (norm() di atas memang menormalkan whitespace)
     dan hanya terlihat sebagai lebar baris di compare-geometry. */
  function normRendered(s) {
    return String(s || "").split("\\n").map((baris) => baris.replace(/[ \\t]+/g, " ").trim()).filter((x) => x !== "").join("\\n");
  }
  function sig(el, depth, out) {
    const cs = norm(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className);
    const tag = el.tagName.toLowerCase();
    const id = el.id ? "#" + el.id : "";
    const own = norm(Array.prototype.filter.call(el.childNodes, (n) => n.nodeType === 3).map((n) => n.textContent).join(""));
    out.push("  ".repeat(depth) + tag + id + (cs ? "." + cs.split(" ").join(".") : "") + (own ? " :: " + own.slice(0, 60) : ""));
    for (const kid of el.children) sig(kid, depth + 1, out);
    return out;
  }
  const res = { tree: {}, text: {} };
  const semua = Array.prototype.slice.call(document.querySelectorAll("section.section"));
  /* innerText kosong untuk section tersembunyi (display:none), jadi semua
     section dibuka sebentar — pohon dan teks dibaca dalam keadaan tampil. */
  const dibuka = semua.filter((s) => !s.classList.contains("active"));
  dibuka.forEach((s) => s.classList.add("active"));
  for (const sec of semua) {
    const id = sec.id.replace("section-", "");
    res.tree[id] = sig(sec, 0, []).join("\\n");
    res.text[id] = normRendered(sec.innerText);
  }
  dibuka.forEach((s) => s.classList.remove("active"));
  return JSON.stringify(res);
})()`;

function capture(url, port) {
  const out = path.join(os.tmpdir(), "vl-dom-" + port + ".json");
  execFileSync("node", [path.join(__dirname, "cdp-eval.cjs")], {
    env: { ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
      /* Tanpa seed, tabel Data dan isi LKPD berada di keadaan kosong: gate
         ini pernah melaporkan "data: identik" untuk kerangka 66 node saja. */
      VL_SEED: SEED,
      VL_LANG: process.env.VL_LANG || "id", VL_THEME: "light", VL_Q: SIG_EXPR, VL_OUT: out },
    stdio: ["ignore", "inherit", "inherit"],
  });
  return JSON.parse(fs.readFileSync(out, "utf8"));
}

const van = capture(process.env.VANILLA_URL || "http://127.0.0.1:8080/", PORT_BASE);
const rea = capture(process.env.REACT_URL || "http://localhost:5173/", PORT_BASE + 1);

let bad = 0;
/* Filter per section (node tests/compare-dom.cjs teori kuis) supaya satu
   milestone bisa diiterasi tanpa menenggelamkan output section lain yang
   masih bolong. Penangkapannya tetap seluruh halaman — dua keberangkatan
   Chrome adalah bagian termahalnya, bukan laporannya. */
const HANYA = process.argv.slice(2).filter((a) => !a.includes("="));
const dijit = HANYA.length ? HANYA : null;
for (const id of Object.keys(van.tree)) {
  if (dijit && !dijit.includes(id)) continue;
  const a = van.tree[id], b = rea.tree?.[id] || "";
  const at = van.text?.[id] || "", bt = rea.text?.[id] || "";
  const parts = diffLines(a, b);
  const tparts = diffLines(at, bt);
  const removed = parts.filter((p) => p.removed).length;
  const added = parts.filter((p) => p.added).length;
  const selisihTeks = tparts.filter((p) => (p.added || p.removed) && p.value.trim()).length;
  console.log(`${id}: ${a.split("\n").length} node, ${at.split("\n").length} baris teks → ${removed || added || selisihTeks ? removed + " blok hilang / " + added + " blok tambahan" + (selisihTeks ? " / " + selisihTeks + " blok teks beda" : "") : "identik"}`);
  let kena = false;
  if (removed || added) {
    kena = true;
    for (const p of parts) {
      if (p.value.trim()) console.log((p.added ? "  + " : p.removed ? "  - " : "  · ") + p.value.trimEnd().replace(/\n/g, "\n    ").slice(0, 1400));
    }
  }
  if (selisihTeks) {
    kena = true;
    console.log("  TEKS DIGAMBAR BERBEDA:");
    for (const p of tparts) {
      if ((p.added || p.removed) && p.value.trim()) console.log((p.added ? "  + " : "  - ") + JSON.stringify(p.value.slice(0, 200)));
    }
  }
  /* Anti-vacuous: innerText kosong berarti section tidak benar-benar tampil
     saat dibaca — perbandingan teksnya tidak membuktikan apa pun. */
  if (at.length < 40) {
    kena = true;
    console.log(`  GAGAL  oracle hanya menghasilkan ${at.length} karakter teks untuk ${id} — perbandingan teks section ini vacuous`);
  }
  if (kena) bad++;
}
console.log(bad ? `\n${bad} section berbeda.` : "\nSemua section identik secara struktural dan teksnya sama saat digambar.");
process.exit(bad ? 1 : 0);
