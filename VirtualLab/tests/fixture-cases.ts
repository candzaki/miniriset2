/* Tabel kasus fixture numerik — SATU sumber untuk kedua sisi perbandingan.
   Kalau sisi browser dan sisi Node memakai daftar kasus berbeda, tesnya
   tidak membuktikan apa pun; karena itu kasusnya diekspor, bukan disalin. */
import type { LabResult, SpectrumPoint } from "@/lib/model";

export const TEMPS = [40, 50, 60, 70, 80];
export const SOLVENTS = ["water", "etanol50"];
export const RATIOS = ["1:10", "1:15", "1:20"];

/** Ekstrem L*a*b* — menguji labToCssColor di gamut, di luar gamut, dan netral. */
export const LAB_CASES: [number, number, number][] = [
  [0, 0, 0], [100, 0, 0], [50, 100, 0], [0, 0, 100],
  [95, 0, 0], [10, 0, 0], [0, 0, 95], [95, 0, 95],
  [80, 0, 80], [0, 80, 0], [45, 55, 25], [62, 48, 66],
  [20, 20, 20], [80, 80, 80], [100, 100, 100], [0, 0, 0],
];

/** Seluruh rentang slider pH, langkah 0,5 — fungsi ini menggerakkan strip dan --thumb-color. */
export const PH_CASES: number[] = [];
for (let p = 1; p <= 14; p += 0.5) PH_CASES.push(p);

/* Badan fixture yang sama untuk kedua sisi. compute/spectrumSeries/
   labToCssColor/phColor disuntik sebagai argumen supaya tidak ada duplikasi
   pemanggilan, dan tidak ada string yang dikompilasi jadi kode. */
export function buildFixture(
  compute: (T: number, s: string, r: string) => LabResult,
  spectrumSeries: (r: LabResult) => SpectrumPoint[],
  labToCssColor: (L: number, a: number, b: number) => string,
  phColor: (p: number) => string,
) {
  const combos: string[] = [];
  const spec: string[] = [];
  const lab: string[] = [];
  const ph: string[] = [];
  for (const T of TEMPS)
    for (const s of SOLVENTS)
      for (const r of RATIOS) {
        const result = compute(T, s, r);
        combos.push(JSON.stringify(result));
        spec.push(JSON.stringify(spectrumSeries(result)));
      }
  for (const [L, a, b] of LAB_CASES) lab.push(JSON.stringify(labToCssColor(L, a, b)));
  for (const p of PH_CASES) ph.push(JSON.stringify(phColor(p)));
  return JSON.stringify({ combos, spec, lab, ph });
}

/** Ekspresi untuk oracle vanilla: global Model + Indicator, tabel kasus di-inline. */
export function vanillaExpression() {
  const tables = JSON.stringify({ TEMPS, SOLVENTS, RATIOS, LAB_CASES, PH_CASES });
  return (
    "(() => { const C = " +
    tables +
    "; const combos=[],spec=[],lab=[],ph=[];" +
    "for (const T of C.TEMPS) for (const s of C.SOLVENTS) for (const r of C.RATIOS) {" +
    " const x = Model.compute(T,s,r); combos.push(JSON.stringify(x));" +
    " spec.push(JSON.stringify(Model.spectrumSeries(x))); }" +
    "for (const c of C.LAB_CASES) lab.push(JSON.stringify(Model.labToCssColor(c[0],c[1],c[2])));" +
    "for (const p of C.PH_CASES) ph.push(JSON.stringify(Indicator.phColor(p)));" +
    "return JSON.stringify({combos,spec,lab,ph}); })()"
  );
}
