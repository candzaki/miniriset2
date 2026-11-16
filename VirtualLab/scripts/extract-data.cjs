/* Ekstraktor modul data vanilla -> TypeScript.
   Memotong literal objek dengan pencocokan kurung (bukan regex) supaya
   isi kamus/materi tidak berubah satu karakter pun. */
const fs = require("fs");
const path = require("path");

/* Sumber oracle sejak M8 ada di folder saudara bernama
   VirtualLab.vanilla-backup; jalur diturunkan dari __dirname supaya skrip ini
   tetap jalan kalau repo dipindah ke mesin lain. */
const SRC = path.join(__dirname, "..", "..", "VirtualLab.vanilla-backup", "js");
const OUT = path.join(__dirname, "..", "src", "lib");

function read(f) {
  return fs.readFileSync(path.join(SRC, f), "utf8");
}

/* Cocokkan kurung mulai dari '{' yang sudah diketahui posisinya,
   dengan melewatkan string ('/"/`), escape, dan komentar. */
function extractObjectFrom(src, start) {
  let depth = 0, i = start, inStr = null, inLineComment = false, inBlockComment = false;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (inLineComment) { if (c === "\n") inLineComment = false; i++; continue; }
    if (inBlockComment) { if (c === "*" && n === "/") { inBlockComment = false; i += 2; continue; } i++; continue; }
    if (inStr) {
      if (c === "\\") { i += 2; continue; }
      if (c === inStr) inStr = null;
      i++; continue;
    }
    if (c === "/" && n === "/") { inLineComment = true; i += 2; continue; }
    if (c === "/" && n === "*") { inBlockComment = true; i += 2; continue; }
    if (c === '"' || c === "'" || c === "`") { inStr = c; i++; continue; }
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) return src.slice(start, i + 1); }
    i++;
  }
  throw new Error("kurung tidak seimbang mulai indeks " + start);
}

function extractObject(src, constName) {
  const decl = src.indexOf(constName);
  if (decl < 0) throw new Error("tidak menemukan " + constName);
  const start = src.indexOf("{", src.indexOf("=", decl));
  if (start < 0) throw new Error("tidak ada '{' setelah " + constName);
  return extractObjectFrom(src, start);
}

fs.mkdirSync(OUT, { recursive: true });

const header = (from, note) =>
  `/* =========================================================\n` +
  `   Otomatis dihasilkan dari ${from} — jangan disunting di sini;\n` +
  `   ubah sumber vanilla lalu jalankan ulang scripts/extract-data.cjs.\n` +
  `   ${note}\n` +
  `   ========================================================= */\n\n`;

/* ---- kamus i18n ----
   Sumbernya bukan satu literal: ada Object.assign(I18N.id/en, {...})
   ("v3 additions") setelahnya. Keduanya wajib ikut, kalau tidak
   79 key per bahasa hilang diam-diam. */
const i18nSrc = read("i18n.js");
const dict = extractObject(i18nSrc, "const I18N");

const assigns = [];
const assignRe = /Object\.assign\(\s*I18N\.(id|en)\s*,/g;
let m;
while ((m = assignRe.exec(i18nSrc))) {
  const start = i18nSrc.indexOf("{", m.index + m[0].length - 1);
  assigns.push({ lang: m[1], body: extractObjectFrom(i18nSrc, start) });
}

const assignTs = assigns
  .map((a) => `Object.assign(DICT.${a.lang}, ${a.body});`)
  .join("\n\n");

fs.writeFileSync(
  path.join(OUT, "dict.ts"),
  header("js/i18n.js (const I18N + Object.assign)", "Kamus dwibahasa; setiap nilai string atau array string.") +
    `export type DictValue = string | string[];\n` +
    `export const DICT: Record<string, Record<string, DictValue>> = ${dict};\n\n` +
    `/* v3 additions — disalin apa adanya dari sumber vanilla. */\n` +
    (assignTs ? assignTs + "\n" : ""),
);

/* ---- materi konten ---- */
const contentSrc = read("content.js");
const content = extractObject(contentSrc, "const CONTENT");
fs.writeFileSync(
  path.join(OUT, "content.ts"),
  header("js/content.js (const CONTENT)", "Materi teori, kuis, video, dan LKPD dalam pasangan {id, en}.") +
    `export const CONTENT = ${content} as const;\n`,
);

/* ---- set ikon ---- */
const iconsSrc = read("icons.js");
const icons = extractObject(iconsSrc, "const ICONS");
fs.writeFileSync(
  path.join(OUT, "icon-paths.ts"),
  header("js/icons.js (const ICONS)", "Markup SVG dalam namespace 24x24; dirender oleh components/Icon.tsx.") +
    `export const ICON_PATHS: Record<string, string> = ${icons};\n`,
);

/* ---- ikon nav (di-inline di index.html, bukan di icons.js) ---- */
const html = fs.readFileSync(path.join(SRC, "..", "index.html"), "utf8");
const navRe = /data-section="([^"]+)"[\s\S]{0,400}?<svg class="nav-ico"[^>]*>([\s\S]*?)<\/svg>/g;
const navIcons = [];
let nv;
while ((nv = navRe.exec(html))) navIcons.push({ section: nv[1], body: nv[2].trim() });
if (!navIcons.length) throw new Error("ikon nav tidak ditemukan di index.html");

fs.writeFileSync(
  path.join(OUT, "nav-icons.ts"),
  header("index.html (svg.nav-ico)", "Markup SVG per tombol navigasi, urut sesuai order tab.") +
    `export const NAV_ORDER = [${navIcons.map((n) => JSON.stringify(n.section)).join(", ")}] as const;\n` +
    `export type SectionName = (typeof NAV_ORDER)[number];\n\n` +
    `export const NAV_ICONS: Record<SectionName, string> = {\n` +
    navIcons.map((n) => `  ${JSON.stringify(n.section)}: ${JSON.stringify(n.body)},`).join("\n") +
    `\n};\n`,
);

console.log("ikon nav:", navIcons.map((n) => n.section).join(", "));

const countKeys = (obj) => Object.keys(obj).length;
/* Literal ini data murni dari sumber kita sendiri, jadi aman dievaluasi
   langsung — tidak perlu parser longgar. */
const asObject = (lit) => Function('"use strict"; return (' + lit + ");")();
let report = {};
try {
  /* Evaluasi file hasil, bukan hanya literal, supaya Object.assign
   (v3 additions) ikut terhitung. */
  const out = fs.readFileSync(path.join(OUT, "dict.ts"), "utf8")
    .replace(/export type [^;]+;/, "")
    .replace(/export const DICT[^=]+= /, "const DICT = ")
    .replace(/^import .*$/gm, "");
  const DICT = Function('"use strict"; ' + out + "; return DICT;")();
  const keys = new Set([...Object.keys(DICT.id), ...Object.keys(DICT.en)]);
  report.dict = {
    id: countKeys(DICT.id),
    en: countKeys(DICT.en),
    unik: keys.size,
    arrayValues: Object.values(DICT.id).filter(Array.isArray).length,
  };
  const missingEn = Object.keys(DICT.id).filter((k) => DICT.en[k] == null);
  const missingId = Object.keys(DICT.en).filter((k) => DICT.id[k] == null);
  if (missingEn.length) report.peringatan = { keyTanpaEn: missingEn, keyTanpaId: missingId };
} catch (e) { report.dict = "gagal: " + e.message; }
try {
  report.contentTop = Object.keys(asObject(content));
} catch (e) { report.content = "gagal: " + e.message; }
console.log(JSON.stringify(report, null, 2));
console.log("ditulis:", fs.readdirSync(OUT).join(", "));
