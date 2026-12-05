/* compare-charts.cjs — gerbang visual M3: kanvas React harus menghasilkan
   gambar yang sama dengan oracle vanilla.

   Yang dibandingkan bukan berkas PNG (anti-aliasing + urutan font terlalu
   mudah berubah), melainkan sidik jari tiap <canvas>, dua macam:
     · grid 24×12 proporsi piksel bertinta + luminans rata-rata → bentuk:
       kurva bergeser, hilang, atau salah skala langsung tertangkap;
     · rata-rata RGB piksel KROMATIK (selisih kanal > 40) → warna. Grid di atas
       TIDAK bisa menangkap ini — garis 2px di dalam sel ~40×25 px nyaris tidak
       menggeser rata-rata sel, dan itu terbukti: METRIC_COLORS ditukar
       #2e7d4f → #e0c23a semula lolos 30/30. Kisi, sumbu, dan teks selalu
       netral, jadi piksel kromatik murni garis deret + kotak legenda.

   Pada rendering yang cocok, nilai kromatik kedua origin SAMA PERSIS (bukan
   sekadar dalam toleransi), jadi ambangnya longgar tapi tenaganya penuh.

   Persiapan: dua origin harus hidup.
     cd VirtualLab.vanilla-backup && python3 -m http.server 8080   # oracle
     npx vite --port 5173                                          # React (dari folder ini)
   Catatan: data disuntik lewat localStorage (VL_SEED), BUKAN lewat tombol demo,
   karena LabStore vanilla memuat localStorage saat modulnya di-parse dan
  React baru memakai tokennya.

   Run: node tests/compare-charts.cjs [--only hero|data] */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const IDS = {
  hero: ["hero-spectrum"],
  data: ["chart-a", "chart-yield", "chart-ks", "chart-spectra"],
};
const TAB_OF = {
  "hero-spectrum": "beranda",
  "chart-a": "data",
  "chart-yield": "data",
  "chart-spectra": "data",
  "chart-ks": "data",
};

/* 390 ikut diperiksa karena cabang legenda pita dua kolom di multiSpectrum
   hanya hidup di kanvas sempit (cssW < 560, js/charts.js:344-347) — jalur yang
   justru paling mudah salah saat token warna berubah (F-B). */
const SIZES = [
  [1440, 900, ["id", "en"]],
  [390, 844, ["id"]],
];

/* Sidik jari satu canvas: untuk tiap sel dari grid 24×12, berapa banyak piksel
   yang bukan latar transparan dan berapa luminans rata-ratanya. */
function signature(ids) {
  const list = JSON.stringify(ids);
  return `(function(){
  function sig(c){
    if(!c) return {error:"MISSING"};
    const W=c.width, H=c.height;
    if(!W||!H) return {error:"KOSONG"};
    const d=c.getContext("2d").getImageData(0,0,W,H).data;
    const CX=24, CY=12, ink=new Array(CX*CY).fill(0), lum=new Array(CX*CY).fill(0), n=new Array(CX*CY).fill(0);
    let cr=0,cg=0,cb=0,cn=0;
    for(let y=0;y<H;y+=2){
      for(let x=0;x<W;x+=2){
        const i=(y*W+x)*4, a=d[i+3];
        const cell=Math.floor(y/H*CY)*CX+Math.floor(x/W*CX);
        n[cell]++;
        if(a>12){
          ink[cell]++;
          const R=d[i],G=d[i+1],B=d[i+2];
          lum[cell]+=0.2126*R+0.7152*G+0.0722*B;
          /* piksel "berwarna" = selisih kanal besar. Kisi, sumbu, dan teks
             selalu netral, jadi yang tertinggal di sini hanya garis deret dan
             kotak legenda — justru yang tidak terlihat oleh rata-rata. */
          const mx=Math.max(R,G,B), mn=Math.min(R,G,B);
          if(mx-mn>40&&mx>50){cr+=R;cg+=G;cb+=B;cn++;}
        }
      }
    }
    return {
      size:[W,H],
      ink:n.map((_,k)=>Math.round(ink[k]/Math.max(1,n[k])*255)),
      lum:n.map((_,k)=>Math.round(ink[k]?lum[k]/ink[k]:0)),
      total:d.reduce((acc,v,i)=>i%4===3&&v>12?acc+1:acc,0),
      chrom:cn?[Math.round(cr/cn),Math.round(cg/cn),Math.round(cb/cn),cn]:null
    };
  }
  return JSON.stringify(${list}.map(id=>[id,sig(document.getElementById(id))]));
})()`;
}

function probe(url, { size, theme, lang, tab, seedFile, ids }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlchart-"));
  const out = path.join(dir, "sig.json");
  try {
    execFileSync(
      process.execPath,
      [PROBE],
      {
        env: {
          ...process.env,
          VL_URL: url,
          VL_PORT: url === REACT ? "9411" : "9412",
          VL_THEME: theme,
          VL_LANG: lang,
          VL_TAB: tab,
          VL_SEED: seedFile || "",
          VL_W: String(size[0]),
          VL_H: String(size[1]),
          VL_SETTLE: "2200",
          VL_Q: signature(ids),
          VL_OUT: out,
          /* Satu profil per panggilan, dibuang lagi: profil Chrome yang
             dibiarkan menumpuk pernah membuat disk habis di tengah tes. */
          VL_PROFILE: path.join(dir, "chrome"),
        },
        stdio: ["ignore", "ignore", "inherit"],
        maxBuffer: 1 << 26,
      },
    );
    return JSON.parse(fs.readFileSync(out, "utf8"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

/* Toleransi: dua gambar yang sama persis selalu lolos (seluruh grid 1440 dan
   390, dua tema, dua bahasa, kosong dan berisi — 0 selisih). Gerbang ini
   TERBUKTI bisa gagal: mengubah aspect hero 2.35 → 2.0 dilaporkan sebagai
   "jumlah piksel bertinta berbeda 24%". Ambang longgar khusus untuk teks
   (jumlah tinta bergantung hinting) selama bentuknya tetap sama. */
const CHROM_CH = Number(process.env.CHROM_CH || 16);
const CHROM_N = Number(process.env.CHROM_N || 0.25);
function compare(a, b) {
  if (a.error || b.error) return [`error ${a.error || "?"} vs ${b.error || "?"}`];
  const masalah = [];
  if (String(a.size) !== String(b.size)) masalah.push(`ukuran backing ${a.size} vs ${b.size}`);

  let worstInk = 0,
    worstLum = 0,
    sumInk = 0;
  for (let i = 0; i < a.ink.length; i++) {
    const di = Math.abs(a.ink[i] - b.ink[i]);
    const dl = Math.abs(a.lum[i] - b.lum[i]);
    sumInk += di;
    if (di > worstInk) worstInk = di;
    if (di > 24 && dl > worstLum) worstLum = dl;
  }
  const cells = a.ink.length;
  if (worstInk > 60) masalah.push(`sel tinta paling beda ${worstInk}/255`);
  if (sumInk / cells > 3.5) masalah.push(`rata-rata selisih tinta ${(sumInk / cells).toFixed(2)}`);
  if (worstLum > 40) masalah.push(`luminans pada sel berisi kurva beda ${worstLum}`);
  /* Rata-rata luminans per sel TIDAK menangkap salah warna deret: garis 2px di
     dalam sel ~40x25 px hanya menggeser rata-ratanya beberapa tingkat — terbukti
     hijau #2e7d4f → kuning #e0c23a lolos semua ambang di atas. Jadi warna
     diperiksa langsung pada piksel kromatiknya. */
  const ca = a.chrom, cbs = b.chrom;
  if (!ca !== !cbs) masalah.push(`piksel berwarna ${ca ? ca[3] : 0} vs ${cbs ? cbs[3] : 0}`);
  else if (ca) {
    const dch = Math.max(Math.abs(ca[0] - cbs[0]), Math.abs(ca[1] - cbs[1]), Math.abs(ca[2] - cbs[2]));
    if (dch > CHROM_CH) masalah.push(`warna garis beda ${dch}/255 (rgb ${ca.slice(0,3)} vs ${cbs.slice(0,3)})`);
    const dr = Math.abs(ca[3] - cbs[3]) / Math.max(1, ca[3]);
    if (dr > CHROM_N) masalah.push(`luas berwarna beda ${(dr * 100).toFixed(0)}% (${ca[3]} vs ${cbs[3]})`);
    if (process.env.CHROM_REPORT) console.log(`   chrom ${ca.slice(0, 3)}x${ca[3]}  ${cbs.slice(0, 3)}x${cbs[3]}`);
  }
  const ratio = a.total ? Math.abs(a.total - b.total) / a.total : b.total ? 1 : 0;
  if (ratio > 0.03) masalah.push(`jumlah piksel bertinta berbeda ${(ratio * 100).toFixed(1)}%`);
  return masalah;
}

const only = (() => {
  const i = process.argv.indexOf("--only");
  return i >= 0 ? process.argv[i + 1] : null;
})();
const groups = only ? [only] : ["hero", "data"];
/* Seed BAKALI file kosong: tanpa baris, chart-a/yield/ks semuanya berada di
   keadaan "belum ada data" dan menggambar 471 px yang identik ketiganya —
   gate-nya hijau tanpa menguji bucketing, urutan suhu, dan warna per pelarut
   di useMetricSeries sama sekali. Kosong tetap bisa diuji: VL_SEED_FILE="". */
const seedFile = process.env.VL_SEED_FILE ?? "tests/fixtures/mixed-rows.json";

let gagal = 0,
  diperiksa = 0;
for (const group of groups) {
  for (const [w, h, langs] of SIZES) {
    for (const theme of ["light", "dark"]) {
      for (const lang of langs) {
        for (const tab of [...new Set(IDS[group].map((id) => TAB_OF[id]))]) {
          const ids = IDS[group].filter((id) => TAB_OF[id] === tab);
          const ctx = { size: [w, h], theme, lang, tab, seedFile, ids };
          const a = probe(VANILLA, ctx);
          const b = probe(REACT, ctx);
          for (const [id, sa] of a) {
            const sb = (b.find((x) => x[0] === id) || [])[1];
            diperiksa++;
            const label = `${w}px ${theme}/${lang}/${tab}`;
            const masalah = compare(sa, sb || { error: "TIDAK ADA" });
            if (masalah.length) {
              gagal++;
              console.log(`BEDA  ${id}  ${label}: ${masalah.join("; ")}`);
            } else {
              console.log(`ok    ${id}  ${label}  (${sa.total} px bertinta)`);
            }
          }
        }
      }
    }
  }
}
console.log(`\n${diperiksa} kanvas dibandingkan, ${gagal} berbeda.`);
process.exit(gagal ? 1 : 0);
