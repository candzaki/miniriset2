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
/* Deviasi teks yang DISETUJUI, bukan yang ditoleransi diam-diam.
   Molekul React adalah geometri brazilein asli dari PubChem (lihat
   components/Molecule3D.tsx), bukan 11 titik stylized oracle — jadi judul
   kartu dan petunjuk interaksinya MEMANG harus berbeda: vanilla menulis
   "gerakkan kursor" padahal modelnya hanya berputar sendiri, React-nya
   diseret. Keduanya dicatat di sini, dan tiap entri wajib terpakai: kalau
   string di salah satu sisi berubah, gate di bawah menjerit (KADUAWERSA),
   jadi daftar ini tidak bisa menua menjadi selimut untuk perbedaan lain.
   Pencocokan case-insensitive karena innerText memakai text-transform CSS
   (h4 kartu dicetak KAPITAL) sedangkan pohon membaca textContent. */
const DEVIASI = [
  { section: "video", van: "model 3d molekul (ilustrasi)", rea: "model 3d molekul brazilein" },
  { section: "video", van: "gerakkan kursor di atasnya", rea: "pubchem cid 6453902" },
].map((d, i) => ({ ...d, i, van: d.van.toLowerCase(), rea: d.rea.toLowerCase() }));

/* Diff per baris (bukan per blok) supaya deviasi bisa dibatalkan satu-satu;
   sisanya tetap utuh seperti laporan sebelumnya. */
function bedaBaris(x, y, id) {
  const kena = [];
  const baris = [];
  for (const p of diffLines(x, y)) {
    for (const value of p.value.split("\n")) {
      if (!value.trim()) continue;
      const d = DEVIASI.find((k) => k.section === id && (
        (p.added && value.toLowerCase().includes(k.rea)) ||
        (p.removed && value.toLowerCase().includes(k.van))
      ));
      if (d) {
        const t = (kena[d.i] = kena[d.i] || { van: 0, rea: 0 });
        p.added ? t.rea++ : t.van++;
        continue;
      }
      baris.push({ added: !!p.added, removed: !!p.removed, value });
    }
  }
  return { baris, kena };
}

const HANYA = process.argv.slice(2).filter((a) => !a.includes("="));
const dijit = HANYA.length ? HANYA : null;
const deviasi = new Map();
const dilewati = new Set();
for (const id of Object.keys(van.tree)) {
  if (dijit && !dijit.includes(id)) continue;
  const a = van.tree[id], b = rea.tree?.[id] || "";
  const at = van.text?.[id] || "", bt = rea.text?.[id] || "";
  const T = bedaBaris(a, b, id);
  const X = bedaBaris(at, bt, id);
  const parts = T.baris;
  const tparts = X.baris;
  const removed = parts.filter((p) => p.removed).length;
  const added = parts.filter((p) => p.added).length;
  const selisihTeks = tparts.filter((p) => (p.added || p.removed) && p.value.trim()).length;
  for (const k of [T.kena, X.kena]) {
    for (const i of Object.keys(k)) {
      const t = deviasi.get(Number(i)) || { van: 0, rea: 0 };
      t.van += k[i].van; t.rea += k[i].rea;
      deviasi.set(Number(i), t);
    }
  }
  dilewati.add(id);
  console.log(`${id}: ${a.split("\n").length} node, ${at.split("\n").length} baris teks → ${removed || added || selisihTeks ? removed + " baris hilang / " + added + " baris tambahan" + (selisihTeks ? " / " + selisihTeks + " baris teks beda" : "") : "identik"}`);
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
/* Deviasi tercatat harus benar-benar terjadi, dua arah: kalau salah satu
   stringnya tidak muncul, entri ini sudah menua (atau dipakai untuk menutupi
   perubahan lain) dan tidak boleh lagi membebaskan apa pun. */
for (const d of DEVIASI) {
  if (!dilewati.has(d.section)) continue;
  const t = deviasi.get(d.i);
  if (!t || !t.van || !t.rea) {
    console.log(`GAGAL  deviasi "${d.van}" → "${d.rea}" di ${d.section} tidak terpakai dua arah (${t ? `vanilla ${t.van}, react ${t.rea}` : "tidak muncul sama sekali"}) — perbarui entri atau perbaiki sumbernya`);
    bad++;
  } else {
    console.log(`deviasi tercatat  ${d.section}: "${d.van}" → "${d.rea}" (${t.van + t.rea} baris)`);
  }
}
console.log(bad ? `\n${bad} section berbeda.` : "\nSemua section identik secara struktural dan teksnya sama saat digambar.");
process.exit(bad ? 1 : 0);
