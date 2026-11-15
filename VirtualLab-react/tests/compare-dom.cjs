/* compare-dom.cjs — bandingkan pohon DOM tiap section React vs oracle vanilla.

   Generator markup cuma terbukti benar kalau strukturnya sama, bukan kalau
   "kelihatannya mirip". Yang dibandingkan: tag + kelas + id + teks, per elemen,
   berurutan. Perbedaan pada wadah dinamis (theory-list, data-tbody, hero-swatches)
   diharapkan dan dicatat sebagai HARUS-DIISI, bukan sebagai kesalahan markup. */
const { execFileSync } = require("child_process");
const { diffLines } = require("diff");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PORT_BASE = Number(process.env.DOM_PORT || 9460);

/* Seed default: tanpa baris, tabel Data hanya kerangka (66 node) dan gate
   ini menyatakan "identik" tanpa membandingkan satu sel pun. Kosong tetap
   bisa diuji: VL_SEED="". */
const SEED = process.env.VL_SEED ?? "tests/fixtures/mixed-rows.json";

const SIG_EXPR = `(() => {
  const SKIP_TEXT = new Set(["", " "]);
  function norm(s) { return String(s || "").replace(/\\s+/g, " ").trim(); }
  function sig(el, depth, out) {
    const cs = norm(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className);
    const tag = el.tagName.toLowerCase();
    const id = el.id ? "#" + el.id : "";
    const own = norm(Array.prototype.filter.call(el.childNodes, (n) => n.nodeType === 3).map((n) => n.textContent).join(""));
    out.push("  ".repeat(depth) + tag + id + (cs ? "." + cs.split(" ").join(".") : "") + (own ? " :: " + own.slice(0, 60) : ""));
    for (const kid of el.children) sig(kid, depth + 1, out);
    return out;
  }
  const res = {};
  for (const sec of document.querySelectorAll("section.section")) {
    res[sec.id.replace("section-", "")] = sig(sec, 0, []).join("\\n");
  }
  return JSON.stringify(res);
})()`;

function capture(url, port) {
  const out = path.join(os.tmpdir(), "vl-dom-" + port + ".json");
  execFileSync("node", [path.join(__dirname, "cdp-eval.cjs")], {
    env: { ...process.env, VL_URL: url, VL_PORT: String(port), VL_W: "1440", VL_H: "900",
      /* Tanpa seed, tabel Data dan isi LKPD berada di keadaan kosong: gate
         ini pernah melaporkan "data: identik" untuk kerangka 66 node saja. */
      VL_SEED: SEED,
      VL_LANG: process.env.VL_LANG || "id", VL_THEME: "light", VL_Q: SIG_EXPR, VL_OUT: out },
    stdio: ["ignore", "inherit", "inherit"],
  });
  return JSON.parse(fs.readFileSync(out, "utf8"));
}

const van = capture(process.env.VANILLA_URL || "http://127.0.0.1:8080/", PORT_BASE);
const rea = capture(process.env.REACT_URL || "http://localhost:5173/", PORT_BASE + 1);

let bad = 0;
for (const id of Object.keys(van)) {
  const a = van[id], b = rea[id] || "";
  const parts = diffLines(a, b);
  const removed = parts.filter((p) => p.removed).length;
  const added = parts.filter((p) => p.added).length;
  console.log(`${id}: ${a.split("\n").length} node, ${removed || added ? removed + " blok hilang / " + added + " blok tambahan" : "identik"}`);
  if (removed || added) {
    bad++;
    for (const p of parts) {
      if (p.value.trim()) console.log((p.added ? "  + " : p.removed ? "  - " : "  · ") + p.value.trimEnd().replace(/\n/g, "\n    ").slice(0, 1400));
    }
  }
}
console.log(bad ? `\n${bad} section berbeda.` : "\nSemua section identik secara struktural.");
process.exit(bad ? 1 : 0);
