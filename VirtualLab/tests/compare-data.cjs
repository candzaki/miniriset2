/* compare-data.cjs — gerbang M5: tab Data + lembar LKPD terhadap :8080.

   Dua skenario, masing-masing dijalankan di kedua origin dan dibandingkan
   tangkapan demi tangkapan:
     A  kosong → isi LKPD (tabel kosong + pesan peringatan) → muat demo →
        ekspor CSV → toast ekspor
     B  2 baris guru → muat demo (HARUS digabung, bukan ditimpa) → kosongkan
        ditolak → kosongkan diterima → hapus baris → ekspor CSV → toast ekspor
        → jalankan+simpan dari tab Lab (menandai .row-in di tabel yang tidak
        terlihat) → tekan "Isi LKPD" dari tab Lab
   Langkah isi LKPD diuji dari DUA keadaan: tabel kosong (pesan berbeda) dan
   saat section-nya tersembunyi (tombolnya di vanilla terikat di document).
   Toast dibaca SETELAH grabCSV dan SETELAH klik: tanpa read() sesudahnya,
   langkah itu menutup skenario dan notifikasinya tidak pernah dibandingkan.

   CSV dibandingkan ISI ASLINYA, byte untuk byte: BOM, pemisah CRLF, urutan
   header, dan quoting cell(). Blob ditangkap lewat URL.createObjectURL dan
   klik anchor dibuang, jadi tidak ada berkas yang benar-benar terunduh.
   Perintah: node tests/compare-data.cjs */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OBSERVE = `(function(){
  function text(sel){const e=document.querySelector(sel);return e?e.textContent.replace(/\\s+/g," ").trim():"-";}
  function cls(sel){const e=document.querySelector(sel);return e?(e.className||"").replace(/\\s+/g," ").trim():"-";}
  function disabled(id){const e=document.getElementById(id);return e?String(e.disabled):"-";}
  function rowText(i){const tr=document.querySelectorAll("#data-tbody tr")[i];
    return tr?Array.prototype.map.call(tr.children,(td)=>td.textContent.trim()).join("|"):"-";}
  let stored="-", keys="-";
  try{const j=JSON.parse(localStorage.getItem("vl-secang-data")||"[]");
    stored=String(j.length); keys=j.map((r)=>r.temp+"/"+r.solvent+"/"+r.ratio).join(" ");}catch(e){stored="RAUS";}
  return JSON.stringify({
    tableCls: cls("#data-table"), emptyCls: cls("#data-empty"),
    rowCount: document.querySelectorAll("#data-tbody tr").length,
    flashRows: document.querySelectorAll("#data-tbody tr.row-in").length,
    statsCls: cls("#data-stats"), statsText: text("#data-stats"),
    optCls: cls("#data-opt"), optText: text("#data-opt"),
    exportDisabled: disabled("btn-export-csv"), clearDisabled: disabled("btn-clear-data"),
    firstRow: rowText(0), lastRow: rowText(document.querySelectorAll("#data-tbody tr").length-1),
    storedCount: stored, storedKeys: keys,
    /* LKPD selalu ter-mount (F-A) jadi tabelnya bisa dibaca dari tab mana pun. */
    lkpdRows: document.querySelectorAll("#lkpd-tbody tr").length,
    lkpdCells: document.querySelectorAll("#lkpd-tbody td").length,
    lkpdFirst: (function(){const tr=document.querySelector("#lkpd-tbody tr");
      return tr?Array.prototype.map.call(tr.children,(td)=>td.textContent.trim()+"#"+(td.firstChild&&td.firstChild.className||"")).join("|"):"-";})(),
    toast: Array.prototype.map.call(document.querySelectorAll(".toast"),(n)=>n.textContent.trim()+"["+n.className+"]").join("|")
  });
})()`;

function run(url, port, seedFile, steps, label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vldata-"));
  const out = path.join(dir, "snap.json");
  const script = `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const hasil = [];
    const read = () => hasil.push(JSON.parse(${OBSERVE}));
    /* confirm() asli ditimpa: vanilla lebih dulu memeriksa hasil dialognya
       (js/main.js:832), jadi kedua jawaban — tolak dan terima — ikut diuji. */
    let answer = true; const calls = [];
    window.confirm = (m) => { calls.push(m); return answer; };
    const grabCSV = async () => {
      let blob = null, name = null, type = null;
      const origURL = URL.createObjectURL, origClick = HTMLAnchorElement.prototype.click;
      URL.createObjectURL = (b) => { blob = b; type = b.type; return "blob:capture"; };
      HTMLAnchorElement.prototype.click = function () { name = this.download; };
      try { document.getElementById("btn-export-csv").click(); }
      finally { URL.createObjectURL = origURL; HTMLAnchorElement.prototype.click = origClick; }
      const text = blob ? await blob.text() : null;
      hasil.push({ kind: "csv", name, type, bytes: text === null ? null : text.length, text, confirms: calls.splice(0).join(";") });
    };
    ${steps}
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_LANG: "id", VL_THEME: "light", VL_TAB: "data", VL_SEED: seedFile,
        VL_SETTLE: "1800", VL_Q: script, VL_OUT: out, VL_PROFILE: path.join(dir, "chrome"),
      },
      stdio: ["ignore", "inherit", "inherit"],
      maxBuffer: 1 << 26,
    });
    const raw = fs.readFileSync(out, "utf8");
    if (raw.startsWith("THROW")) throw new Error(raw.slice(0, 500));
    return JSON.parse(raw);
  } catch (e) {
    console.log(`   ${label} GAGAL: ${String(e.message).slice(0, 300)}`);
    throw e;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

const A = `
    read();                                                                    // A0 kosong
    /* Isi LKPD saat catatan kosong: vanilla TETAP mengisi tabel (baris kosong)
       dan memberi tahu dengan pesan peringatan — dua-duanya harus sama. */
    document.getElementById("btn-fill-lkpd").click(); await sleep(250); read();   // A1
    document.getElementById("btn-empty-demo").click(); await sleep(300); read();  // A2 muat dari keadaan kosong
    await grabCSV();                                                           // A3 ekspor 5 baris
    await sleep(250); read();                                                  // A4 toast "diekspor"
`;

const B = `
    read();                                                                    // B0 2 baris guru
    document.getElementById("btn-load-demo").click(); await sleep(300); read();   // B1 demo DIGABUNG
    answer = false; document.getElementById("btn-clear-data").click(); await sleep(250); read();  // B2 batal
    answer = true;  document.getElementById("btn-clear-data").click(); await sleep(250); read();  // B3 kosongkan
    document.getElementById("btn-load-demo").click(); await sleep(300);
    document.querySelectorAll("#data-tbody .del-btn")[0].click(); await sleep(300); read();       // B4 hapus baris pertama
    await grabCSV();                                                           // B5 ekspor 6 baris
    await sleep(250); read();                                                  // B6 toast "diekspor"
    /* Simpan dari tab Lab sementara tabelnya tersembunyi: pita .row-in dan
       barisnya harus tetap masuk — ini juga membuktikan F-A. */
    document.getElementById("tab-lab") ? document.getElementById("tab-lab").click()
      : document.querySelector('.nav-btn[data-section="lab"]').click();
    await sleep(500);
    { const el = document.getElementById("temp-range");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "45");
      el.dispatchEvent(new Event("input", { bubbles: true })); }
    document.querySelector('input[name="ratio"][value="1:20"]').click(); await sleep(150);
    document.getElementById("btn-run").click(); await sleep(2600);
    document.getElementById("btn-save").click(); await sleep(400); read();     // B7 baris baru + pita
    /* B8: tombol Isi ditekan dari tab Lab (section-nya tersembunyi). Vanilla
       mengikatnya di document, jadi harus tetap bekerja dan mengisi tabel
       dari catatan yang tersimpan — termasuk nilai dari run terakhir. */
    document.getElementById("btn-fill-lkpd").click(); await sleep(250); read();
`;

const LABELS = {
  A: ["kosong", "isi LKPD saat kosong", "muat demo", "ekspor CSV", "toast ekspor"],
  B: ["2 baris guru", "gabung demo", "batal kosongkan", "kosongkan", "hapus baris", "ekspor CSV",
    "toast ekspor", "simpan dari Lab", "isi LKPD dari Lab"],
};

function describe(s) {
  return s.kind === "csv"
    ? `csv:${s.name}/${s.bytes}B`
    : `${s.rowCount} baris, lkpd ${s.lkpdRows}, pita .row-in ${s.flashRows}` +
      (s.toast ? `, toast "${s.toast}"` : "");
}

/* Langkah yang hanya berarti bila notifikasinya memang muncul: tanpa penjaga
   ini, "toast identik" juga tercetak ketika KEDUA origin tidak punya toast
   sama sekali — vacuous, persis kegagalan tes countUp di compare-lab. */
const MUST_TOAST = ["A1", "A4", "B3", "B4", "B6", "B8"];

let beda = 0;
for (const [name, seed, steps] of [["A", "", A], ["B", "tests/fixtures/two-rows.json", B]]) {
  const a = run(VANILLA, 9441, seed, steps, name + "/vanilla");
  const b = run(REACT, 9442, seed, steps, name + "/react");
  a.forEach((snap, i) => {
    const other = b[i] || {};
    const tag = name + i;
    const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])];
    const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
    if (MUST_TOAST.includes(tag) && !(snap.toast || "").length && !(other.toast || "").length) {
      beda++;
      console.log(`BEDA  ${tag} ${LABELS[name][i]}: tidak ada toast di kedua origin — langkah ini tidak menguji apa pun`);
      return;
    }
    if (!diffs.length) {
      console.log(`ok    ${tag} ${LABELS[name][i]}  (${describe(snap)})`);
      return;
    }
    beda++;
    console.log(`BEDA  ${tag} ${LABELS[name][i]}`);
    for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 220))} react=${JSON.stringify(String(other[k]).slice(0, 220))}`);
  });
}

console.log(`\n${beda ? beda + " keadaan berbeda." : "Semua keadaan tab Data + LKPD identik dengan oracle."}`);
process.exit(beda ? 1 : 0);
