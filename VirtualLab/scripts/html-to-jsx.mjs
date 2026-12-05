/* html-to-jsx.mjs — ubah tiap <section> di index.html vanilla jadi komponen JSX.

   Alasannya mekanis, bukan malas: 624 baris markup yang ditulis ulang dengan
   tangan hampir pasti menyimpang (kelas, atribut data-*, urutan anak), dan
   penyimpangan itu diam — CSS cetak (style.css:2194 dst) dan selector JS
   bergantung pada keduanya.

   Terjemahan:
     class → className, for → htmlFor, atribut SVG → camelCase, style string → objek
     data-i18n="k" pada daun teks   → {t("k")}
     data-i18n-list="k"             → anak <li> dari array kamus
     data-i18n-placeholder/-title/-aria → prop
     data-icon="nama"               → <Icon name="nama" />
     data-goto="lab"                → onClick={() => goTo("lab")}
     <section> terluar              → dibuang; Shell React (components/Section.tsx)
                        yang memberi id + kelas "section"/"active"/"leaving" (F-A)

   Run inline (dt/dd/strong/small…) dicetak satu baris: JSX yang memecah tiap
   anak ke baris baru menyisipkan spasi yang tidak ada di sumber ("30mnt" jadi
   "30 mnt"). Node yang tidak dikenal dicatat di laporan, tidak dibuang diam-diam. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parse } from "node-html-parser";

/* Section yang sudah dirangkai dengan tangan (state, handler, komponen).
   Menggerukkannya ulang akan menghapus perakitan itu secara diam-diam, jadi
   generator berhenti di sini sampai file dihapus dari daftar. Penjaga paritas
   section beku adalah tests/compare-dom.cjs — ia membandingkan DOM yang
   DIRENDER, jauh lebih kuat daripada membandingkan sumber. */
const FROZEN = new Set(["lab", "data", "lkpd"]);
const FORCE = process.argv.includes("--force");

const SRC = process.argv[2] || "../VirtualLab.vanilla-backup/index.html";
const OUT_DIR = process.argv[3] || "src/sections";
mkdirSync(OUT_DIR, { recursive: true });

const html = readFileSync(SRC, "utf8");
const root = parse(html, { comment: true });
const report = { sections: [], notes: [], attributes: {}, elements: {} };

const INLINE = new Set(["a", "abbr", "b", "br", "code", "em", "i", "kbd", "mark", "s", "samp",
  "small", "span", "strong", "sub", "sup", "u", "var", "wbr", "path", "circle", "rect", "line",
  "polygon", "polyline", "ellipse", "use", "stop"]);

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

const RENAME = { class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan", readonly: "readOnly", playsinline: "playsInline", "aria-labelledby": "aria-labelledby" };
const SVG_RENAME = {
  "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray", "stroke-dashoffset": "strokeDashoffset",
  "fill-rule": "fillRule", "clip-rule": "clipRule", "clip-path": "clipPath",
  "stop-color": "stopColor", "stop-opacity": "stopOpacity", "fill-opacity": "fillOpacity",
  "stroke-opacity": "strokeOpacity", "xmlns:xlink": "xmlnsXlink", "xlink:href": "xlinkHref",
  "stroke-miterlimit": "strokeMiterlimit",
};
const BOOL = ["checked", "disabled", "multiple", "selected", "hidden", "controls", "autoplay", "muted", "loop", "playsinline"];

/* Lubang dinamis: id yang isinya di versi vanilla dibuat oleh JS, bukan markup.
   Tanpa peta ini, regenerasi menghapus tiap perakitan tangan yang sudah dipasang
   (dan markup sumber tetap benar — yang hilang hanya anaknya), jadi komponen
   React-nya tinggal dicangkokkan ke sini.
   children = host <div id=…> dipertahankan, anaknya dari komponen;
   replace  = host digantikan komponen (chart: komponennya yang merender <canvas>). */
const HOLES = {
  "hero-spectrum":   { kind: "replace", component: "HeroSpectrumChart" },
  "spectrum-canvas": { kind: "replace", component: "LabSpectrumChart" },
  "chart-a":         { kind: "replace", component: "DataLineChart", prop: "metric", value: "a" },
  "chart-yield":     { kind: "replace", component: "DataLineChart", prop: "metric", value: "yield" },
  "chart-ks":        { kind: "replace", component: "DataLineChart", prop: "metric", value: "KS" },
  "chart-spectra":   { kind: "replace", component: "DataSpectraChart" },
};

const str = (s) => JSON.stringify(s);
const attrStr = (a) => (a.length ? " " + a.join(" ") : "");

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, " ").replace(/&middot;/g, "·").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…").replace(/&asymp;/g, "≈").replace(/&lambda;/g, "λ").replace(/&Delta;/g, "Δ")
    .replace(/&times;/g, "×").replace(/&deg;/g, "°").replace(/&frac12;/g, "½").replace(/&plusmn;/g, "±")
    .replace(/&sup(\d);/g, (_, d) => ({ "1": "¹", "2": "²", "3": "³" })[d] || d)
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}

const needsHtml = (s) => /<\/?(?:sup|sub|em|strong|b|i|code|small)\b|<br\b/.test(s);

function jsxText(text) {
  return text.replace(/[{}]/g, (c) => "\\" + c).replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function attrs(el, ctx, flags) {
  const out = [];
  const raw = el.attributes || {};
  // data-i18n-* menghasilkan prop yang sama dengan atribut polos di sebelahnya
  // (mis. data-i18n-aria + aria-label); kalau keduanya ada, terjemahan yang menang.
  const i18nProp = new Set();
  for (const [name, value] of Object.entries(raw)) {
    if (!name.startsWith("data-i18n-") || name === "data-i18n" || name === "data-i18n-list") continue;
    const kind = name.slice("data-i18n-".length);
    const prop = { placeholder: "placeholder", title: "title", aria: "aria-label" }[kind];
    if (prop) i18nProp.add(prop);
  }
  const seen = new Set();
  if (raw.id) out.push(`id=${str(raw.id)}`);
  if (raw.class) out.push(`className=${str(raw.class)}`);
  for (const [name, value] of Object.entries(raw)) {
    report.attributes[name] = (report.attributes[name] || 0) + 1;
    if (["id", "class", "data-i18n", "data-i18n-list", "data-icon", "data-goto", "data-section"].includes(name)) continue;
    if (name.startsWith("data-i18n-")) {
      const kind = name.slice("data-i18n-".length);
      const prop = { placeholder: "placeholder", title: "title", aria: "aria-label" }[kind];
      if (!prop) { report.notes.push(`i18n-attr tak dikenal: ${name}`); continue; }
      out.push(`${prop}={t(${str(value)})}`);
      flags.usesT = true;
      flags.keys.add(value);
      continue;
    }
    if (name.startsWith("data-") || name.startsWith("aria-")) {
      if (i18nProp.has(name)) continue;
      out.push(`${name}=${str(value)}`);
      seen.add(name);
      continue;
    }
    const key = ctx.svg ? SVG_RENAME[name] || name : RENAME[name] || name;
    if (i18nProp.has(key)) continue;
    if (seen.has(key)) { report.notes.push(`atribut ganda ${key} pada ${el.tagName}`); continue; }
    seen.add(key);
    if (BOOL.includes(name)) { out.push(value === "" ? key : `${key}=${str(value)}`); continue; }
    if (name === "style") {
      const parts = value.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
        const i = d.indexOf(":");
        return [d.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()), d.slice(i + 1).trim()];
      });
      out.push(`style={{${parts.map(([k, v]) => `${k}: ${str(v)}`).join(", ")}}}`);
      continue;
    }
    out.push(`${key}=${str(value)}`);
  }
  return out;
}

/* js/icons.js: hydrateIcons() mengisi innerHTML elemen [data-icon], jadi HOST
   element tetap ada (dan kelasnya, mis. .why-ico / .card-glyph, dipakai CSS)
   dengan svg.ico.ico-static di dalamnya. Mengganti host dengan <svg> langsung
   membuat React kehilangan satu lapis styling. */
function iconTag(el, a, flags) {
  flags.usesIcon = true;
  const tag = el.tagName.toLowerCase();
  return `<${tag}${attrStr(a)}><Icon name=${str(el.attributes["data-icon"])} className="ico-static" /></${tag}>`;
}

function iconBlock(el, a, flags, pad) {
  flags.usesIcon = true;
  const tag = el.tagName.toLowerCase();
  return `${pad}<${tag}${attrStr(a)}>\n${pad}  <Icon name=${str(el.attributes["data-icon"])} className="ico-static" />\n${pad}</${tag}>\n`;
}

function renderInline(el, ctx, flags) {
  const tag = el.tagName.toLowerCase();
  const raw = el.attributes || {};
  const a = attrs(el, ctx, flags);
  if (raw["data-icon"]) return iconTag(el, a, flags);
  if (VOID.has(tag)) return `<${tag}${attrStr(a)} />`;
  let inner = "";
  for (const kid of el.childNodes || []) {
    if (kid.nodeType === 3) inner += jsxText(decodeEntities(kid.text));
    else if (kid.nodeType === 1) inner += renderInline(kid, ctx.svg ? ctx : { svg: tag === "svg" ? true : ctx.svg }, flags);
  }
  const k = raw["data-i18n"];
  if (k && !(el.childNodes || []).some((c) => c.nodeType === 1)) {
    flags.usesT = true;
    flags.keys.add(k);
    inner = `{t(${str(k)})}`;
  }
  return `<${tag}${attrStr(a)}>${inner}</${tag}>`;
}

function walk(node, depth, ctx, flags) {
  const pad = "  ".repeat(depth);
  if (node.nodeType === 8) {
    const c = (node.rawText || "").trim();
    return c ? `${pad}{/* ${c.replace(/\*\//g, "* /")} */}\n` : "";
  }
  if (node.nodeType === 3) {
    const text = decodeEntities(node.text);
    /* BAHAYA: teks yang hanya berisi whitespace dibuang, padahal di HTML ia
       adalah spasi antar-kata. Untuk dua bersaudara INLINE hasilnya hilang dari
       layar — "Catatan:</strong>\n<span>Data" menjadi "Catatan:Data". Spasi itu
       ditulis tangan sebagai {" "} di src/sections/beranda.tsx; regenerasi akan
       membuangnya lagi, dan pass teks tergambar tests/compare-dom.cjs yang akan
       menjerit (bukan compare-geometry saja, seperti pertama kali kejadiannya). */
    if (!text.trim()) return "";
    return `${pad}${jsxText(text.trim())}\n`;
  }
  const el = node;
  const tag = (el.tagName || "").toLowerCase();
  if (!tag) return "";
  report.elements[tag] = (report.elements[tag] || 0) + 1;
  const raw = el.attributes || {};
  const kids = (el.childNodes || []).filter((c) => c.nodeType === 1 || c.nodeType === 3 || c.nodeType === 8);

  const hole = raw.id ? HOLES[raw.id] : null;
  if (hole) {
    flags.holes.add(hole.component);
    const a = attrs(el, ctx, flags);
    if (hole.kind === "replace") {
      const extra = hole.prop ? ` ${hole.prop}=${str(hole.value)}` : "";
      return `${pad}<${hole.component}${attrStr(a)}${extra} />\n`;
    }
    return `${pad}<${tag}${attrStr(a)}>\n${pad}  <${hole.component}${hole.prop ? ` ${hole.prop}=${str(hole.value)}` : ""} />\n${pad}</${tag}>\n`;
  }

  if (raw["data-i18n-list"]) {
    flags.usesTList = true;
    flags.listKeys.push(raw["data-i18n-list"]);
    // HOST (ul/ol) harus tetap ada: yang hilang dari kamus hanya anak <li>-nya.
    const a = attrs(el, ctx, flags);
    return `${pad}<${tag}${attrStr(a)}>\n${pad}  {tList(${str(raw["data-i18n-list"])}).map((item, i) => (\n${pad}    <li key={i}>{item}</li>\n${pad}  ))}\n${pad}</${tag}>\n`;
  }

  const hasElKid = kids.some((c) => c.nodeType === 1);
  const allInline = kids.every((c) => c.nodeType === 3 || INLINE.has((c.tagName || "").toLowerCase()));
  if (allInline && hasElKid) {
    const a = attrs(el, ctx, flags);
    if (raw["data-icon"]) return pad + iconTag(el, a, flags) + "\n";
    if (VOID.has(tag)) return `${pad}<${tag}${attrStr(a)} />\n`;
    let line = `${pad}<${tag}${attrStr(a)}>`;
    const childCtx = tag === "svg" ? { svg: true } : ctx;
    for (const kid of kids) {
      if (kid.nodeType === 3) line += jsxText(decodeEntities(kid.text));
      else line += renderInline(kid, childCtx, flags);
    }
    return line + `</${tag}>\n`;
  }

  const childCtx = tag === "svg" ? { svg: true } : ctx;
  const a = attrs(el, childCtx, flags);
  if (raw["data-goto"]) {
    flags.usesGoTo = true;
    a.push(`onClick={() => goTo(${str(raw["data-goto"])})}`);
  }
  if (raw["data-icon"]) return iconBlock(el, a, flags, pad);
  if (VOID.has(tag)) return `${pad}<${tag}${attrStr(a)} />\n`;

  const i18nKey = raw["data-i18n"];
  const textOnly = kids.every((c) => c.nodeType === 3);
  let body = "";
  if (i18nKey && textOnly) {
    flags.usesT = true;
    flags.keys.add(i18nKey);
    const src = decodeEntities(kids.map((c) => c.text).join(""));
    body = needsHtml(src)
      ? `${pad}  <T k=${str(i18nKey)} html />\n`
      : `${pad}  {t(${str(i18nKey)})}\n`;
    if (needsHtml(src)) flags.usesTHtml = true;
  } else {
    if (i18nKey) {
      report.notes.push(`data-i18n di elemen yang punya anak elemen: ${tag}#${raw.id || "-"} key=${i18nKey} — markup asli dipertahankan, cek manual`);
    }
    for (const kid of kids) body += walk(kid, depth + 1, childCtx, flags);
  }
  return `${pad}<${tag}${attrStr(a)}>\n${body}${pad}</${tag}>\n`;
}

for (const sec of root.querySelectorAll("section.section")) {
  const id = (sec.attributes.id || "").replace(/^section-/, "");
  if (!id) { report.notes.push("section tanpa id"); continue; }
  const flags = { holes: new Set(), keys: new Set(), listKeys: [], usesT: false, usesTl: false, usesTList: false, usesIcon: false, usesGoTo: false, usesTHtml: false };
  let code = "";
  for (const kid of sec.childNodes || []) code += walk(kid, 3, { svg: false }, flags);

  const imports = [];
  if (flags.usesT || flags.usesTList) imports.push(`import { useI18n } from "@/lib/i18n";`);
  if (flags.usesIcon) imports.push(`import { Icon } from "@/components/Icon";`);
  if (flags.usesTHtml) imports.push(`import { T } from "@/components/T";`);
  if (flags.usesGoTo) imports.push(`import { useUi } from "@/lib/store";`);
  if (flags.holes.size) imports.push(`import { ${[...flags.holes].sort().join(", ")} } from "@/sections/dynamic/charts";`);

  report.sections.push({ id, i18nKeys: flags.keys.size, lists: flags.listKeys.length, holes: [...flags.holes] });
  if (FROZEN.has(id) && !FORCE) {
    report.sections.push({ id, skipped: "beku (dirangkai dengan tangan)" });
    continue;
  }
  const Name = id.charAt(0).toUpperCase() + id.slice(1);
  const body =
    `/* Dihasilkan oleh scripts/html-to-jsx.mjs dari ../VirtualLab.vanilla-backup/index.html.\n` +
    `   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,\n` +
    `   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis\n` +
    `   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */\n` +
    (imports.length ? imports.join("\n") + "\n\n" : "") +
    `export function ${Name}Section() {\n` +
    (flags.usesT || flags.usesTList
      ? `  const {${flags.usesT ? " t" : ""}${flags.usesTList ? (flags.usesT ? ", tList" : "tList") : ""} } = useI18n();\n`
      : "") +
    (flags.usesGoTo ? `  const goTo = useUi((s) => s.goTo);\n` : "") +
    `  return (\n    <>\n${code}    </>\n  );\n}\n`;
  writeFileSync(`${OUT_DIR}/${id}.tsx`, body);
}

console.log(JSON.stringify(report, null, 2));
