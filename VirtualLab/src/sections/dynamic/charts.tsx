/* Grafik canvas per section. Diimpor oleh src/sections/*.tsx hasil generator
   lewat peta HOLES di scripts/html-to-jsx.mjs — jadi regenerasi markup tidak
   bisa menghapus perakitan ini, dan atribut host (id/class/width/height)
   tetap datang dari markup sumber.

   Tiap panggilan Charts.* meniru argumen versi vanilla baris per baris
   (js/main.js:484-514, 740-747; js/simulation.js:224-230). "70 °C" dan " °C"
   memang string mentah di sana, bukan kunci kamus. Label pembacan layar
   memakai kunci judul <h4> yang sudah ada di samping canvas yang sama. */
import { useCallback, useMemo } from "react";
import { ChartCanvas, type ChartCanvasProps } from "@/components/ChartCanvas";
import { Charts, type Series, type SpectrumSeries } from "@/lib/charts";
import { useI18n } from "@/lib/i18n";
import { SOLVENTS, compute, demoData, spectrumSeries, type LabResult } from "@/lib/model";
import { tempColor } from "@/lib/palette";
import { useLabData, useLabRun, useUi } from "@/lib/store";

type Hole = Omit<ChartCanvasProps, "draw" | "label">;

/** Kurva hero di Beranda: satu spektrum akuades 1:15 pada 70 °C. */
export function HeroSpectrumChart(props: Hole) {
  const theme = useUi((s) => s.theme);
  const draw = useCallback(
    (canvas: HTMLCanvasElement) => {
      const base = compute(70, "water", "1:15");
      Charts.multiSpectrum(
        canvas,
        [{ label: "70 °C", color: base.color, points: spectrumSeries(base) }],
        { xLabel: "", yLabel: "", aspect: 2.35 },
      );
    },
    // --surface-solid tempat legible() menaikkan kontras ikut tema
    [theme],
  );
  return <ChartCanvas {...props} draw={draw} />;
}

/** Spektrum hasil run terakhir di tab Lab; kosong sebelum ada run. */
export function LabSpectrumChart(props: Hole) {
  const { t, tl, lang } = useI18n();
  const result = useLabRun((s) => s.result);
  const theme = useUi((s) => s.theme);

  const draw = useCallback(
    (canvas: HTMLCanvasElement) => {
      if (!result) return;
      const spectra: SpectrumSeries[] = [
        {
          label: result.temp + " °C · " + tl(result.solventShort) + " · " + result.ratio,
          color: result.color,
          points: spectrumSeries(result),
        },
      ];
      Charts.multiSpectrum(canvas, spectra, { xLabel: t("chart.spectrumWl"), yLabel: "A" });
    },
    /* `lang`, BUKAN `t`/`tl`: useI18n() membuat fungsi baru tiap render, jadi
       kalau identitasnya ikut di deps, kanvas digambar ulang setiap kali induk
       render — termasuk saat tidak ada yang berubah. */
    [result, lang, theme],
  );

  return <ChartCanvas {...props} draw={draw} label={t("lab.spectrumTitle")} />;
}

/* ---------- Tab Data ----------
   Deret per pelarut, sama seperti mkSeries() di js/main.js:484-497: dikelompokkan
   menurut urutan kemunculan di tabel, tiap kelompok diurutkan menurut suhu. */
type Metric = "a" | "yield" | "KS";

const METRIC_COLORS: Record<string, string> = { water: "#a0352a", etanol50: "#2e7d4f" };
const METRIC_LABEL: Record<Metric, string> = {
  a: "chart.aStar",
  yield: "chart.yield",
  KS: "chart.ks",
};

function useMetricSeries(metric: Metric): Series[] {
  const rows = useLabData((s) => s.rows);
  const { tl, lang } = useI18n();
  return useMemo(() => {
    const bySolvent: Record<string, LabResult[]> = {};
    rows.forEach((r) => {
      if (!bySolvent[r.solvent]) bySolvent[r.solvent] = [];
      bySolvent[r.solvent].push(r);
    });
    return Object.keys(bySolvent).map((key) => ({
      label: tl(SOLVENTS[key].short),
      color: METRIC_COLORS[key] || "#a0352a",
      points: bySolvent[key]
        .slice()
        .sort((x, y) => x.temp - y.temp)
        .map((r) => ({ x: r.temp, y: r[metric] })),
    }));
  // lang, bukan tl (lihat catatan di LabSpectrumChart)
  }, [rows, lang, metric]);
}

export function DataLineChart({ metric, ...props }: Hole & { metric: Metric }) {
  const { t, lang } = useI18n();
  const series = useMetricSeries(metric);
  const theme = useUi((s) => s.theme);

  const yLabel = metric === "a" ? "a*" : metric === "KS" ? "K/S" : t("chart.yieldAxis");
  const draw = useCallback(
    (canvas: HTMLCanvasElement) => {
      Charts.lineChart(canvas, series, {
        xLabel: t("chart.tempAxis"),
        yLabel,
        xMin: 38,
        xMax: 82,
        aspect: metric === "KS" ? 3 : undefined,
      });
    },
    [series, yLabel, lang, theme, metric],
  );

  return <ChartCanvas {...props} draw={draw} label={t(METRIC_LABEL[metric])} />;
}

/** Spektrum referensi lima suhu (akuades 1:15) — bukan data guru, selalu demoData(). */
export function DataSpectraChart(props: Hole) {
  const { t, lang } = useI18n();
  const theme = useUi((s) => s.theme);
  const draw = useCallback(
    (canvas: HTMLCanvasElement) => {
      const spectra: SpectrumSeries[] = demoData().map((r) => ({
        label: r.temp + " °C",
        color: tempColor(r.temp, theme),
        points: spectrumSeries(r),
      }));
      Charts.multiSpectrum(canvas, spectra, {
        xLabel: t("chart.spectrumWl"),
        yLabel: t("chart.Aaxis"),
        aspect: 2.7,
      });
    },
    [lang, theme],
  );
  return <ChartCanvas {...props} draw={draw} label={t("chart.spectrum")} />;
}
