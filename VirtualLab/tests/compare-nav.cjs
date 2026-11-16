/* compare-nav.cjs — gerbang M6: navigasi harus BERPERILAKU sama, bukan cuma
   terlihat sama.

   Yang dibandingkan di tiap langkah: section mana yang .active, tombol nav mana
   yang .active, --tab-shift pada .app-main (menentukan arah slide masuk), dan
   window.scrollY. prefers-reduced-motion di-emulate (VL_MOTION=reduce) supaya
   semua scrollTo memakai "auto" — tanpa itu gulungan halus sedang berjalan saat
   kita membaca, dan hasilnya tergantung kecepatan mesin.

   Langkah 3 dan 6 adalah alasan gerbang ini ada: tautan peta situs dan tombol
   "kembali ke atas" hidup di footer, DI LUAR .section, jadi keduanya tetap bisa
   diklik saat pembaca sudah berada di section tujuan. Versi vanilla tidak punya
   jalur cepat untuk itu (js/main.js:783) — ia tetap menggulung ke atas. React
   pernah memendekkan langkah itu jadi "kalau section sama, diam", dan tidak ada
   gerbang lain yang bisa melihatnya: compare-dom hanya memotret keadaan diam.

   Anti-vacuous: setiap kali kita menguji "klik → kembali ke atas", scrollY
   SEBELUM klik wajib > 0 di kedua origin; kalau halaman ternyata tidak bisa
   digulir, kedua origin sama-sama melaporkan 0 dan gerbangnya lolos kosong. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const OBSERVE = `(function(){
  const main=document.querySelector(".app-main");
  const active=document.querySelector(".section.active");
  const navBtn=document.querySelector(".nav-btn.active");
  /* tombol aktif dibaca lewat dua bentuk yang ada di origin berbeda: vanilla
     menaruh identitas di data-section, React di id="tab-<sec>" */
  const navActive=navBtn?(navBtn.dataset.section||(navBtn.id||"").replace("tab-","")):"-";
  /* "" vs "0px": vanilla tidak pernah men-set --tab-shift sebelum navigasi
     pertama, React menulis 0px sejak awal. Keyframe membacanya lewat
     var(--tab-shift, 0px) sehingga keduanya berarti sama bagi renderer;
     dinormalisasi supaya yang dibandingkan nilainya, bukan cara menulisnya. */
  let shift=main?main.style.getPropertyValue("--tab-shift"):"-";
  if(shift==="") shift="0px";
  return JSON.stringify({
    active: active?active.id.replace("section-",""):"-",
    navActive: navActive,
    tabShift: shift,
    scrollY: Math.round(window.scrollY),
    leaving: document.querySelectorAll(".section.leaving").length,
    navCount: document.querySelectorAll(".nav-btn").length,
    gotoCount: document.querySelectorAll(".footer-nav .footer-link").length,
    topCount: document.querySelectorAll(".footer-top").length
  });
})()`;

function run(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlnav-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=(name)=>{const s=JSON.parse(${OBSERVE}); s.name=name; hasil.push(s);};
    /* Peta situs: urutan .footer-link sama persis di kedua origin (diikuti
       NAV_ORDER), dan di vanilla penanganannya datang dari [data-goto] sedangkan
       React dari onClick — jadi yang dicari kelasnya, bukan atributnya, supaya
       gerbang ini berlaku di kedua sisi tanpa salah satu lolos karena selektor
       yang kosong. */
    const ORDER=["beranda","teori","lab","indikator","video","data","kuis","lkpd"];
    const gotoBtn=(sec)=>document.querySelectorAll(".footer-nav .footer-link")[ORDER.indexOf(sec)];
    /* Tombol nav punya bentuk berbeda di dua origin (React id="tab-<sec>",
       vanilla data-section) — sama seperti fallback di cdp-eval.cjs:145. Kalau
       salah satu tidak ketemu, kita lapor nama langkahnya, bukan "null.click". */
    const navBtn=(sec)=>document.getElementById("tab-"+sec)||document.querySelector('.nav-btn[data-section="'+sec+'"]');
    const klik=(el,name)=>{ if(!el) throw new Error("pegangan tidak ditemukan: "+name); el.click(); };

    read("awal beranda");
    klik(navBtn("lkpd"),"nav lkpd"); await sleep(250); read("nav → lkpd");
    window.scrollTo(0, 1400); await sleep(120); read("lkpd menggulir 1400");
    klik(gotoBtn("lkpd"),"footer lkpd"); await sleep(250); read("footer → lkpd (section sama)");
    window.scrollTo(0, 1400); await sleep(120); read("lkpd menggulir lagi");
    klik(document.querySelector(".footer-top"),"kembali ke atas"); await sleep(250); read("tombol kembali ke atas");
    klik(gotoBtn("data"),"footer data"); await sleep(300); read("footer → data");
    klik(navBtn("beranda"),"nav beranda"); await sleep(300); read("nav → beranda (mundur)");
    window.scrollTo(0, 3000); await sleep(120); read("beranda menggulir");
    klik(gotoBtn("video"),"footer video"); await sleep(300); read("footer → video");
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800", VL_MOTION: "reduce",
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

const a = run(VANILLA, 9491);
const b = run(REACT, 9492);

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const name = snap.name || other.name || "#" + i;
  if (snap.gotoCount !== b[i]?.gotoCount || snap.topCount !== b[i]?.topCount || snap.navCount !== b[i]?.navCount) {
    console.log(`BEDA  ${name}  jumlah pegangan nav: vanilla nav=${snap.navCount} goto=${snap.gotoCount} top=${snap.topCount} | react nav=${other.navCount} goto=${other.gotoCount} top=${other.topCount}`);
    beda++;
    return;
  }
  const keys = ["active", "navActive", "tabShift", "scrollY", "leaving"];
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${name}  active=${snap.active} nav=${snap.navActive} shift=${snap.tabShift} y=${snap.scrollY}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${name}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(snap[k])} react=${JSON.stringify(other[k])}`);
});

/* Anti-vacuous: tiga langkah "kembali ke atas" hanya berarti kalau halaman
   memang sedang tergulir sebelum klik, dan hasilnya memang 0 sesudahnya. */
const SCROLL_PAIRS = [
  ["lkpd menggulir 1400", "lkpd (section sama)"],
  ["lkpd menggulir lagi", "kembali ke atas"],
  ["beranda menggulir", "footer → video"],
];
for (const [before, after] of SCROLL_PAIRS) {
  const x = a.find((s) => (s.name || "").includes(before));
  const y = b.find((s) => (s.name || "").includes(before));
  const z = a.find((s) => (s.name || "").includes(after));
  const w = b.find((s) => (s.name || "").includes(after));
  if (!x || !y || !z || !w) {
    console.log(`GAGAL  pasangan langkah "${before}" → "${after}" tidak ditemukan`);
    beda++;
  } else if (x.scrollY <= 0 || y.scrollY <= 0) {
    console.log(`GAGAL  "${before}" tidak benar-benar tergulir (vanilla y=${x.scrollY}, react y=${y.scrollY}) — langkah setelahnya menguji "0 → 0", bukan kembali ke atas`);
    beda++;
  } else if (z.scrollY !== 0 || w.scrollY !== 0) {
    console.log(`GAGAL  "${after}" tidak mengakhiri di puncak (vanilla y=${z.scrollY}, react y=${w.scrollY})`);
    beda++;
  }
}
/* Section sama harus tetap berada di section yang sama, kalau tidak, langkah 3
   menguji perpindahan section biasa. */
if (a[2].active !== "lkpd" || a[3].active !== "lkpd") {
  console.log(`GAGAL  langkah "section sama" tidak menguji section yang sama (${a[2].active} → ${a[3].active})`);
  beda++;
}


/* ---------- Keberangkatan kedua: klik DALAM animasi (motion aktif) ----------
   180 ms pertama setelah klik nav adalah jendela di mana section tujuan belum
   dipasang. Klik kedua pada section asal harus MEMBATALAN perpindahan itu — di
   vanilla lewat clearTimeout + kelas .leaving dilepas (js/main.js:760-761).
   Keberangkatan ini tidak bisa diukur dengan prefers-reduced-motion, karena di
   sana tidak ada animasi sama sekali; karena itu ia probe terpisah dan yang
   dibandingkan hanya section aktif + sisa .leaving (posisi gulir sedang
   beranimasi). */
function runRace(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlnavrace-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const baca=()=>{const s=document.querySelector(".section.active");
      const n=document.querySelector(".nav-btn.active");
      return { active:s?s.id.replace("section-",""):"-",
               navActive:n?(n.dataset.section||(n.id||"").replace("tab-","")):"-",
               leaving:document.querySelectorAll(".section.leaving").length };};
    const nav=(sec)=>document.getElementById("tab-"+sec)||document.querySelector('.nav-btn[data-section="'+sec+'"]');
    const goto=(sec)=>document.querySelectorAll(".footer-nav .footer-link")[["beranda","teori","lab","indikator","video","data","kuis","lkpd"].indexOf(sec)];
    const hasil=[];
    nav("lkpd").click(); await sleep(600); hasil.push(Object.assign({name:"kontrol: nav → lkpd"}, baca()));
    /* Dari lkpd: mulai perpindahan ke video, lalu 40 ms kemudian klik tautan
       footer LKPD — section yang sedang aktif. Perpindahan ke video harus
       dibatalkan dan pembaca tetap di lkpd. (Klik pada section lain di jendela
       ini bukan jalur yang diuji: itu perpindahan biasa, bukan pembatalan.) */
    nav("video").click(); await sleep(40); goto("lkpd").click(); await sleep(600);
    hasil.push(Object.assign({name:"race: nav → video lalu footer → lkpd (dalam 180ms)"}, baca()));
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "beranda", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800",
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

const ra = runRace(VANILLA, 9493);
const rb = runRace(REACT, 9494);
ra.forEach((snap, i) => {
  const other = rb[i] || {};
  const keys = ["active", "navActive", "leaving"];
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${snap.name}  aktif=${snap.active} leaving=${snap.leaving}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${snap.name}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(snap[k])} react=${JSON.stringify(other[k])}`);
});
/* Kontrol: tanpa race, nav harus benar-benar pindah — kalau tidak, langkah
   berikutnya hanya membuktikan dua origin sama-sama macet di beranda. */
for (const [label, arr] of [["vanilla", ra], ["react", rb]]) {
  if (arr[0].active !== "lkpd") {
    console.log(`GAGAL  kontrol nav di ${label} tidak sampai ke lkpd (aktif=${arr[0].active}) — langkah race tidak menguji pembatalan`);
    beda++;
  }
}
/* Dan hasilnya memang pembatalan: oracle tetap di lkpd, bukan melompat ke
   video. Kalau kedua origin sama-sama berakhir di video, gerbangnya "cocok"
   tanpa menguji apa pun tentang clearTimeout. */
if (ra[1].active !== "lkpd") {
  console.log(`GAGAL  oracle tidak membatalkan perpindahan yang sedang berjalan (aktif=${ra[1].active} leaving=${ra[1].leaving}) — asumsi langkah race salah`);
  beda++;
}

console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);

