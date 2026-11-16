/* Brazilein — geometri 3D hasil rekor PubChem CID 6453902 (C₁₆H₁₂O₅,
   284,26 g/mol), 33 atom / 36 ikatan, berkas V2000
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
export const RUMUS = "C₁₆H₁₂O₅";
export const MASSA = "284,26 g/mol";

export const ATOM: Atom[] = [
  { el: "O", x: -2.5165, y: 2.0031, z: 0.0912 },
  { el: "O", x: -0.0346, y: 2.3509, z: 1.5004 },
  { el: "O", x: 3.6829, y: -2.6854, z: 0.5069 },
  { el: "O", x: 5.2828, y: -0.5729, z: -0.3146 },
  { el: "O", x: -5.1126, y: -1.9336, z: -0.0598 },
  { el: "C", x: -0.1096, y: 1.9132, z: 0.1402 },
  { el: "C", x: 1.2198, y: 2.2545, z: -0.5509 },
  { el: "C", x: -0.2109, y: 0.3998, z: 0.1032 },
  { el: "C", x: 2.0012, y: 0.9918, z: -0.3191 },
  { el: "C", x: 1.1766, y: -0.0819, z: 0.0517 },
  { el: "C", x: -1.3317, y: 2.5269, z: -0.5227 },
  { el: "C", x: -1.4094, y: -0.2123, z: -0.0147 },
  { el: "C", x: -2.6271, y: 0.621, z: 0.0112 },
  { el: "C", x: 3.3741, y: 0.84, z: -0.4595 },
  { el: "C", x: 1.7424, y: -1.3134, z: 0.3498 },
  { el: "C", x: -1.5663, y: -1.6475, z: -0.2127 },
  { el: "C", x: 3.9359, y: -0.4063, z: -0.1891 },
  { el: "C", x: 3.1262, y: -1.4733, z: 0.2205 },
  { el: "C", x: -3.8454, y: 0.0622, z: -0.0012 },
  { el: "C", x: -2.7738, y: -2.226, z: -0.2403 },
  { el: "C", x: -4.004, y: -1.4108, z: -0.0903 },
  { el: "H", x: 1.7168, y: 3.1164, z: -0.0943 },
  { el: "H", x: 1.103, y: 2.4103, z: -1.6291 },
  { el: "H", x: -1.3481, y: 3.6116, z: -0.3703 },
  { el: "H", x: -1.3708, y: 2.3374, z: -1.6033 },
  { el: "H", x: 3.9896, y: 1.6803, z: -0.7652 },
  { el: "H", x: 1.1378, y: -2.141, z: 0.7034 },
  { el: "H", x: 0.7261, y: 1.922, z: 1.928 },
  { el: "H", x: -0.701, y: -2.2769, z: -0.3687 },
  { el: "H", x: -4.7482, y: 0.6615, z: 0.0437 },
  { el: "H", x: -2.8862, y: -3.294, z: -0.3867 },
  { el: "H", x: 2.9801, y: -3.3034, z: 0.7716 },
  { el: "H", x: 5.6802, y: 0.2667, z: -0.6032 },
];

/** Pasangan indeks ke ATOM; ikatan rangkap ditampilkan sebagai satu silinder,
    sama seperti model ruang-isi-untuk-pembelajaran pada umumnya. */
export const IKATAN: ReadonlyArray<readonly [number, number]> = [
  [0, 10], [0, 12], [1, 5], [1, 27], [2, 17], [2, 31],
  [3, 16], [3, 32], [4, 20], [5, 6], [5, 7], [5, 10],
  [6, 8], [6, 21], [6, 22], [7, 9], [7, 11], [8, 9],
  [8, 13], [9, 14], [10, 23], [10, 24], [11, 12], [11, 15],
  [12, 18], [13, 16], [13, 25], [14, 17], [14, 26], [15, 19],
  [15, 28], [16, 17], [18, 20], [18, 29], [19, 20], [19, 30],
];
