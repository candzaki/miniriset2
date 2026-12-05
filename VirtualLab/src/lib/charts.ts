/* charts.ts — port verbatim dari ../VirtualLab.vanilla-backup/js/charts.js.
   Badan menggambar jangan "dirapikan": posisi legenda, papan legenda, kandidat
   letak λmaks, dan lift kontras legible() adalah perilaku yang harus sama dengan
   oracle vanilla. Yang berubah hanya: IIFE → ESM, dan t() global → baca lang
   dari store (chart tetap imperatif, tanpa React). */
"use strict";

import { useUi } from "@/lib/store";
import { translate } from "@/lib/i18n";

/** Kunci i18n yang dipakai chart; ejaannya harus ada di DICT. */
export const CHART_KEYS = ["chart.noData", "chart.lammax"] as const;

function t(key: string): string {
  return translate(useUi.getState().lang, key);
}

interface Pt {
  x: number;
  y: number;
}

export interface Series {
  label: string;
  color: string;
  points: Pt[];
  dash?: number[];
}

export interface SpectrumSeries {
  label: string;
  color: string;
  points: { wl: number; A: number }[];
}

export interface LineOpts {
  xLabel: string;
  yLabel: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  aspect?: number;
}

export type SpectrumOpts = Omit<LineOpts, "xLabel"> & { xLabel: string };

const PAD = { left: 58, right: 18, top: 20, bottom: 48 };
const NEO_GROTESK = "'Inter', 'Helvetica Neue', Helvetica, Arial, system-ui, -apple-system, sans-serif";
const MONO = NEO_GROTESK;
const SANS = NEO_GROTESK;

/** Siapkan canvas responsif & tajam (devicePixelRatio). */
function prepare(canvas: HTMLCanvasElement, aspect: number) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth > 40 ? canvas.clientWidth : 560;
  const cssH = cssW / aspect;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.height = cssH + "px";
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  return { ctx, w: cssW, h: cssH };
}

/** Reveal kurva secara progresif; sumbu/label tetap diam. */
const seriesAnim = new WeakMap<HTMLCanvasElement, { token: number; raf?: number }>();

function reduceMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function revealSeries(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  clipX: number,
  clipW: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const dpr = window.devicePixelRatio || 1;

  // salin lapisan dasar (sumbu + label) supaya tiap frame hanya komposit sekali,
  // bukan menumpuk isian transparan di atas frame sebelumnya
  const base = document.createElement("canvas");
  base.width = canvas.width;
  base.height = canvas.height;
  base.getContext("2d")!.drawImage(canvas, 0, 0);

  const off = document.createElement("canvas");
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext("2d")!;
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(octx);

  const prev = seriesAnim.get(canvas);
  if (prev && prev.raf) cancelAnimationFrame(prev.raf);
  const token = (prev ? prev.token : 0) + 1;

  function paint(progress: number) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0, base.width, base.height, 0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(clipX, 0, Math.max(0, clipW * progress) + 1, h);
    ctx.clip();
    ctx.drawImage(off, 0, 0, off.width, off.height, 0, 0, w, h);
    ctx.restore();
  }

  if (reduceMotion() || clipW <= 0) {
    paint(1);
    seriesAnim.delete(canvas);
    return;
  }

  const duration = 560;
  const start = performance.now();
  function tick(now: number) {
    const cur = seriesAnim.get(canvas);
    if (!cur || cur.token !== token) return;
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    paint(eased);
    if (progress < 1) cur.raf = requestAnimationFrame(tick);
    else seriesAnim.delete(canvas);
  }
  seriesAnim.set(canvas, { token, raf: requestAnimationFrame(tick) });
}

/** Warna grafik mengikuti tema terang/gelap. */
function themeColors() {
  try {
    const cs = getComputedStyle(document.documentElement);
    return {
      grid: cs.getPropertyValue("--grid").trim() || "rgba(120,105,85,0.16)",
      axis: cs.getPropertyValue("--axis").trim() || "#a89e8e",
      text: cs.getPropertyValue("--chart-text").trim() || "#6b6055",
      surface: cs.getPropertyValue("--surface-solid").trim() || "#ffffff",
    };
  } catch {
    return { grid: "rgba(120,105,85,0.16)", axis: "#a89e8e", text: "#6b6055", surface: "#ffffff" };
  }
}

/** Warna CSS → rgba() untuk isian area. */
function rgba(color: string, alpha: number) {
  const s = String(color || "").trim();
  const fn = s.match(/^rgba?\(([^)]+)\)$/i);
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return "rgba(" + parts[0] + "," + parts[1] + "," + parts[2] + "," + alpha + ")";
  }
  let h = s.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return "rgba(160,53,42," + alpha + ")";
  const n = parseInt(h, 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
}

/** #rrggbb / rgb() → [r,g,b]; selain itu null. */
export function toRgb(color: string): [number, number, number] | null {
  const s = String(color || "").trim();
  const fn = s.match(/^rgba?\(([^)]+)\)$/i);
  if (fn) {
    const p = fn[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return p.length >= 3 && p.every((v) => !Number.isNaN(v)) ? [p[0], p[1], p[2]] : null;
  }
  let h = s.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(rgb: [number, number, number]) {
  const f = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
}

/**
 * Warna seri tua (mis. cokelat 80 °C) lenyap di latar gelap, jadi dinaikkan
 * teranginya sampai kontras 3:1 dengan latar plot — ambang non-teks WCAG.
 */
export function legible(color: string, bg: string) {
  const rgb = toRgb(color),
    bgRgb = toRgb(bg);
  if (!rgb || !bgRgb) return color;
  const bgL = relLum(bgRgb);
  const ratio = (c: number[]) => {
    const l = relLum(c as [number, number, number]);
    return (Math.max(l, bgL) + 0.05) / (Math.min(l, bgL) + 0.05);
  };
  if (ratio(rgb) >= 3) return color;
  const lift = (k: number) => rgb.map((v) => Math.min(255, Math.round(v * k)));
  for (let k = 1.05; k <= 3.05; k += 0.05) {
    if (ratio(lift(k)) >= 3) return "rgb(" + lift(k).join(",") + ")";
  }
  return "rgb(" + rgb.map((v) => Math.round(v + (255 - v) * 0.75)).join(",") + ")";
}

/** Ruas garis antar titik data — tidak dihaluskan, agar tidak mengarang bentuk kurva. */
function traceCurve(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  if (!pts.length) return;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
}

/** Isi area di bawah kurva. */
function traceArea(ctx: CanvasRenderingContext2D, pts: Pt[], baseY: number) {
  if (!pts.length) return;
  ctx.moveTo(pts[0].x, baseY);
  ctx.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.lineTo(pts[pts.length - 1].x, baseY);
  ctx.closePath();
}

/** Pilih nilai sumbu yang "bagus" (1/2/5 × 10^n). */
function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  let step: number;
  if (norm <= 1) step = 1;
  else if (norm <= 2) step = 2;
  else if (norm <= 5) step = 5;
  else step = 10;
  return step * mag;
}

function drawAxes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  xLabel: string,
  yLabel: string,
) {
  const plotW = w - PAD.left - PAD.right;
  const plotH = h - PAD.top - PAD.bottom;
  const x = (v: number) => PAD.left + ((v - xMin) / (xMax - xMin)) * plotW;
  const y = (v: number) => PAD.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;
  const tc = themeColors();

  ctx.strokeStyle = tc.grid;
  ctx.fillStyle = tc.text;
  ctx.lineWidth = 1;
  ctx.font = "12px " + MONO;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  // grid + label Y
  const yStep = niceStep((yMax - yMin) / 5);
  ctx.setLineDash([3, 5]);
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) {
    const yy = y(v);
    ctx.beginPath();
    ctx.moveTo(PAD.left, yy);
    ctx.lineTo(w - PAD.right, yy);
    ctx.stroke();
    ctx.fillText(String(+v.toFixed(2)), PAD.left - 10, yy);
  }
  // grid + label X
  const xStep = niceStep((xMax - xMin) / 6);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax; v += xStep) {
    const xx = x(v);
    ctx.beginPath();
    ctx.moveTo(xx, PAD.top);
    ctx.lineTo(xx, PAD.top + plotH);
    ctx.stroke();
    ctx.fillText(String(+v.toFixed(2)), xx, PAD.top + plotH + 8);
  }
  ctx.setLineDash([]);

  // sumbu
  ctx.strokeStyle = tc.axis;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(PAD.left, PAD.top);
  ctx.lineTo(PAD.left, PAD.top + plotH);
  ctx.lineTo(w - PAD.right, PAD.top + plotH);
  ctx.stroke();

  // label sumbu
  ctx.fillStyle = tc.text;
  ctx.font = "600 12px " + SANS;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(xLabel, PAD.left + plotW / 2, h - 8);
  ctx.save();
  ctx.translate(14, PAD.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = "middle";
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();

  return { x, y, plotW, plotH };
}

/**
 * Grafik garis (satu/beberapa seri).
 * series: [{label, color, points:[{x,y}], dash?}]
 * opts: {xLabel, yLabel, xMin, xMax, yMin, yMax, aspect}
 */
export function lineChart(canvas: HTMLCanvasElement, series: Series[] | null, opts: LineOpts) {
  const aspect = (opts && opts.aspect) || 1.9;
  const { ctx, w, h } = prepare(canvas, aspect);
  if (!series || !series.length) {
    ctx.fillStyle = "#aaa";
    ctx.font = "13px " + SANS;
    ctx.textAlign = "center";
    ctx.fillText(t("chart.noData"), w / 2, h / 2);
    return;
  }

  const allX: number[] = [],
    allY: number[] = [];
  series.forEach((s) => s.points.forEach((p) => { allX.push(p.x); allY.push(p.y); }));

  let xMin = opts && opts.xMin != null ? opts.xMin : Math.min.apply(null, allX);
  let xMax = opts && opts.xMax != null ? opts.xMax : Math.max.apply(null, allX);
  const yMin = opts && opts.yMin != null ? opts.yMin : 0;
  let yMax = opts && opts.yMax != null ? opts.yMax : Math.max.apply(null, allY) * 1.15 || 1;
  if (xMin === xMax) { xMin -= 1; xMax += 1; }
  if (yMin === yMax) { yMax += 1; }

  const ax = drawAxes(ctx, w, h, xMin, xMax, yMin, yMax, opts.xLabel, opts.yLabel);

  // legenda
  const tc = themeColors();
  const lifted = series.map((s) => Object.assign({}, s, { color: legible(s.color, tc.surface) }));
  if (lifted.length > 1) {
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "600 11px " + SANS;
    lifted.slice().reverse().forEach((s, i) => {
      const ly = PAD.top + 6 + i * 17;
      const lx = w - PAD.right - 8;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx - 22, ly);
      ctx.lineTo(lx - 8, ly);
      ctx.stroke();
      ctx.fillStyle = tc.text;
      ctx.fillText(s.label, lx - 28, ly);
    });
    ctx.lineCap = "butt";
  }

  // garis seri: ruas lurus antar titik terukur + penanda (reveal progresif)
  revealSeries(canvas, ctx, w, h, PAD.left, ax.plotW, (g) => {
    lifted.forEach((s) => {
      if (!s.points.length) return;
      const pts = s.points.map((p) => ({ x: ax.x(p.x), y: ax.y(p.y) }));

      g.strokeStyle = s.color;
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.setLineDash(s.dash || []);
      g.beginPath();
      traceCurve(g, pts);
      g.stroke();
      g.setLineDash([]);

      // titik
      pts.forEach((p) => {
        g.beginPath();
        g.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        g.fillStyle = s.color;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = tc.surface;
        g.stroke();
      });
    });
  });
}

/** Tumpuk beberapa spektrum (x = panjang gelombang). */
export function multiSpectrum(
  canvas: HTMLCanvasElement,
  spectra: SpectrumSeries[] | null,
  opts: SpectrumOpts,
) {
  const aspect0 = (opts && opts.aspect) || 1.7;
  const cssW = canvas.clientWidth > 40 ? canvas.clientWidth : 560;
  // kanvas sempit: lima baris legenda tidak muat di dalam plot — letakkan di pita bawah sumbu
  const given = spectra || [];
  const lgCols = given.length < 2 || cssW >= 560 ? 1 : 2;
  const lgBand = lgCols === 1 ? 0 : Math.ceil(given.length / lgCols) * 15 + 8;
  const aspect = lgBand ? cssW / (cssW / aspect0 + lgBand) : aspect0;
  const { ctx, w, h } = prepare(canvas, aspect);
  if (!spectra || !spectra.length) return;

  let yMax = 0;
  spectra.forEach((s) => s.points.forEach((p) => { if (p.A > yMax) yMax = p.A; }));
  yMax = yMax * (spectra.length === 1 ? 1.3 : 1.12) || 1;

  const xMin = 380,
    xMax = 700,
    yMin = 0;
  const padBottomWas = PAD.bottom;
  if (lgBand) PAD.bottom = padBottomWas + lgBand;
  const ax = drawAxes(ctx, w, h, xMin, xMax, yMin, yMax, opts.xLabel, opts.yLabel);
  if (lgBand) PAD.bottom = padBottomWas;

  const tc = themeColors();
  const lifted = spectra.map((s) => Object.assign({}, s, { color: legible(s.color, tc.surface) }));
  ctx.font = "600 11px " + SANS;
  ctx.textBaseline = "middle";
  ctx.lineCap = "round";
  let lgL = 0,
    lgR = 0,
    lgT = 0,
    lgB = 0;
  if (lgBand) {
    const rows = Math.ceil(lifted.length / lgCols);
    const colW = (w - PAD.left - PAD.right) / lgCols;
    ctx.textAlign = "left";
    ctx.lineWidth = 3;
    lifted.forEach((s, i) => {
      const cx = PAD.left + Math.floor(i / rows) * colW;
      const cy = PAD.top + ax.plotH + 30 + (i % rows) * 15;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 14, cy);
      ctx.stroke();
      ctx.fillStyle = tc.text;
      ctx.fillText(s.label, cx + 20, cy);
    });
  } else {
    // papan solid agar legenda tidak tenggelam di belakang kurva
    let lgTextW = 0;
    lifted.forEach((s) => { lgTextW = Math.max(lgTextW, ctx.measureText(s.label).width); });
    lgR = w - PAD.right - 2;
    lgL = lgR - (26 + lgTextW + 9);
    lgT = PAD.top - 4;
    lgB = PAD.top + 6 + (lifted.length - 1) * 17 + 9;
    ctx.fillStyle = tc.surface;
    ctx.fillRect(lgL, lgT, lgR - lgL, lgB - lgT);
    ctx.strokeStyle = tc.grid;
    ctx.lineWidth = 1;
    ctx.strokeRect(lgL + 0.5, lgT + 0.5, lgR - lgL - 1, lgB - lgT - 1);
    const lx = lgR - 5;
    ctx.textAlign = "right";
    ctx.lineWidth = 3;
    lifted.slice().reverse().forEach((s, i) => {
      const ly = PAD.top + 6 + i * 17;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(lx - 22, ly);
      ctx.lineTo(lx - 8, ly);
      ctx.stroke();
      ctx.fillStyle = tc.text;
      ctx.fillText(s.label, lx - 28, ly);
    });
  }
  ctx.lineCap = "butt";

  const baseY = PAD.top + ax.plotH;
  revealSeries(canvas, ctx, w, h, PAD.left, ax.plotW, (g) => {
    lifted.forEach((s) => {
      const pts = s.points.map((p) => ({ x: ax.x(p.wl), y: ax.y(p.A) }));

      // isian hanya untuk spektrum tunggal; tumpukan 5 seri jadi blok cokelat
      if (lifted.length === 1) {
        g.beginPath();
        traceArea(g, pts, baseY);
        g.fillStyle = rgba(s.color, 0.16);
        g.fill();
      }

      g.strokeStyle = s.color;
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.beginPath();
      traceCurve(g, pts);
      g.stroke();
    });

    // penanda λ maks pada spektrum tunggal (lazim di laporan UV-Vis)
    if (lifted.length === 1 && lifted[0].points.length) {
      const peak = lifted[0].points.reduce((a, b) => (b.A > a.A ? b : a));
      const px = ax.x(peak.wl),
        py = ax.y(peak.A);
      g.strokeStyle = tc.axis;
      g.lineWidth = 1;
      g.setLineDash([2, 4]);
      g.beginPath();
      g.moveTo(px, py + 6);
      g.lineTo(px, baseY);
      g.stroke();
      g.setLineDash([]);

      g.fillStyle = lifted[0].color;
      g.beginPath();
      g.arc(px, py, 3.4, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = tc.surface;
      g.lineWidth = 1.6;
      g.stroke();

      const tag = t("chart.lammax") + " " + Math.round(peak.wl) + " nm";
      g.font = "600 11px " + MONO;
      g.textBaseline = "alphabetic";
      const tw = g.measureText(tag).width;
      // cari letak yang tidak keluar kanvas dan tidak menimpa papan legenda
      const cand = [
        { left: px + 10, y: py - 10 },
        { left: px - 10 - tw, y: py - 10 },
        { left: px + 10, y: lgB + 12 },
        { left: px - 10 - tw, y: lgB + 12 },
      ];
      let spot: { x: number; y: number } | null = null;
      for (const c of cand) {
        const top = Math.max(PAD.top + 12, c.y) - 11,
          bot = Math.max(PAD.top + 12, c.y);
        if (c.left < PAD.left - 2 || c.left + tw > w - PAD.right + 2) continue;
        if (c.left < lgR && lgL < c.left + tw && top < lgB && lgT < bot) continue;
        spot = { x: c.left, y: bot };
        break;
      }
      if (!spot)
        spot = {
          x: Math.min(Math.max(px + 10, PAD.left), w - PAD.right - tw - 2),
          y: Math.max(PAD.top + 12, py - 10),
        };
      g.fillStyle = tc.text;
      g.textAlign = "left";
      g.fillText(tag, spot.x, spot.y);
    }
  });
}

export const Charts = { lineChart, multiSpectrum, prepare };
