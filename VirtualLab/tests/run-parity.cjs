/* Tes paritas numerik: React vs oracle vanilla (:8080).
   Pakai: node tests/run-parity.cjs        (butuh server vanilla + Chrome)
   Ekspresi fixture dan daftar kasusnya hidup di fixture-cases.ts, jadi
   kedua sisi selalu menguji input yang sama. */
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PORT = process.env.PARITY_PORT || "9453";
const VANILLA_URL = process.env.VANILLA_URL || "http://127.0.0.1:8080/";

function bundle() {
  const out = path.join(os.tmpdir(), "vl-parity-bundle.mjs");
  execFileSync("npx", ["esbuild", "tests/parity-entry.ts", "--bundle", "--format=esm",
    `--outfile=${out}`, "--alias:@=./src", "--platform=browser", "--target=es2022",
    "--log-level=error"], { cwd: ROOT, stdio: ["ignore", "inherit", "inherit"] });
  return out;
}

async function main() {
  const entry = bundle();
  const mod = await import(pathToFileURL(entry).href);

  const out = path.join(os.tmpdir(), "vl-parity-vanilla.json");
  execFileSync("node", [path.join(__dirname, "cdp-eval.cjs")], {
    env: { ...process.env, VL_URL: VANILLA_URL, VL_PORT: PORT, VL_W: "1440", VL_H: "900",
      VL_Q: mod.vanillaExpression(), VL_OUT: out },
    stdio: ["ignore", "inherit", "inherit"],
  });
  const vanilla = JSON.parse(fs.readFileSync(out, "utf8"));
  const react = JSON.parse(mod.reactFixture());

  let diffs = 0;
  let checked = 0;
  for (const group of ["combos", "spec", "lab", "ph"]) {
    const a = vanilla[group] || [];
    const b = react[group] || [];
    checked += a.length;
    if (a.length !== b.length) {
      diffs++;
      console.log(`${group}: jumlah berbeda (vanilla ${a.length}, react ${b.length})`);
      continue;
    }
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) continue;
      diffs++;
      if (diffs <= 12) {
        console.log(`${group}[${i}]\n  vanilla: ${a[i].slice(0, 160)}\n  react  : ${b[i].slice(0, 160)}`);
      }
    }
  }
  console.log(`${checked} nilai diperiksa, ${diffs} selisih.`);
  process.exit(diffs ? 1 : 0);
}

main().catch((e) => {
  console.error("PARITY ERROR:", e.message);
  process.exit(2);
});
