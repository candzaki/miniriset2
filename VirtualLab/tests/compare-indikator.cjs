/* compare-indikator.cjs — gerbang M6: tab Indikator BERPERILAKU sama, bukan
   hanya sama rupa saat diam.

   Yang dibandingkan tiap langkah (dua origin, skrip yang sama):
     diam → slider ke 3 → klik seg pH 11 → klik "Susu" (pH 6,6) → ganti bahasa
     → kembali ke bahasa asal

   Susu adalah kasus yang tidak boleh hilang: warna chip memakai pH PERSIS
   (terinterpolasi) sementara slider membulatkan ke 7, jadi satu baris
   menghasilkan dua angka berbeda. Dan bahasa menguji bahwa deskripsi
   ikut berganti — di vanilla lewat langchange, di React lewat t() turunan.

   Nilai dibaca dari STYLE INLINE (el.style.getPropertyValue), bukan
   getComputedStyle: properti kustom turunan bisa datang dari aturan CSS, dan
   yang ingin dibuktikan di sini adalah angka yang memang ditulis kode. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const OBSERVE = `(function(){
  function text(id){const e=document.getElementById(id);return e?e.textContent.trim():"-";}
  function varOf(id,name){const e=document.getElementById(id);
    return e&&e.style?e.style.getPropertyValue(name):"-";}
  function styleOf(id){const e=document.getElementById(id);
    if(!e||!e.style) return "-";
    return "bg="+e.style.background+";h="+e.style.height;}
  const aktif=document.querySelector(".ph-seg.active");
  const seg=Array.prototype.map.call(document.querySelectorAll(".ph-seg"),(s)=>
    s.dataset.ph+":"+s.style.getPropertyValue("--phc")+":"+s.style.getPropertyValue("--phc-ink")
    +":pressed="+s.getAttribute("aria-pressed")+":al="+s.getAttribute("aria-label")).join("|");
  const house=Array.prototype.map.call(document.querySelectorAll(".house-item"),(b)=>
    b.getAttribute("title")+"#"+b.querySelector(".house-chip").style.getPropertyValue("--phc")
    +"#"+b.querySelector(".house-ph").textContent.trim()+"#"+b.querySelector(".house-name").textContent.trim()).join("|");
  return JSON.stringify({
    phValue: text("ph-value"),
    thumb: varOf("ph-range","--thumb-color"),
    chipText: text("ph-color-value"), chipVar: varOf("ph-color-value","--ph-now"),
    liquid: styleOf("ph-liquid"), label: text("ph-beaker-label"),
    desc: text("ph-description"), descVar: varOf("ph-description","--ph-now"),
    aktif: aktif?aktif.dataset.ph:"-",
    pressed: document.querySelectorAll('.ph-seg[aria-pressed="true"]').length,
    segCount: document.querySelectorAll(".ph-seg").length,
    seg: seg, houseCount: document.querySelectorAll(".house-item").length, house: house
  });
})()`;

function run(url, port, theme, steps) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlind-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=()=>hasil.push(JSON.parse(${OBSERVE}));
    /* Slider dikgerakkan lewat setter asli + event "input": React memasang
       value tracker di atas properti value, jadi el.value= saja dianggap
       tidak berubah dan onChange-nya tidak pernah jalan. */
    const setPH=(v)=>{const el=document.getElementById("ph-range");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,String(v));
      el.dispatchEvent(new Event("input",{bubbles:true}));};
    const pickSeg=(ph)=>document.querySelector('.ph-seg[data-ph="'+ph+'"]').click();
    const pickHouse=(nama)=>{const b=Array.prototype.find.call(
      document.querySelectorAll(".house-item"),(n)=>n.textContent.indexOf(nama)>=0); if(b) b.click();};
    const lang=()=>{const en=document.querySelector(".lang-en");
      (en.closest("button")||en.parentElement).click();};
    ${steps}
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "indikator", VL_THEME: theme, VL_LANG: "id", VL_SETTLE: "1800",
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

const STEPS = `
    read();                                        // 0. keadaan awal (pH 7)
    setPH(3); await sleep(150); read();            // 1. slider ke 3
    setPH(7); await sleep(150); read();            // 2. kembali ke 7 (harus sama dgn 0)
    pickSeg(11); await sleep(150); read();         // 3. klik seg pH 11
    pickHouse("Susu"); await sleep(150); read();   // 4. susu: chip 6,6 → slider 7
    pickHouse("Pemutih"); await sleep(150); read();// 5. pemutih 12,5 → slider 13
    lang(); await sleep(1500); read();             // 6. bahasa EN (deskripsi ikut ganti)
    lang(); await sleep(1500); read();             // 7. kembali ke ID
`;

const LABELS = ["diam pH 7", "slider 3", "kembali 7", "seg pH 11", "Susu 6,6→7",
  "Pemutih 12,5→13", "bahasa EN", "bahasa ID"];

const THEME = process.env.IND_THEME || "light";
const a = run(VANILLA, 9471, THEME, STEPS);
const b = run(REACT, 9472, THEME, STEPS);

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])];
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${LABELS[i]}  pH=${snap.phValue} warna=${snap.chipText} aktif=${snap.aktif} pressed=${snap.pressed}/${snap.segCount}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${LABELS[i]}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 200))} react=${JSON.stringify(String(other[k]).slice(0, 200))}`);
});

/* Penjaga anti-vacuous: kalau kedua origin tidak punya seg sama sekali,
   seluruh perbandingan warna di atas tidak menguji apa-apa. */
if (a[0].segCount === 0 && b[0].segCount === 0) {
  console.log("GAGAL  strip pH kosong di kedua origin — tes ini tidak menguji apa pun");
  beda++;
}
if (a[0].houseCount === 0 && b[0].houseCount === 0) {
  console.log("GAGAL  daftar rumah tangga kosong di kedua origin — tes ini tidak menguji apa pun");
  beda++;
}

console.log(`\n${a.length} keadaan dibandingkan (tema ${THEME}), ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
