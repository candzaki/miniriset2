/* cdp-eval.cjs — jalankan satu ekspresi di halaman lewat Chrome DevTools
   Protocol tanpa library. Dipakai tes paritas dan pemeriksaan manual.

   Env:
     VL_URL    default http://localhost:5173/
     VL_PORT   port debugging, default 9401
     VL_W/VL_H ukuran viewport; mobile emulation otomatis bila W < 700
     VL_LANG / VL_THEME  ditulis ke localStorage lalu reload (aplikasi membaca
                         keduanya saat boot, jadi harus sebelum first paint)
     VL_TAB    id tab yang diklik setelah load (mis. "lab")
     VL_MOTION "reduce" → emulasi prefers-reduced-motion: reduce
     VL_CONTRAST nilai  → emulasi prefers-contrast: <nilai>, dipasang sebelum
                         navigasi pertama (lihat catatan di badan file)
     VL_SEED   path file JSON yang ditulis ke vl-secang-data sebelum reload
     VL_PRINT  nonzero → emulate media print sebelum menjawab VL_Q (dan PDF)
     VL_PDF    jika diisi, printToPDF ditulis ke path itu
     VL_Q      ekspresi yang hasilnya dicetak / ditulis
               (HANYA dari env, bukan argv — lewat argv outputnya kosong)
     VL_Q2     ekspresi pemanasan sebelum VL_Q, + VL_WAIT ms
     VL_OUT    jika diisi, hasil ditulis ke file itu (stdout dibatasi ~64 KB)
     VL_SHOT   jika diisi, screenshot PNG ke path itu
   Ekspresi yang melempar error mengembalikan string "THROW …", bukan keluar fatal,
   supaya satu tes bisa memeriksa beberapa hal dalam sekali jalan. */
const { spawn } = require("child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const CHROME =
  process.env.CHROME_BIN ||
  [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  ].find((p) => fs.existsSync(p)) ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const PORT = Number(process.env.VL_PORT || 9401);
const URL_ = process.env.VL_URL || "http://localhost:5173/";
const W = Number(process.env.VL_W || 1440);
const H = Number(process.env.VL_H || 900);
const PROFILE = process.env.VL_PROFILE || path.join(os.tmpdir(), "vl-cdp-" + PORT);
/* Env → nama fitur media. Dipasang sebelum navigasi DAN sekali lagi bersama
   feats, karena setEmulatedMedia mengganti seluruh daftar, bukan menambah. */
const EMULASI = [
  ["VL_CONTRAST", "prefers-contrast"],
  ["VL_TRANSPARENCY", "prefers-reduced-transparency"],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  CHROME,
  ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--enable-unsafe-swiftshader",
    "--remote-debugging-port=" + PORT, "--user-data-dir=" + PROFILE, "about:blank"],
  { stdio: "ignore" },
);

let ws;
const pending = new Map();
const methodById = new Map();
let idSeq = 0;
let sid;

const send = (m, p) =>
  new Promise((res, rej) => {
    const id = ++idSeq;
    pending.set(id, { res, rej });
    methodById.set(id, m);
    ws.send(JSON.stringify({ id, method: m, params: p || {}, sessionId: sid }));
  });

async function ev(expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) {
    return "THROW " + (((r.exceptionDetails.exception || {}).description) || r.exceptionDetails.text);
  }
  return r.result.value;
}

async function waitForDevTools() {
  for (let i = 0; i < 80; i++) {
    try {
      return await (await fetch("http://127.0.0.1:" + PORT + "/json/version")).json();
    } catch {
      await sleep(250);
    }
  }
  throw new Error("Chrome tidak muncul di port " + PORT);
}

(async () => {
  const v = await waitForDevTools();
  ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      const method = methodById.get(m.id);
      pending.delete(m.id);
      if (m.error) p.rej(new Error(method + " -> " + m.error.message + " " + JSON.stringify(m.error.data || {})));
      else p.res(m.result);
    }
  });

  const console_ = [];
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  sid = (await send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Log.enable");
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") {
      console_.push(m.params.entry.text);
    }
    if (m.method === "Runtime.exceptionThrown") {
      console_.push(
        ((m.params.exceptionDetails.exception || {}).description) || m.params.exceptionDetails.text,
      );
    }
  });

  await send("Emulation.setDeviceMetricsOverride", {
    width: W, height: H, deviceScaleFactor: 1, mobile: W < 700,
  });

  /* Dua media query hanya bisa dibuktikan kalau dipasang SEBELUM navigasi
     pertama: pakaiGL dibaca sekali saat mount, dan guard kaca
     prefers-reduced-transparency dievaluasi saat style dihitung. feats di
     bawah hanya menjaganya tidak dihapus oleh setEmulatedMedia berikutnya. */
  const sebelum = EMULASI.filter(([env]) => process.env[env])
    .map(([env, name]) => ({ name, value: process.env[env] }));
  if (sebelum.length) {
    await send("Emulation.setEmulatedMedia", { features: sebelum });
  }

  if (process.env.VL_LANG || process.env.VL_THEME || process.env.VL_SEED) {
    await send("Page.navigate", { url: URL_ });
    await sleep(700);
    /* Seed data ditulis SEBELUM reload: LabStore vanilla membaca localStorage
       saat modulnya di-parse (js/simulation.js:18 load()), dan store React juga
       membaca sekali saat inisialisasi — menulis setelah load hanya akan
       terlihat di navigasi berikutnya. */
    const seed = process.env.VL_SEED
      ? `localStorage.setItem("vl-secang-data", ${JSON.stringify(
          fs.readFileSync(process.env.VL_SEED, "utf8"),
        )});`
      : `localStorage.removeItem("vl-secang-data");`;
    await ev(
      seed +
      `localStorage.setItem("vl-secang-theme", ${JSON.stringify(process.env.VL_THEME || "light")});` +
      `localStorage.setItem("vl-secang-lang", ${JSON.stringify(process.env.VL_LANG || "id")});"ok"`,
    );
  }
  await send("Page.navigate", { url: URL_ });
  await sleep(Number(process.env.VL_SETTLE || 1600));

  if (process.env.VL_TAB) {
    /* Dua bentuk tombol di dua origin: React memberi id="tab-<sec>", vanilla
       hanya punya data-section (js/main.js:791 bindNav). Tanpa fallback ini,
       klik di vanilla diam-diam gagal dan section tetap display:none —
       clientWidth 0, jadi chart digambar pada lebar fallback 560. */
    await ev(
      `(function(){const b=document.getElementById("tab-${process.env.VL_TAB}")||` +
      `document.querySelector('.nav-btn[data-section="${process.env.VL_TAB}"]');` +
      `if(!b) return "NO_TAB"; b.click(); return "ok";})()`,
    );
    await sleep(700);
  }

  if (process.env.VL_LANG) {
    /* Bahasa hanya bisa dipindah lewat tombolnya. Versi vanilla menyimpan
       "id" sebagai nilai awal modul (js/i18n.js:521) dan TIDAK membaca
       localStorage — kunci vl-secang-lang baru dipakai sejak versi React,
       jadi menulis localStorage saja menghasilkan vanilla-ID vs React-EN.
       Status bahasa dibaca dari kelas .active pada .lang-en: dua origin
       men-set kelas itu dengan cara yang sama. */
    const clicked = await ev(
      `(function(){const want=${JSON.stringify(process.env.VL_LANG)};` +
      `const en=document.querySelector(".lang-en"); if(!en) return "NO_LANG_BTN";` +
      `const cur=en.classList.contains("active")?"en":"id"; if(cur===want) return "sudah";` +
      `(en.closest("button")||en.parentElement).click(); return "klik";})()`,
    );
    if (clicked !== "sudah") await sleep(1400); // view transition + handler langchange
  }
  if (process.env.VL_Q2) {
    await ev(process.env.VL_Q2);
    await sleep(Number(process.env.VL_WAIT || 800));
  }

  const feats = [];
  if (process.env.VL_MOTION === "reduce") {
    /* Geometri hanya bisa dibandingkan kalau reveal/countUp tidak berjalan:
       keduanya mengubah transform/opasitas selama ratusan ms, jadi tanpa
       reduksi dua origin berbeda puluhan piksel karena KAPAN dibaca, bukan
       karena tampilannya beda. */
    feats.push({ name: "prefers-reduced-motion", value: "reduce" });
  }
  /* Dipakai untuk menjatuhkan <BackgroundFX/> ke fallback CSS-nya; tanpa ini
     jalur itu tidak teruji sama sekali (mesin tes selalu punya WebGL2 dan
     prefers-contrast: none). */
  if (process.env.VL_CONTRAST) {
    feats.push({ name: "prefers-contrast", value: process.env.VL_CONTRAST });
  }

  /* Media print diset SEBELUM VL_Q dibaca: yang di-render printToPDF adalah
     DOM di bawah @media print, jadi pertanyaan tes harus dijawab di bawah
     media yang sama — membaca tanpa emulasi hanya menjawab "apa yang
     terlihat di layar", bukan "apa yang tercetak". */
  if (process.env.VL_PRINT || feats.length) {
    await send("Emulation.setEmulatedMedia", {
      media: process.env.VL_PRINT ? "print" : "", features: feats,
    });
    await sleep(250);
  }

  const out = process.env.VL_Q ? await ev(process.env.VL_Q) : "";

  if (process.env.VL_PDF) {
    const pdf = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true });
    fs.writeFileSync(process.env.VL_PDF, Buffer.from(pdf.data, "base64"));
  }
  if (process.env.VL_SHOT) {
    const shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(process.env.VL_SHOT, Buffer.from(shot.data, "base64"));
  }
  if (process.env.VL_OUT) fs.writeFileSync(process.env.VL_OUT, String(out));
  else console.log(out);
  if (process.env.VL_ERRORS) console.error("CONSOLE_ERRORS=" + JSON.stringify(console_));
  chrome.kill("SIGKILL");
  process.exit(0);
})().catch((e) => {
  console.error("FAIL", e.message);
  chrome.kill("SIGKILL");
  process.exit(1);
});
