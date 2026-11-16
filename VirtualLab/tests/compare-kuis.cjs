/* compare-kuis.cjs — gerbang M6: mesin kuis harus BERPERILAKU sama.

   compare-dom hanya membuktikan 185 node sama saat diam. Yang dibandingkan di
   sini: progress (teks + aria-valuenow + lebar bar), kelas per soal dan per
   opsi (selected/correct/wrong), munculnya penjelasan, baris nilai + pesan
   kategori, label tombol, dan — penting — KAPAN confirm() dipanggil serta
   APA hasil confirm() lakukan.

   confirm() ditimpa dan rekaman pemanggilannya ikut dibandingkan, karena dua
   jalur vanilla bergantung padanya: menilai dengan soal kosong (harus bisa
   BATAL) dan tombol "Ulangi" yang warisi listener submit (dialog muncul lagi
   dan hasilnya diabaikan). Keduanya adalah perilaku, bukan gaya.

   PERHATIAN PENULISAN: OBSERVE disisipkan ke dalam template literal di file
   ini, jadi tanda backtick di dalamnya (termasuk di komentar) menutup string
   lebih awal dan meledak saat require — pakai kutip biasa. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const OBSERVE = `(function(){
  function text(id){const e=document.getElementById(id);return e?e.textContent.replace(/\\s+/g," ").trim():"-";}
  function cls(sel){const e=document.querySelector(sel);return e?(e.className||"").replace(/\\s+/g," ").trim():"-";}
  const track=document.querySelector(".quiz-progress");
  const bar=document.getElementById("quiz-progress-bar");
  /* Lebar bar dibaca dari STYLE INLINE, bukan computed: aturannya punya
     "transition: width .35s", jadi computed style adalah nilai TENGAH
     animasi dan berbeda puluhan px tergantung kapan kita membaca.
     Spesellingnya dinormalisasi ke pecahan yang digambar: vanilla tidak
     pernah menulis width saat diam (updateProgress baru jalan saat memilih),
     sementara CSS sudah memberi width:0 — "kosong" dan "0%" adalah hal yang
     sama bagi pembaca, jadi keduanya dinormalisasi ke "0". */
  const barFrac=(function(){
    if(!bar||!bar.style) return "-";
    const w=bar.style.width;
    if(w==="") return "0";
    const n=parseFloat(w);
    return isNaN(n)||n===0 ? "0" : w;
  })();
  const cards=Array.prototype.map.call(document.querySelectorAll(".quiz-question"),(c)=>
    (c.dataset.q||"?")+":"+(c.className||"").replace(/\\s+/g," ").trim()
    +"["+Array.prototype.map.call(c.querySelectorAll(".quiz-option"),(o)=>
      (o.dataset.o||"?")+":"+(o.className||"").replace(/quiz-option ?/,"")).join(",")+"]"
    +"expl:"+(function(){const e=c.querySelector(".quiz-explanation");
      return e?(e.className||"")+"|"+e.textContent.replace(/\\s+/g," ").trim().slice(0,40):"-";})());
  const score=document.getElementById("quiz-score");
  return JSON.stringify({
    total: document.querySelectorAll(".quiz-question").length,
    progress: text("quiz-progress-text"),
    valuenow: track?track.getAttribute("aria-valuenow"):"-",
    valuemax: track?track.getAttribute("aria-valuemax"):"-",
    barWidth: barFrac,
    submitLabel: text("quiz-submit"),
    scoreText: score?score.textContent.replace(/\\s+/g," ").trim():"-",
    scoreCls: cls("#quiz-score"),
    cards: cards.join(" // ")
  });
})()`;

function run(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlkuis-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=()=>{const s=JSON.parse(${OBSERVE}); s.confirms=recam.join(";"); hasil.push(s);};
    let jawab=true; const recam=[];
    window.confirm=(m)=>{recam.push(m); return jawab;};
    const jawabSoal=(q,o)=>document.querySelector('.quiz-question[data-q="'+q+'"] .quiz-option[data-o="'+o+'"]').click();
    const submit=()=>document.getElementById("quiz-submit").click();
    const jumlah=()=>document.querySelectorAll(".quiz-question").length;

    read();                                   // 0. diam
    jawabSoal(0,1); jawabSoal(1,0); await sleep(120); read();   // 1. dua soal terjawab
    /* 2. nilai dengan soal kosong + BATAL → tidak boleh menilai apa pun */
    jawab=false; recam.length=0; submit(); await sleep(150); read();
    /* 3. nilai dengan soal kosong + SETUJU → menilai, yang kosong jadi salah */
    jawab=true; recam.length=0; submit(); await sleep(200); read();
    /* 4. ulangi dari keadaan sebagian: dialog muncul lagi, hasil diabaikan */
    recam.length=0; submit(); await sleep(200); read();
    /* 5. jawab SEMUA soal → submit tidak boleh memanggil confirm sama sekali */
    for(let q=0;q<jumlah();q++) jawabSoal(q,0);
    await sleep(150); recam.length=0; submit(); await sleep(200); read();
    /* 6. ubah jawaban setelah dinilai: tidak boleh bergerak (state.submitted) */
    jawabSoal(0,2); await sleep(150); read();
    /* 7. ulangi dari keadaan lengkap: tanpa dialog, kembali segar */
    recam.length=0; submit(); await sleep(200); read();
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "kuis", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800",
        VL_Q: script, VL_OUT: out, VL_PROFILE: path.join(dir, "chrome"),
      },
      stdio: ["ignore", "inherit", "inherit"],
      maxBuffer: 1 << 26,
    });
    const raw = fs.readFileSync(out, "utf8");
    if (raw.startsWith("THROW")) throw new Error(raw.slice(0, 400));
    return JSON.parse(raw);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

const LABELS = ["diam", "2 soal terjawab", "nilai + BATAL", "nilai + SETUJU",
  "ulangi (sebagian)", "nilai semua (tanpa dialog)", "ubah jawaban setelah dinilai",
  "ulangi (lengkap)"];

const a = run(VANILLA, 9481);
const b = run(REACT, 9482);

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])];
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${LABELS[i]}  n=${snap.progress} btn="${snap.submitLabel}" dialog="${snap.confirms}"${snap.scoreText !== "-" ? " nilai=\"" + snap.scoreText + "\"" : ""}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${LABELS[i]}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 260))} react=${JSON.stringify(String(other[k]).slice(0, 260))}`);
});

/* Anti-vacuous: langkah 2 dan 4 HANYA berarti kalau dialognya benar-benar
   diminta di kedua origin; langkah 5 hanya berarti kalau memang TIDAK diminta. */
if (!a[2].confirms || !b[2].confirms) {
  console.log("GAGAL  langkah 'nilai + BATAL' tidak memicu confirm di salah satu origin — jalur pembatalan tidak diuji");
  beda++;
}
if (a[5].confirms || b[5].confirms) {
  console.log("GAGAL  submit dengan semua soal terjawab tetap memanggil confirm — langkah 5 tidak menguji jalur bebas dialog");
  beda++;
}

console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
