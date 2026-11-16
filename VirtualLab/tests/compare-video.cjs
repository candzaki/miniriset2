/* compare-video.cjs — gerbang M6: pemetaan bab video harus BERPERILAKU sama.

   Yang dibandingkan: daftar bab (waktu + label + aria-label), tautan YouTube
   (href/target/rel/img loading — atribut, jadi compare-dom tidak melihatnya),
   atribut elemen video, dan yang utama: SEEK mana yang benar-benar diminta ke
   elemen <video> saat sebuah bab diklik.

   currentTime dan play() ditimpa lewat defineProperty pada INSTANCE elemen —
   jadi gerbang ini tidak bergantung pada apakah Chrome di mesin ini punya
   codec H.264, dan tidak ada berkas yang benar-benar diputar. readyState ikut
   ditimpa supaya kedua cabang vanilla bisa diuji (js/main.js:708):
   metadata siap → seek langsung; belum siap → tunggu satu event loadedmetadata.
   Cabang kedua inilah yang dulu hanya bisa dicolok lewat server Range: tanpa
   seek yang terlihat, "klik bab" tidak bisa dibedakan dari "klik tidak terjadi".

   PERHATIAN PENULISAN: OBSERVE disisipkan ke template literal, jadi backtick
   di dalamnya menutup string lebih awal (lihat compare-kuis.cjs). */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const VANILLA = process.env.VANILLA_URL || "http://127.0.0.1:8080/";
const REACT = process.env.REACT_URL || "http://localhost:5173/";
const PROBE = path.join(__dirname, "cdp-eval.cjs");

const OBSERVE = `(function(){
  const kps=document.querySelectorAll("#video-keypoints .kp-btn");
  const cards=document.querySelectorAll("#yt-grid .yt-card");
  const vid=document.getElementById("explainer-video");
  const src=vid?vid.querySelector("source"):null;
  const first=cards[0];
  const img=first?first.querySelector("img"):null;
  const join=(n)=>Array.prototype.slice.call(kps,0,n).map((b)=>
    (b.querySelector(".kp-time")||{}).textContent+"="+(b.querySelector(".kp-label")||{}).textContent).join(" | ");
  return JSON.stringify({
    kpCount: kps.length,
    kpSample: join(3),
    kpAria: Array.prototype.slice.call(kps,0,2).map((b)=>b.getAttribute("aria-label")).join(" | "),
    ytCount: cards.length,
    ytHref: first?first.getAttribute("href"):"-",
    ytTarget: first?first.getAttribute("target"):"-",
    ytRel: first?first.getAttribute("rel"):"-",
    ytAria: first?first.getAttribute("aria-label"):"-",
    ytImg: img?img.getAttribute("src")+" ["+img.getAttribute("loading")+" alt="+JSON.stringify(img.getAttribute("alt"))+"]":"-",
    ytParts: first?[
      (first.querySelector(".yt-tag")||{}).textContent,
      (first.querySelector("h5")||{}).textContent,
      (first.querySelector(".yt-body p")||{}).textContent].join(" / "):"-",
    ytPlays: document.querySelectorAll("#yt-grid .yt-play svg").length,
    videoSrc: src?src.getAttribute("src"):"-",
    videoType: src?src.getAttribute("type"):"-",
    poster: vid?(vid.getAttribute("poster")||"-"):"-",
    preload: vid?(vid.getAttribute("preload")||"-"):"-",
    videoAttrs: vid?[vid.hasAttribute("controls"),vid.hasAttribute("playsinline")].join(","):"-",
    seekLog: (window.__vlSeek||[]).join(",")
  });
})()`;

function run(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlvideo-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=(name)=>{const s=JSON.parse(${OBSERVE}); s.name=name; hasil.push(s);};
    const vid=document.getElementById("explainer-video");
    if(!vid) throw new Error("elemen #explainer-video tidak ada");
    window.__vlSeek=[];
    let cur=0, rs=0;
    Object.defineProperty(vid,"currentTime",{configurable:true,get(){return cur;},
      set(v){cur=Number(v); window.__vlSeek.push("seek:"+v);}});
    Object.defineProperty(vid,"readyState",{configurable:true,get(){return rs;}});
    vid.play=function(){window.__vlSeek.push("play"); return Promise.resolve();};
    const bab=(i)=>document.querySelectorAll("#video-keypoints .kp-btn")[i];
    const klik=(el,name)=>{ if(!el) throw new Error("pegangan tidak ditemukan: "+name); el.click(); };

    read("diam (belum ada seek)");
    rs=2; klik(bab(2),"bab 3"); await sleep(150); read("metadata siap → bab 3");
    rs=0; klik(bab(0),"bab 1 tanpa metadata"); await sleep(150); read("belum siap → belum seek");
    klik(bab(3),"bab 4 tanpa metadata"); await sleep(150); read("menunggu dua bab beruntun");
    rs=2; vid.dispatchEvent(new Event("loadedmetadata")); await sleep(200); read("loadedmetadata tiba");
    klik(bab(0),"bab 1 lagi"); await sleep(150); read("bab lama diklik ulang");
    klik(document.querySelector(".lang-toggle"),"ganti bahasa"); await sleep(900); read("setelah ganti bahasa (EN)");
    rs=2; klik(bab(1),"bab 2 saat EN"); await sleep(150); read("bab 2 saat EN");
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "video", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800",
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

const a = run(VANILLA, 9461);
const b = run(REACT, 9462);

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const name = snap.name || other.name || "#" + i;
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])].filter((k) => k !== "name");
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  if (!diffs.length) {
    console.log(`ok    ${name}  bab=${snap.kpCount} yt=${snap.ytCount} seek="${snap.seekLog}"`);
    return;
  }
  beda++;
  console.log(`BEDA  ${name}`);
  for (const k of diffs) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 200))} react=${JSON.stringify(String(other[k]).slice(0, 200))}`);
});

/* Anti-vacuous: setiap langkah "klik bab" harus benar-benar menambah jejak
   seek di KEDUA origin — kecuali langkah yang menguji bahwa belum ada seek
   sebelum metadata tiba, yang justru harus kosong. */
const MUST = [
  ["metadata siap → bab 3", "seek:"],
  ["loadedmetadata tiba", "seek:"],
];
for (const [name, needle] of MUST) {
  const x = a.find((s) => s.name === name), y = b.find((s) => s.name === name);
  if (!x || !y) { console.log(`GAGAL  langkah "${name}" tidak ditemukan`); beda++; continue; }
  if (!x.seekLog.includes(needle) || !y.seekLog.includes(needle)) {
    console.log(`GAGAL  "${name}" tidak memicu seek di salah satu origin (vanilla="${x.seekLog}" react="${y.seekLog}") — pencatatan stub mati, gerbang vacuous`);
    beda++;
  }
}
/* Klik sebelum metadata siap tidak boleh MENAMBAH apa pun pada jejak — seek
   ditunda. Dicatat sebagai pertumbuhan, bukan isi: jejaknya kumulatif, jadi
   seek dari langkah sebelumnya masih terlihat dan itu benar. */
for (const [asli, pembanding] of [["belum siap → belum seek", "metadata siap → bab 3"], ["menunggu dua bab beruntun", "belum siap → belum seek"]]) {
  for (const [label, arr] of [["vanilla", a], ["react", b]]) {
    const x = arr.find((s) => s.name === asli), prev = arr.find((s) => s.name === pembanding);
    if (!x || !prev) { console.log(`GAGAL  langkah "${asli}" (${label}) tidak ditemukan`); beda++; continue; }
    if (x.seekLog !== prev.seekLog) {
      console.log(`GAGAL  klik sebelum metadata siap sudah memicu seek di ${label} ("${prev.seekLog}" → "${x.seekLog}") — cabang tertunda tidak teruji`);
      beda++;
    }
  }
}
console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
