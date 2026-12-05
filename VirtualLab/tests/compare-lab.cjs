/* compare-lab.cjs — gerbang M4: tab Lab harus BERPERILAKU sama, bukan hanya
   sama rupa saat diam. Dua origin dijalankan dengan SKRIPT YANG SAMA KALI INI
   (hanya API DOM, tanpa menyentuh window.Model dsb.), lalu diamati:

     diam  →  geser ke 70  →  Jalankan  →  ganti pelarut+rasio → Jalankan
                                                 (run kedua = baris delta)

   Yang dibandingkan tiap langkah: teks/ kelas / gaya hasil computed / disabled,
   plus sidik jari piksel #spectrum-canvas. Angka metrik dibaca SETELAH animasi
   countUp selesai (800ms) supaya nilainya, bukan fase tengahnya, yang dibandingkan.
*/
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- ekspresi yang dijalankan di halaman ---------- */

const OBSERVE = `(function(){
  function text(id){const e=document.getElementById(id);return e?e.textContent.trim():"-";}
  function cls(id){const e=document.getElementById(id);return e?(e.className||"").replace(/\\s+/g," ").trim():"-";}
  function cs(id,prop){const e=document.getElementById(id);return e?getComputedStyle(e)[prop]:"-";}
  function disabled(id){const e=document.getElementById(id);return e?String(e.disabled):"-";}
  function canvas(){
    const c=document.getElementById("spectrum-canvas"); if(!c) return "MISSING";
    const W=c.width,H=c.height; if(!W||!H) return "KOSONG";
    const d=c.getContext("2d").getImageData(0,0,W,H).data;
    let total=0; for(let i=3;i<d.length;i+=4) if(d[i]>12) total++;
    return W+"x"+H+"+"+total;
  }
  const active=document.querySelector(".temp-preset.active");
  return JSON.stringify({
    tempValue: text("temp-value"),
    thumb: cs("temp-range","--thumb-color") || (document.getElementById("temp-range")||{}).style?.getPropertyValue?.("--thumb-color"),
    rangePct: (document.getElementById("temp-range")||{}).style?.getPropertyValue?.("--range-pct"),
    presetActive: active?active.dataset.temp:"-",
    presetCount: document.querySelectorAll(".temp-preset").length,
    presetLabels: Array.prototype.map.call(document.querySelectorAll(".temp-preset"),b=>b.textContent.trim()).join("|"),
    status: text("lab-status"), statusCls: cls("lab-status"),
    label: text("beaker-label"),
    /* Gaya COMPUTED tidak dipakai di sini: tinggi dan warna cairan transit
       selama ~0,4s, jadi angkanya bergantung kapan persis kita membaca —
       beda 1-2 tingkat tanpa ada yang salah. Yang dibandingkan gaya INLINE,
       yaitu persis yang ditulis js/simulation.js ke el.style. */
    liquidInline: (document.getElementById("beaker-liquid")||{}).getAttribute?.("style"),
    resultsCls: cls("lab-results"), spectrumPanelCls: cls("spectrum-panel"),
    metrics: ["res-A","res-lamda","res-L","res-a","res-b","res-KS","res-yield"].map(text).join("|"),
    deltaCls: cls("delta-row"),
    delta: (document.getElementById("delta-row")||{textContent:""}).textContent.replace(/\\s+/g," ").trim(),
    saveDisabled: disabled("btn-save"),
    /* "berjalan" jika hasil masih di TENGAH hitung naik. Menguji runId pada
       CountUp: run kedua dengan hasil identik harus tetap beranimasi dari nol
       (vanilla memanggil countUp tiap klik Jalankan), bukan diam-diam
       menampilkan nilai akhir karena "nilainya tidak berubah". Ambang 24,995
       = nilai akhir langkah ini (25,0) kurang satu unit desimal terakhir.
       Yang dibandingkan kedua origin adalah predikatnya, bukan angkanya:
       fase rAF tiap browser berbeda beberapa milidetik. */
    anim: (function(){const e=document.getElementById("res-yield");const v=parseFloat(e?e.textContent:"");return isNaN(v)?"nan":(v<24.995?"berjalan":"diam");})(),
    /* F-C: muatan penyimpanan harus tetap ARRAY POLOS dengan pasangan
       {id,en} di dalamnya — bentuk inilah yang ditulis versi vanilla, dan
       guru sudah menyimpannya di browser. */
    stored: localStorage.getItem("vl-secang-data"),
    toast: Array.prototype.map.call(document.querySelectorAll(".toast"), (n) => n.textContent.trim()).join("|"),
    canvas: canvas()
  });
})()`;

/* Sidik jari kanvas spektrum — sama caranya dengan tests/compare-charts.cjs. */
const CANVAS_SIG = `(function(){
  const c=document.getElementById("spectrum-canvas"); if(!c) return "MISSING";
  const W=c.width,H=c.height; if(!W||!H) return "KOSONG";
  const d=c.getContext("2d").getImageData(0,0,W,H).data;
  const CX=24,CY=12,ink=new Array(CX*CY).fill(0),n=new Array(CX*CY).fill(0);
  let total=0;
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    const i=(y*W+x)*4,a=d[i+3]; const cell=Math.floor(y/H*CY)*CX+Math.floor(x/W*CX);
    n[cell]++; if(a>12){ink[cell]++;total++;}
  }
  return JSON.stringify({size:[W,H],ink:ink.map((v,k)=>Math.round(v/Math.max(1,n[k])*255)),total});
})()`;

function run(url, port, steps) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vllab-"));
  const out = path.join(dir, "out.json");
  /* EXPRESSI halaman di-inline lewat template: tiap ${OBSERVE} / ${CANVAS_SIG}
     adalah kode yang berjalan DI DALAM halaman, bukan di node. */
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=()=>hasil.push(JSON.parse(${OBSERVE}));
    /* Setter aslinya, bukan el.value=: React memasang value tracker di atas
       properti value, jadi assignment biasa dianggap "tidak berubah" dan
       onChange-nya ditelan diam-diam (vanilla tidak punya tracker itu). */
    const setTemp=(T)=>{const el=document.getElementById("temp-range");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,String(T));
      el.dispatchEvent(new Event("input",{bubbles:true}));};
    const pick=(name,value)=>{const el=document.querySelector('input[name="'+name+'"][value="'+value+'"]');if(el){el.click();el.dispatchEvent(new Event("change",{bubbles:true}));}};
    ${steps}
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "lab", VL_SETTLE: "1800", VL_Q: script, VL_OUT: out, VL_PROFILE: path.join(dir, "chrome"),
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
    read();                                                   // 0. keadaan awal
    setTemp(70); await sleep(200); read();                    // 1. slider ke 70
    document.getElementById("btn-run").click();
    await sleep(300); read();                                 // 2. sedang berjalan
    await sleep(2600); read();                                // 3. selesai + countUp usai
    pick("solvent","etanol50"); pick("ratio","1:10"); await sleep(150); read();  // 4. parameter baru
    document.getElementById("btn-run").click(); await sleep(2900); read();       // 5. run kedua (delta)
    document.getElementById("btn-reset").click(); await sleep(900); read();      // 6. reset (transisi CSS selesai)
    setTemp(70); await sleep(150);
    /* 1150ms, BUKAN 400ms: run() menunda 900ms sebelum menghitung, jadi pada
       400ms angka masih nilai run sebelumnya dan predikatnya vacuous — pernah
       lolos tanpa menguji apa pun. Di 1150ms countUp baru ~250ms berjalan. */
    document.getElementById("btn-run").click(); await sleep(1150); read();       // 7. run ulang 70, saat animasi
    await sleep(1800); read();                                                   // 7b. setelah animasi selesai
    document.getElementById("btn-save").click(); await sleep(250); read();       // 8. simpan + toast
    document.getElementById("btn-save").click(); await sleep(250); read();       // 9. simpan dua kali (duplikat)
`;

const a = run(VANILLA, 9431, STEPS);
const b = run(REACT, 9432, STEPS);

const LABELS = ["diam", "slider 70", "berjalan", "selesai", "pelarut baru", "run 2 (delta)",
  "reset", "run ulang 70 (animasi)", "run ulang 70 (selesai)", "simpan", "simpan duplikat"];
/* Langkah yang diambil di TENGAH animasi countUp. */
const IN_FLIGHT = 7;
let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])];
  /* Fase rAF kedua origin berbeda puluhan milidetik, jadi pada langkah ini
     angka mentah dan jumlah tinta kanvas memang belum sebanding. Yang
     dibandingkan adalah predikat anim-nya. KELONGGARAN INI AMAN HANYA KARENA
     di bawah ini "keduanya sudah selesai" dianggap kegagalan: kalau salah
     satu (atau dua-duanya) diam di langkah animasi, gate jatuh. */
  const flight = i === IN_FLIGHT && snap.anim === "berjalan" && other.anim === "berjalan";
  const diffs = keys.filter((k) =>
    flight && (k === "metrics" || k === "canvas") ? false : String(snap[k]) !== String(other[k]));
  if (i === IN_FLIGHT && !flight) {
    beda++;
    console.log(`BEDA  ${LABELS[i]}: tidak ada yang beranimasi (vanilla=${snap.anim} react=${other.anim}) ` +
      `— tes countUp jadi vacuous, nilai tidak boleh sudah final di sini`);
    return;
  }
  // Sidik jari kanvas dibandingkan dengan toleransi, bukan string sama persis:
  // jumlah piksel bertinta boleh bergeser sedikit, ukuran dan isinya tidak.
  const bersih = diffs.filter((k) => {
    if (k !== "canvas") return true;
    const pa = String(snap.canvas).match(/(\d+)x(\d+)\+(\d+)/);
    const pb = String(other.canvas).match(/(\d+)x(\d+)\+(\d+)/);
    if (!pa || !pb) return true;
    if (pa[1] + "x" + pa[2] !== pb[1] + "x" + pb[2]) return true;
    return Math.abs(+pa[3] - +pb[3]) / Math.max(1, +pa[3]) > 0.015;
  });
  if (!bersih.length) {
    // anim dicetak agar jelas bahwa langkah "saat animasi" memang membaca
    // angka di tengah jalan — predikat yang selalu "diam" artinya tes mati.
    console.log(`ok    ${LABELS[i] ?? i}  (${snap.metrics === "-" ? "" : snap.metrics})  anim=${snap.anim}${flight ? " · angka antara tidak dibandingkan" : ""}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${LABELS[i] ?? i}`);
  for (const k of bersih) console.log(`        ${k}: vanilla=${JSON.stringify(snap[k])} react=${JSON.stringify(other[k])}`);
});

console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
