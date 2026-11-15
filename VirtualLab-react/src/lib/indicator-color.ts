/* indicator-color.ts — fungsi warna indikator, disalin verbatim dari
   js/indicator.js:20-55. Dipisah dari komponennya supaya nilainya bisa
   dibandingkan dengan oracle tanpa harus membuka tab Indikator. */

/* Titik jangkar warna indikator secang (pH → warna). */
const ANCHORS: [number, [number, number, number]][] = [
  [1, [242, 193, 78]],   // kuning (asam kuat)
  [3, [242, 140, 30]],   // oranye
  [5, [232, 93, 46]],    // oranye-merah
  [7, [192, 57, 43]],    // merah (netral)
  [9, [181, 53, 138]],   // magenta/ungu muda
  [11, [125, 60, 152]],  // ungu
  [13, [91, 44, 111]],   // violet (basa kuat)
];

function rgbToHex(r: number, g: number, b: number) {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
}

export function phColor(pH: number | string): string {
  const p = Math.max(1, Math.min(14, Number(pH)));
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    const [p0, c0] = ANCHORS[i];
    const [p1, c1] = ANCHORS[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      const r = c0[0] + (c1[0] - c0[0]) * t;
      const g = c0[1] + (c1[1] - c0[1]) * t;
      const b = c0[2] + (c1[2] - c0[2]) * t;
      return rgbToHex(r, g, b);
    }
  }
  return rgbToHex(...ANCHORS[ANCHORS.length - 1][1]);
}

/** Tinta teks di atas warna chip: putih atau hitam, whichever kontrasnya lebih tinggi. */
export function inkOn(hex: string): string {
  const n = parseInt(String(hex).replace("#", ""), 16);
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const l = 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? "#ffffff" : "#1a120c";
}

export function describeKey(pH: number | string): string {
  const p = Number(pH);
  if (p <= 3) return "ind.acidStrong";
  if (p <= 6) return "ind.acidWeak";
  if (p === 7) return "ind.neutral";
  if (p <= 10) return "ind.baseWeak";
  return "ind.baseStrong";
}

export { ANCHORS };
