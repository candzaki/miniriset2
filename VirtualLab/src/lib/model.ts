/* =========================================================
   model.ts — Model matematika simulasi ekstraksi kayu secang
   Dipindah dari js/model.js. Badan matematika disalin verbatim:
   setiap perubahan angka membuat hasil React berbeda dari
   versi vanilla yang jadi pembanding.
   Semua nilai adalah model/tren yang diharapkan (bukan data
   eksperimen final), sesuai deskripsi kualitatif proposal.
   ========================================================= */

export type Lang = "id" | "en";
export type L10n = { id: string; en: string };

export const TEMPS = [40, 50, 60, 70, 80] as const;
export type Temp = (typeof TEMPS)[number];

export interface Solvent {
  name: L10n;
  short: L10n;
  factorExtract: number;
  factorYield: number;
  factorA: number;
  lamdaShift: number;
}

export const SOLVENTS: Record<string, Solvent> = {
  water:    { name: { id: "Akuades", en: "Distilled water" }, short: { id: "Akuades", en: "Water" },
              factorExtract: 1.00, factorYield: 1.00, factorA: 1.00, lamdaShift: 0 },
  etanol50: { name: { id: "Bio-etanol 50%", en: "Bio-ethanol 50%" }, short: { id: "Bio-etanol 50%", en: "Ethanol 50%" },
              factorExtract: 1.12, factorYield: 1.10, factorA: 1.08, lamdaShift: 6 },
};

export interface Ratio {
  factorConc: number;
  factorYield: number;
}

export const RATIOS: Record<string, Ratio> = {
  "1:10": { factorConc: 1.15, factorYield: 0.85 },
  "1:15": { factorConc: 1.00, factorYield: 1.00 },
  "1:20": { factorConc: 0.85, factorYield: 1.15 },
};

/* Bentuk baris tersimpan sengaja memuat pasangan {id,en} (solventName,
   solventShort) — sama persis dengan payload localStorage versi vanilla,
   supaya data catatan guru lama tetap terbaca. */
export interface LabResult {
  temp: number;
  solvent: string;
  ratio: string;
  solventName: L10n;
  solventShort: L10n;
  lamdaMax: number;
  A: number;
  L: number;
  a: number;
  b: number;
  KS: number;
  yield: number;
  conc: number;
  color: string;
}

export interface SpectrumPoint {
  wl: number;
  A: number;
}

// Ekstraksi (transfer massa) sebagai fungsi suhu, jenuh mendekati maksimum.
function massTransfer(T: number): number {
  if (T <= 35) return 0;
  return 1 - Math.exp(-0.06 * (T - 35));
}

// Degradasi termal mulai signifikan di atas 65 °C.
function degradation(T: number): number {
  const dT = Math.max(0, T - 65);
  return Math.exp(-0.0016 * dT * dT);
}

// Konsentrasi brazilein relatif (0..1) pada suhu T.
function brazilein(T: number): number {
  return massTransfer(T) * degradation(T);
}

/** Hitung seluruh respons untuk satu kondisi percobaan. */
export function compute(T: number | string, solventKey: string, ratioKey: string): LabResult {
  const t = Number(T);
  const solv = SOLVENTS[solventKey] || SOLVENTS.water;
  const ratio = RATIOS[ratioKey] || RATIOS["1:15"];

  const base = brazilein(t);
  const conc = Math.min(1, base * solv.factorExtract * ratio.factorConc);

  const degradationLoss = 1 - degradation(t); // 0..1, makin besar makin coklat

  const lamdaMax = 538 + solv.lamdaShift;

  const A = +(1.10 * conc * solv.factorA).toFixed(3);
  const L = +(82 - 38 * conc - 10 * degradationLoss).toFixed(1);
  const a = +(55 * conc).toFixed(1);
  const b = +(12 + 18 * conc + 25 * degradationLoss).toFixed(1);
  const KS = +(13 * Math.pow(conc, 1.5)).toFixed(2);

  const yieldBase = 32 * (1 - Math.exp(-0.045 * (t - 30)));
  const yieldPct = +(yieldBase * solv.factorYield * ratio.factorYield).toFixed(1);

  return {
    temp: t,
    solvent: solventKey,
    ratio: ratioKey,
    solventName: solv.name,
    solventShort: solv.short,
    lamdaMax,
    A,
    L,
    a,
    b,
    KS,
    yield: yieldPct,
    conc,
    color: labToCssColor(L, a, b),
  };
}

/** Konversi CIE L*a*b* → warna CSS (hex) melalui XYZ (D65) → sRGB. */
export function labToCssColor(L: number, a: number, b: number): string {
  const refX = 0.95047, refY = 1.00000, refZ = 1.08883;
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;

  const finv = (t: number) => {
    const t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  };
  const X = refX * finv(fx);
  const Y = refY * finv(fy);
  const Z = refZ * finv(fz);

  const r = X * 3.2406 + Y * -1.5372 + Z * -0.4986;
  const g = X * -0.9689 + Y * 1.8758 + Z * 0.0415;
  const bl = X * 0.0557 + Y * -0.2040 + Z * 1.0570;

  const gamma = (c: number) => {
    const v = Math.min(1, Math.max(0, c));
    return v > 0.0031308 ? 1.055 * Math.pow(v, 1 / 2.4) - 0.055 : 12.92 * v;
  };
  const toHex = (c: number) => Math.round(gamma(c) * 255).toString(16).padStart(2, "0");
  return "#" + toHex(r) + toHex(g) + toHex(bl);
}

/** Serapan pada panjang gelombang wl (nm) untuk kondisi tertentu. */
export function spectrumAt(wl: number, result: LabResult): number {
  const A0 = result.A;
  const lam = result.lamdaMax;
  /* Baris `degradationLoss` di js/model.js adalah kode mati (tidak pernah
     dibaca, tanpa efek samping) — tidak diport. */

  // Puncak utama brazilein (Gaussian).
  const gauss = (mu: number, sigma: number, amp: number) =>
    amp * Math.exp(-Math.pow(wl - mu, 2) / (2 * sigma * sigma));

  let y = gauss(lam, 55, A0);
  y += gauss(lam - 90, 45, 0.35 * A0);      // pita sekunder ≈ 445 nm
  y += gauss(300, 70, 0.30 * A0);            // ekor UV (brazilin ≈ 285 nm)
  // Pita lebar produk degradasi (kecoklatan) muncul pada suhu berlebih.
  y += gauss(455, 80, 0.55 * A0 * (1 - degradation(result.temp)));

  return Math.max(0, y);
}

/** Bangun serangkaian titik spektrum 380–700 nm. */
export function spectrumSeries(result: LabResult, step = 4): SpectrumPoint[] {
  const pts: SpectrumPoint[] = [];
  for (let wl = 380; wl <= 700; wl += step) {
    pts.push({ wl, A: +spectrumAt(wl, result).toFixed(4) });
  }
  return pts;
}

/** Data contoh: 5 suhu pada akuades, rasio 1:15. */
export function demoData(): LabResult[] {
  return TEMPS.map((t) => compute(t, "water", "1:15"));
}
