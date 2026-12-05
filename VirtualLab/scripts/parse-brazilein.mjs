/* parse-brazilein.mjs — src/data/brazilein.ts dari berkas SDF yang di-vendor.

   Berkas sumber disimpan di scripts/vendor/ supaya angka model bisa dibangun
   ulang tanpa jaringan: pubchem.ncbi.nlm.nih.gov tidak selalu bisa di-resolve
   dari jaringan tempat repo ini disunting (perlu --resolve manual), dan
   koordinat yang tidak bisa direproduksi adalah koordinat yang akan dipercaya
   orang begitu saja.

   Cara pakai: node scripts/parse-brazilein.mjs
   Format V2000: baris 4 = counts (aa bb ... V2000), lalu bb? tidak — aa baris
   atom, lalu bb baris ikatan, sampai "M  END". */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const AKAR = path.resolve(import.meta.dirname, "..");
const SDF = path.join(AKAR, "scripts/vendor/brazilein-6453902-3d.sdf");
const TUJUAN = path.join(AKAR, "src/data/brazilein.ts");

const baris = readFileSync(SDF, "utf8").split(/\r?\n/);
const counts = baris[3];
const [, aa, bb] = counts.match(/^\s*(\d+)\s+(\d+)/) ?? [];
if (!aa || !bb) throw new Error(`baris counts tidak terbaca: ${JSON.stringify(counts)}`);

const atom = [];
for (let i = 0; i < Number(aa); i++) {
  const l = baris[4 + i];
  /* Kolom V2000 tetap: x(10) y(10) z(10) spasi(2) simbol. Membaca per-lebar
     lebih aman daripada split() karena koordinat negatif bisa menempel. */
  const x = Number(l.slice(0, 10));
  const y = Number(l.slice(10, 20));
  const z = Number(l.slice(20, 30));
  const el = l.slice(31, 34).trim();
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !el) {
    throw new Error(`baris atom ${i + 1} tidak terbaca: ${JSON.stringify(l)}`);
  }
  atom.push({ el, x, y, z });
}

const ikat = [];
for (let i = 0; i < Number(bb); i++) {
  const l = baris[4 + Number(aa) + i];
  const [, a, b] = l.match(/^\s*(\d+)\s+(\d+)/) ?? [];
  if (!a || !b) throw new Error(`baris ikatan ${i + 1} tidak terbaca: ${JSON.stringify(l)}`);
  ikat.push([Number(a) - 1, Number(b) - 1]);
}

const akhir = baris[4 + Number(aa) + Number(bb)];
if (!akhir?.startsWith("M  END")) throw new Error(`blok koneksi tidak ditutup M  END: ${JSON.stringify(akhir)}`);

const rumusEmpat = ["C", "H", "O"].map((el) => [el, atom.filter((a) => a.el === el).length]);
const rumus = rumusEmpat.filter(([, n]) => n).map(([el, n]) => el + (n > 1 ? String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[d]) : "")).join("");

const barisTs = atom.map((a) => `  { el: "${a.el}", x: ${a.x}, y: ${a.y}, z: ${a.z} },`);
const ikatTs = [];
for (let i = 0; i < ikat.length; i += 6) {
  ikatTs.push("  " + ikat.slice(i, i + 6).map(([a, b]) => `[${a}, ${b}]`).join(", ") + ",");
}

writeFileSync(
  TUJUAN,
  `/* Brazilein — geometri 3D hasil rekor PubChem CID 6453902 (C₁₆H₁₂O₅,
   284,26 g/mol), ${atom.length} atom / ${ikat.length} ikatan, berkas V2000
   record_type=3d. ANGKA INI DIHASILKAN OLEH scripts/parse-brazilein.mjs dari
   scripts/vendor/brazilein-6453902-3d.sdf — jangan disunting dengan tangan;
   ubah berkas sumber lalu jalankan ulang skripnya.
   Sumber: https://pubchem.ncbi.nlm.nih.gov/compound/6453902 */

export type Unsur = "C" | "H" | "O";

export interface Atom {
  el: Unsur;
  /** Ångström, kerangka acuan koordinat PubChem (belum dipusatkan). */
  x: number;
  y: number;
  z: number;
}

export const CID = 6453902;
export const NAMA = "Brazilein";
export const RUMUS = "${rumus}";
export const MASSA = "284,26 g/mol";

export const ATOM: Atom[] = [
${barisTs.join("\n")}
];

/** Pasangan indeks ke ATOM; ikatan rangkap ditampilkan sebagai satu silinder,
    sama seperti model ruang-isi-untuk-pembelajaran pada umumnya. */
export const IKATAN: ReadonlyArray<readonly [number, number]> = [
${ikatTs.join("\n")}
];
`,
);

console.log(`${path.relative(AKAR, TUJUAN)} dituliskan: ${atom.length} atom (${rumusEmpat.map(([e, n]) => e + n).join(" ")}), ${ikat.length} ikatan`);
