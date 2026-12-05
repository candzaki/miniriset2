/* compare-beranda.cjs — gerbang M6: swatch suhu di hero benar-benar mengantar
   pembaca ke tab Lab dengan suhu terpilih.

   Ini jalur terpendek siswa ke simulasi: lima kotak warna di beranda → klik →
   section "lab" aktif + slider suhu terpasang + seluruh turunan slider ikut
   (angka °C, jejak isian --range-pct, preset yang .active, status, pra-tinjau
   beaker). Vanilla melakukannya dengan range.value lalu dispatchEvent("input")
   (js/main.js:729-733); React memanggil store langsung. Kalau React hanya
   men-set suhu di state tanpa menyinkronkan kontrolnya, tidak ada gerbang lain
   yang melihatnya: compare-dom memotret keadaan diam, compare-lab hanya bekerja
   di dalam tab Lab.

   Semua angka dibandingkan sebagai string persis; warna dibaca dari style inline
   supaya transisi CSS tidak ikut masuk. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const OBSERVE = `(function(){
  const sw=document.querySelectorAll("#hero-swatches .hero-swatch");
  const range=document.getElementById("temp-range");
  const presets=document.querySelectorAll("#temp-presets > *");
  const liq=document.getElementById("beaker-liquid");
  const txt=(id)=>{const e=document.getElementById(id);return e?e.textContent.replace(/\\s+/g," ").trim():"-";};
  return JSON.stringify({
    swatchCount: sw.length,
    swatchSig: Array.prototype.map.call(sw,(b)=>
      (b.dataset.temp||"?")+"/"+(b.style.background||b.style.backgroundColor||"")+"/"+(b.getAttribute("aria-label")||"")).join(" ~ "),
    keywords: txt("home-keywords").slice(0,90),
    active: (function(){const s=document.querySelector(".section.active");return s?s.id.replace("section-",""):"-";})(),
    rangeValue: range?range.value:"-",
    rangePct: range?(range.style.getPropertyValue("--range-pct")||"-"):"-",
    tempValue: txt("temp-value"),
    presetActive: Array.prototype.map.call(presets,(p,i)=>(p.className||"").includes("active")?i:"-").filter((x)=>x!=="-").join(","),
    status: txt("lab-status").slice(0,60),
    resA: txt("res-A"),
    beakerLabel: txt("beaker-label"),
    liquid: liq?(liq.style.background||liq.style.backgroundColor||"-"):"-",
    scrollY: Math.round(window.scrollY)
  });
})()`;

function run(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlberanda-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=(name)=>{const s=JSON.parse(${OBSERVE}); s.name=name; hasil.push(s);};
    const sw=(i)=>document.querySelectorAll("#hero-swatches .hero-swatch")[i];
    const nav=(sec)=>document.getElementById("tab-"+sec)||document.querySelector('.nav-btn[data-section="'+sec+'"]');
    const klik=(el,name)=>{ if(!el) throw new Error("pegangan tidak ditemukan: "+name); el.click(); };

    read("diam di beranda");
    window.scrollTo(0, 260); await sleep(120); read("beranda menggulir");
    klik(sw(2),"swatch tengah"); await sleep(700); read("swatch 60 → lab");
    klik(nav("beranda"),"kembali beranda"); await sleep(700); read("kembali ke beranda");
    klik(sw(0),"swatch 40"); await sleep(700); read("swatch 40 → lab");
    klik(nav("beranda"),"kembali beranda 2"); await sleep(700);
    klik(sw(4),"swatch 80"); await sleep(700); read("swatch 80 → lab");
    klik(document.querySelector(".lang-toggle"),"ganti bahasa"); await sleep(900); read("bahasa EN (di lab)");
    klik(nav("beranda"),"beranda EN"); await sleep(700); read("beranda saat EN");
    klik(sw(1),"swatch 50 saat EN"); await sleep(700); read("swatch 50 → lab (EN)");
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "beranda", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800", VL_MOTION: "reduce",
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

const a = run(VANILLA, 9441);
const b = run(REACT, 9442);

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const name = snap.name || other.name || "#" + i;
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])].filter((k) => k !== "name");
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${name}  aktif=${snap.active} T=${snap.rangeValue}°C pct=${snap.rangePct} preset=[${snap.presetActive}]`);
    return;
  }
  beda++;
  console.log(`BEDA  ${name}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 220))} react=${JSON.stringify(String(other[k]).slice(0, 220))}`);
});

/* Anti-vacuous: tiap klik swatch harus benar-benar (a) memindahkan section ke
   lab dan (b) mengubah suhu dari nilai sebelumnya. Tanpa itu "kedua origin yang sama-sama diam" juga lolos. */
const CLICKS = [["swatch 60 → lab", "60"], ["swatch 40 → lab", "40"], ["swatch 80 → lab", "80"], ["swatch 50 → lab (EN)", "50"]];
for (const arr of [a, b]) {
  const label = arr === a ? "vanilla" : "react";
  for (const [name, temp] of CLICKS) {
    const s = arr.find((x) => x.name === name);
    if (!s) { console.log(`GAGAL  langkah "${name}" (${label}) tidak ditemukan`); beda++; continue; }
    if (s.active !== "lab" || s.rangeValue !== temp) {
      console.log(`GAGAL  "${name}" (${label}) tidak mengantar ke lab pada ${temp}°C (aktif=${s.active}, slider=${s.rangeValue}, pct=${s.rangePct}) — gerbang vacuous`);
      beda++;
    }
  }
}
if (new Set(a.filter((x) => (x.name || "").includes("→ lab")).map((x) => x.rangeValue)).size < 4) {
  console.log("GAGAL  keempat swatch tidak menghasilkan empat suhu berbeda di vanilla — pemanggilan klik tidak bekerja");
  beda++;
}
if (a[0].keywords === a[8].keywords) {
  console.log("GAGAL  teks kata kunci beranda tidak berubah setelah ganti bahasa — langkah EN tidak menguji terjemahan");
  beda++;
}

console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
