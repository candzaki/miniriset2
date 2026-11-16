/* =========================================================
   model.js — Model matematika simulasi ekstraksi kayu secang
   Semua nilai adalah model/tren yang diharapkan (bukan data
   eksperimen final), sesuai deskripsi kualitatif proposal.
   ========================================================= */
"use strict";

const Model = (function () {

  const TEMPS = [40, 50, 60, 70, 80];

  const SOLVENTS = {
    water:    { name: { id: "Akuades", en: "Distilled water" }, short: { id: "Akuades", en: "Water" },
                factorExtract: 1.00, factorYield: 1.00, factorA: 1.00, lamdaShift: 0 },
    etanol50: { name: { id: "Bio-etanol 50%", en: "Bio-ethanol 50%" }, short: { id: "Bio-etanol 50%", en: "Ethanol 50%" },
                factorExtract: 1.12, factorYield: 1.10, factorA: 1.08, lamdaShift: 6 }
  };

  const RATIOS = {
    "1:10": { factorConc: 1.15, factorYield: 0.85 },
    "1:15": { factorConc: 1.00, factorYield: 1.00 },
    "1:20": { factorConc: 0.85, factorYield: 1.15 }
  };

  // Ekstraksi (transfer massa) sebagai fungsi suhu, jenuh mendekati maksimum.
  function massTransfer(T) {
    if (T <= 35) return 0;
    return 1 - Math.exp(-0.06 * (T - 35));
  }

  // Degradasi termal mulai signifikan di atas 65 °C.
  function degradation(T) {
    const dT = Math.max(0, T - 65);
    return Math.exp(-0.0016 * dT * dT);
  }

  // Konsentrasi brazilein relatif (0..1) pada suhu T.
  function brazilein(T) {
    return massTransfer(T) * degradation(T);
  }

  /**
   * Hitung seluruh respons untuk satu kondisi percobaan.
   * @param {number} T suhu (°C)
   * @param {string} solventKey 'water' | 'etanol50'
   * @param {string} ratioKey '1:10' | '1:15' | '1:20'
   * @returns {object}
   */
  function compute(T, solventKey, ratioKey) {
    T = Number(T);
    const solv = SOLVENTS[solventKey] || SOLVENTS.water;
    const ratio = RATIOS[ratioKey] || RATIOS["1:15"];

    const base = brazilein(T);
    const conc = Math.min(1, base * solv.factorExtract * ratio.factorConc);

    const degradationLoss = 1 - degradation(T); // 0..1, makin besar makin coklat

    const lamdaMax = 538 + solv.lamdaShift;

    const A = +(1.10 * conc * solv.factorA).toFixed(3);
    const L = +(82 - 38 * conc - 10 * degradationLoss).toFixed(1);
    const a = +(55 * conc).toFixed(1);
    const b = +(12 + 18 * conc + 25 * degradationLoss).toFixed(1);
    const KS = +(13 * Math.pow(conc, 1.5)).toFixed(2);

    const yieldBase = 32 * (1 - Math.exp(-0.045 * (T - 30)));
    const yieldPct = +(yieldBase * solv.factorYield * ratio.factorYield).toFixed(1);

    return {
      temp: T,
      solvent: solventKey,
      ratio: ratioKey,
      solventName: solv.name,
      solventShort: solv.short,
      lamdaMax,
      A, L, a, b, KS,
      yield: yieldPct,
      conc,
      color: labToCssColor(L, a, b)
    };
  }

  /** Konversi CIE L*a*b* → warna CSS (hex) melalui XYZ (D65) → sRGB. */
  function labToCssColor(L, a, b) {
    const refX = 0.95047, refY = 1.00000, refZ = 1.08883;
    let fy = (L + 16) / 116;
    let fx = fy + a / 500;
    let fz = fy - b / 200;

    const finv = (t) => {
      const t3 = t * t * t;
      return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
    };
    const X = refX * finv(fx);
    const Y = refY * finv(fy);
    const Z = refZ * finv(fz);

    let r = X * 3.2406 + Y * -1.5372 + Z * -0.4986;
    let g = X * -0.9689 + Y * 1.8758 + Z * 0.0415;
    let bl = X * 0.0557 + Y * -0.2040 + Z * 1.0570;

    const gamma = (c) => {
      c = Math.min(1, Math.max(0, c));
      return c > 0.0031308 ? 1.055 * Math.pow(c, 1 / 2.4) - 0.055 : 12.92 * c;
    };
    const toHex = (c) => Math.round(gamma(c) * 255).toString(16).padStart(2, "0");
    return "#" + toHex(r) + toHex(g) + toHex(bl);
  }

  /** Serapan pada panjang gelombang wl (nm) untuk kondisi tertentu. */
  function spectrumAt(wl, result) {
    const A0 = result.A;
    const lam = result.lamdaMax;
    const degradationLoss = result.conc >= 0 ? (1 - Math.min(1, result.conc)) : 0;

    // Puncak utama brazilein (Gaussian).
    const gauss = (mu, sigma, amp) => amp * Math.exp(-Math.pow(wl - mu, 2) / (2 * sigma * sigma));

    let y = gauss(lam, 55, A0);
    y += gauss(lam - 90, 45, 0.35 * A0);      // pita sekunder ≈ 445 nm
    y += gauss(300, 70, 0.30 * A0);            // ekor UV (brazilin ≈ 285 nm)
    // Pita lebar produk degradasi (kecoklatan) muncul pada suhu berlebih.
    y += gauss(455, 80, 0.55 * A0 * (1 - degradation(result.temp)));

    return Math.max(0, y);
  }

  /** Bangun serangkaian titik spektrum 380–700 nm. */
  function spectrumSeries(result, step = 4) {
    const pts = [];
    for (let wl = 380; wl <= 700; wl += step) {
      pts.push({ wl, A: +spectrumAt(wl, result).toFixed(4) });
    }
    return pts;
  }

  /** Data contoh: 5 suhu pada akuades, rasio 1:15. */
  function demoData() {
    return TEMPS.map((T) => compute(T, "water", "1:15"));
  }

  return {
    TEMPS,
    SOLVENTS,
    RATIOS,
    compute,
    spectrumAt,
    spectrumSeries,
    labToCssColor,
    demoData
  };
})();
