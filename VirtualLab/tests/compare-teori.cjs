/* compare-teori.cjs — gerbang M6: kartu teori harus BERPERILAKU sama.

   compare-dom sudah membuktikan 1.662 node sama saat diam. Yang dibandingkan di
   sini: tombol TOC mana yang .active (klik DAN pengamat), apakah halaman
   benar-benar menggulir ke kartu tujuan, status <details> glosarium, dan
   apa yang terjadi pada keduanya saat bahasa berganti.

   Bagian terakhir itu penting dan bukan hiasan: vanilla membangun ulang seluruh
   daftar lewat renderTheory()/renderTheoryToc() pada event langchange, jadi
   entri glosarium yang sedang terbuka tertutup kembali dan tombol TOC kehilangan
   .active sampai pengamat bekerja lagi. React memetakan bahasa ke state, sehingga
   entri tetap terbuka. Kalau hasil di bawah BEDA pada langkah "ganti bahasa",
   itu selisih yang disengaja dan harus dicatat sebagai penyimpangan — bukan
   dibenarkan diam-diam.

   prefers-reduced-motion di-emulate supaya scrollIntoView memakai "auto":
   tanpa itu posisi baca bergantung pada animasi gulir yang sedang berjalan.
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
  const cards=document.querySelectorAll('.theory-card[id^="theory-"]');
  const tocBtns=document.querySelectorAll(".toc-btn");
  const active=document.querySelector(".toc-btn.active");
  const open=[];
  document.querySelectorAll("#theory-glossary .gloss-item").forEach((d,i)=>{ if(d.open) open.push(i); });
  const terms=Array.prototype.slice.call(document.querySelectorAll("#theory-glossary .gloss-item summary span:first-child"),0,3).map((s)=>s.textContent.trim());
  const labels=Array.prototype.slice.call(tocBtns,0,2).map((b)=>b.textContent.replace(/\\s+/g," ").trim());
  const ref=document.querySelector("#theory-refs .ref-list li");
  return JSON.stringify({
    cards: cards.length,
    tocCount: tocBtns.length,
    glossCount: document.querySelectorAll("#theory-glossary .gloss-item").length,
    refCount: document.querySelectorAll("#theory-refs .ref-list li").length,
    chem: document.querySelectorAll(".theory-card .chem").length,
    triples: document.querySelectorAll(".theory-card .triple-rep").length,
    figures: document.querySelectorAll(".theory-card .figure img").length,
    lists: document.querySelectorAll(".theory-card ul").length,
    activeToc: active?active.dataset.target:"-",
    tocLabels: labels.join(" | "),
    glossTerms: terms.join(" | "),
    openGloss: open.join(","),
    firstRef: ref?ref.textContent.replace(/\\s+/g," ").trim().slice(0,60):"-",
    scrollY: Math.round(window.scrollY),
    /* kartu yang sedang berada di pita baca (-28%/-58% seperti vanilla): .active
       hasil pengamat HARUS salah satu dari ini, kalau tidak, gerbangnya cuma
       membuktikan kedua origin sama-sama salah pilih */
    inBand: (function(){const h=window.innerHeight; const ids=[];
      Array.prototype.forEach.call(cards,(c)=>{const r=c.getBoundingClientRect();
        if(r.top<h*0.42&&r.bottom>h*0.28) ids.push(c.id);}); return ids.join(",");})()
  });
})()`;

function run(url, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vlteori-"));
  const out = path.join(dir, "o.json");
  const script = `(async function(){
    const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
    const hasil=[];
    const read=(name)=>{const s=JSON.parse(${OBSERVE}); s.name=name; hasil.push(s);};
    const toc=(i)=>document.querySelectorAll(".toc-btn")[i];
    const gloss=(i)=>document.querySelectorAll("#theory-glossary .gloss-item")[i];
    const klik=(el,name)=>{ if(!el) throw new Error("pegangan tidak ditemukan: "+name); el.click(); };

    read("diam di puncak");
    klik(toc(3),"toc 4"); await sleep(400); read("klik toc ke-4");
    klik(toc(0),"toc 1"); await sleep(400); read("klik toc ke-1");
    /* gulir manual ke pertengahan kartu ke-6: hanya pengamat yang bisa
       memindahkan .active sekarang, jadi langkah ini mengetes IO — bukan klik */
    (function(){const c=document.querySelectorAll('.theory-card[id^="theory-"]')[5];
      window.scrollTo(0, c.getBoundingClientRect().top+window.scrollY-320);})();
    await sleep(700); read("gulir manual ke kartu 6");
    klik(gloss(2).querySelector("summary"),"buka glosarium 3"); await sleep(150); read("buka glosarium #3");
    klik(gloss(4).querySelector("summary"),"buka glosarium 5"); await sleep(150); read("buka glosarium #5 (dua terbuka)");
    klik(gloss(2).querySelector("summary"),"tutup glosarium 3"); await sleep(150); read("tutup glosarium #3");
    klik(document.querySelector(".lang-toggle"),"ganti bahasa"); await sleep(900); read("setelah ganti bahasa (EN)");
    klik(toc(2),"toc 3 (EN)"); await sleep(400); read("klik toc ke-3 saat EN");
    klik(document.querySelector(".lang-toggle"),"kembali ID"); await sleep(900); read("kembali ke ID");
    return JSON.stringify(hasil);
  })()`;
  try {
    execFileSync(process.execPath, [PROBE], {
      env: {
        ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
        VL_TAB: "teori", VL_LANG: "id", VL_THEME: "light", VL_SETTLE: "1800", VL_MOTION: "reduce",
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

const a = run(VANILLA, 9471);
const b = run(REACT, 9472);

/* Langkah yang memang boleh berbeda dari oracle, dengan alasannya. Selisih di
   luar daftar ini selalu kegagalan.

   openGloss — vanilla membangun ulang #theory-glossary (innerHTML="" lalu
   renderTheoryGlossary) pada langchange, jadi <details> yang sedang dibuka
   pembaca tertutup kembali. React memetakan bahasa ke state dan hanya mengganti
   teks, entri tetap terbuka.

   scrollY — re-render penuh vanilla juga menghancurkan anchor Chrome
   (scroll anchoring), sehingga posisi baca melompat 25px saat teks ID yang lebih
   panjang masuk kembali; React menahan paragraf yang sedang dibaca di tempat.
   Di luar langkah bahasa, scrollY dibandingkan persis tanpa toleransi. */
const DEVIATIONS = {
  "setelah ganti bahasa (EN)": ["openGloss"],
  "klik toc ke-3 saat EN": ["openGloss"],
  "kembali ke ID": ["openGloss"],
};
/* Batas atas untuk selisih posisi baca setelah bahasa berganti (px). Di atas
   ini bukan lagi "React menahan anchor", tapi layout yang benar-benar beda. */
const SCROLL_TOLERANCE = { "kembali ke ID": 40 };

let beda = 0;
a.forEach((snap, i) => {
  const other = b[i] || {};
  const name = snap.name || other.name || "#" + i;
  const exempt = DEVIATIONS[name] || [];
  const keys = [...new Set([...Object.keys(snap), ...Object.keys(other)])].filter((k) => k !== "name");
  const diffs = keys.filter((k) => String(snap[k]) !== String(other[k]));
  const nyata = diffs.filter((k) => !exempt.includes(k));
  const tol = SCROLL_TOLERANCE[name];
  if (tol != null && nyata.includes("scrollY")) {
    const d = Math.abs(Number(snap.scrollY) - Number(other.scrollY));
    if (d <= tol) {
      console.log(`CATATAN  ${name}: scrollY berbeda ${d}px (≤ batas ${tol}px) — vanilla kehilangan anchor saat rebuild, React menahannya`);
      nyata.splice(nyata.indexOf("scrollY"), 1);
    }
  }
  for (const k of diffs.filter((x) => exempt.includes(x))) {
    console.log(`CATATAN  ${name}: ${k} sengaja berbeda (vanilla=${JSON.stringify(snap[k])} react=${JSON.stringify(other[k])})`);
  }
  if (!nyata.length) {
    console.log(`ok    ${name}  toc=${snap.activeToc} terbuka=[${snap.openGloss}] y=${snap.scrollY}${diffs.length ? " (" + diffs.length + " selisih tercatat)" : ""}`);
    return;
  }
  beda++;
  console.log(`BEDA  ${name}`);
  for (const k of nyata) console.log(`        ${k}: vanilla=${JSON.stringify(String(snap[k]).slice(0, 200))} react=${JSON.stringify(String(other[k]).slice(0, 200))}`);
});

/* Anti-vacuous: (a) klik TOC harus benar-benar menggulir, (b) pengamat harus
   benar-benar memindahkan .active saat gulir manual — tanpa itu seluruh gerbang
   hanya membuktikan dua origin sama-sama diam. */
function guard(cond, msg) { if (!cond) { console.log("GAGAL  " + msg); beda++; } }
guard(a[0].scrollY === 0 && a[1].scrollY > 200, `klik toc ke-4 tidak menggulir (vanilla y=${a[1].scrollY}, react y=${b[1].scrollY}) — langkah TOC tidak menguji apa pun`);
guard(a[1].activeToc !== a[0].activeToc, `TOC ke-4 tidak mengubah tombol aktif (vanilla=${a[1].activeToc}) — pengamat/klik tidak teruji`);
guard(a[3].activeToc !== a[2].activeToc && a[3].inBand.split(",").includes(a[3].activeToc),
  `pengamat tidak memindahkan .active ke kartu yang sedang dibaca (vanilla=${a[3].activeToc}, pita=${a[3].inBand || "kosong"})`);
guard(a[4].openGloss === "2" && a[5].openGloss === "2,4" && a[6].openGloss === "4",
  `status <details> tidak berubah seperti yang diuji (vanilla: "${a[4].openGloss}" → "${a[5].openGloss}" → "${a[6].openGloss}") — langkah glosarium vacuous`);
guard(a[7].glossTerms !== a[6].glossTerms || a[7].tocLabels !== a[6].tocLabels, "ganti bahasa tidak mengubah satu pun teks — langkah bahasa tidak menguji terjemahan");

console.log(`\n${a.length} keadaan dibandingkan, ${beda} berbeda.`);
process.exit(beda ? 1 : 0);
