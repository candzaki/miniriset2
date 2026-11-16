/* compare-geometry.cjs — paritas GEOMETRI di layar, bukan hanya struktur DOM.

   compare-dom cocok bila dua pohon sama; compare-charts hanya melihat piksel
   kanvas; compare-print mengukur lembar cetak. Ketiganya bisa hijau sementara
   tabel di layar melebar 40px, judul kehilangan margin, atau kartu turun satu
   baris — persis cara bug preflight (@layer + `*{margin:0}`) lolos selama
   beberapa milestone. Gate ini membandingkan KOORDINAT setiap elemen yang
   benar-benar digambar di dalam section aktif.

   Semua section dibandingkan (default di bawah, urutan sama dengan nav): sejak M6
   kedelapan section klaim identik secara DOM, jadi tidak ada lagi alasan
   menyisakan yang "masih bolong" — justru section yang baru diisi (teori,
   indikator, video, kuis, beranda) yang paling mungkin membawa regression
   turunan CSS seperti bug preflight itu. Indeks array dipakai sebagai pasangan,
   jadi bila jumlah box berbeda tes gagal sebelum membandingkan angka.

   prefers-reduced-motion direduksi lewat VL_MOTION: reveal dan countUp mengubah
   transform/opasitas selama ratusan ms, jadi tanpa reduksi dua origin bisa beda
   puluhan piksel hanya karena KAPAN kita membaca. Bahasa dibiarakan "id" —
   terjemahan mengubah panjang teks dan itu tugas tes i18n, bukan tugas ini. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const SECTIONS = process.argv.slice(2).filter((a) => !a.includes("="));
const sections = SECTIONS.length
  ? SECTIONS
  : ["beranda", "teori", "lab", "indikator", "video", "data", "kuis", "lkpd"];
const THEMES = (process.env.GEOM_THEMES || "light,dark").split(",");
const WIDTHS = (process.env.GEOM_WIDTHS || "1440x900,390x844").split(",");
const SEED = process.env.GEOM_SEED || "tests/fixtures/mixed-rows.json";

/* Box relatif terhadap sudut section (bukan viewport) supaya posisi halaman,
   scroll, dan tinggi header di atasnya tidak ikut dibandingkan. */
const Q = `(function(){
  function sig(e){
    const cs=getComputedStyle(e);
    return [e.tagName.toLowerCase(),
            e.id?"#"+e.id:"",
            (e.className&&typeof e.className==="string")?"."+e.className.trim().split(/\\s+/).join("."):"",
            Math.round(e._l),Math.round(e._t),Math.round(e._w),Math.round(e._h),
            cs.display,cs.fontSize,cs.lineHeight].join("");
  }
  const s=document.querySelector(".section.active");
  if(!s) return "TIDAK_ADA_SECTION_AKTIF";
  const R=s.getBoundingClientRect();
  const out=[];
  s.querySelectorAll("*").forEach(function(e){
    const r=e.getBoundingClientRect();
    e._l=r.left-R.left; e._t=r.top-R.top; e._w=r.width; e._h=r.height;
    /* Hanya yang benar-benar punya ukuran: display:none dan elemen nol
       sudah menjadi urusan compare-dom. */
    if(r.width>0.5 && r.height>0.5) out.push(sig(e));
  });
  return JSON.stringify({
    tinggi:Math.round(R.height), lebar:Math.round(R.width),
    jumlah:out.length, box:out.join("\\n")
  });
})()`;

function run(url, port, section, w, h, theme) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlgeo-"));
  const out = path.join(dir, "o.json");
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: w, VL_H: h,
        VL_TAB: section, VL_THEME: theme, VL_SEED: SEED, VL_MOTION: "reduce",
        VL_SETTLE: "2200", VL_Q: Q, VL_OUT: out, VL_PROFILE: path.join(dir, "chrome"),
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

let beda = 0, jumlah = 0;
for (const section of sections) {
  for (const size of WIDTHS) {
    const [w, h] = size.split("x");
    for (const theme of THEMES) {
      const a = run(VANILLA, 9451, section, w, h, theme);
      const b = run(REACT, 9452, section, w, h, theme);
      jumlah++;
      if (a.tinggi === undefined) {
        console.log(`BEDA  ${section} @${size} ${theme}: probe gagal — vanilla=${JSON.stringify(a).slice(0, 80)} react=${JSON.stringify(b).slice(0, 80)}`);
        beda++;
        continue;
      }
      /* Boleh jadi DOM sama tetapi jumlah box yang DIGAMBAR berbeda (mis. satu
         elemen kehilangan tinggi → ikut tersaring). Itu perbedaan, bukan error. */
      if (a.jumlah !== b.jumlah) {
        console.log(`BEDA  ${section} @${size} ${theme}: elemen tergambar vanilla=${a.jumlah} react=${b.jumlah} (inggi ${a.tinggi} vs ${b.tinggi})`);
        const A = a.box.split("\n"), B = b.box.split("\n");
        for (let i = 0; i < Math.max(A.length, B.length); i++) {
          if (A[i] === B[i]) continue;
          console.log(`        [${i}] vanilla=${A[i] || "-"}\n             react  =${B[i] || "-"}`);
          if (i > 5) { console.log("        … (sisa dipotong)"); break; }
        }
        beda++;
        continue;
      }
      const A = a.box.split("\n"), B = b.box.split("\n");
      const salah = [];
      for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) salah.push(i);
      if (!salah.length) {
        console.log(`ok    ${section} @${w}x${h} ${theme}  ${a.jumlah} box · tinggi ${a.tinggi}px`);
        continue;
      }
      beda++;
      console.log(`BEDA  ${section} @${w}x${h} ${theme}: ${salah.length}/${A.length} box berbeda, tinggi ${a.tinggi} vs ${b.tinggi}`);
      for (const i of salah.slice(0, 8)) {
        console.log(`        [${i}] vanilla=${A[i]}\n             react  =${B[i]}`);
      }
      if (salah.length > 8) console.log(`        … ${salah.length - 8} lagi`);
    }
  }
}

console.log(`\n${jumlah} kasus dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
