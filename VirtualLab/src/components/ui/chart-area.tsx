"use client";

import * as React from "react";
import { TEMPS, compute } from "@/lib/model";
import { cn } from "@/lib/utils";

export type ChartAreaMetric = "A" | "a" | "KS" | "yield";

export interface ChartAreaProps {
  /** Default active metric. */
  defaultMetric?: ChartAreaMetric;
  className?: string;
}

const METRIC_META: Record<
  ChartAreaMetric,
  { label: string; unit: string; code: string; desc: string }
> = {
  A: {
    label: "Absorbansi UV-Vis (A 540 nm)",
    unit: "AU",
    code: "LAMBERT-BEER",
    desc: "Puncak serapan kromofor kuinoid brazilein pada panjang gelombang 540 nm.",
  },
  a: {
    label: "Kromatisitas Merah (CIE a*)",
    unit: "a*",
    code: "CIE L*a*b*",
    desc: "Koordinat kemerahan larutan ekstrak kayu secang terhadap suhu ekstraksi.",
  },
  KS: {
    label: "Kekuatan Warna (Kubelka-Munk K/S)",
    unit: "K/S",
    code: "KUBELKA-MUNK",
    desc: "Rasio koefisien absorbsi terhadap hamburan warna pada substrat tekstil.",
  },
  yield: {
    label: "Rendemen Ekstrak (%)",
    unit: "%",
    code: "GRAVIMETRI",
    desc: "Persentase massa ekstrak kering terhadap bobot simplisia awal (2,0 g).",
  },
};

const SOLVENTS = [
  { id: "water-115", solvent: "water", ratio: "1:15", label: "Akuades 1:15", stroke: "#0d4f20", fill: "#c9f227" },
  { id: "etanol-115", solvent: "etanol50", ratio: "1:15", label: "Bio-etanol 50% 1:15", stroke: "#b91c1c", fill: "#ff6fb0" },
  { id: "water-110", solvent: "water", ratio: "1:10", label: "Akuades 1:10", stroke: "#c2410c", fill: "#ffd51f" },
] as const;

function buildSmoothAreaPath(
  pts: Array<{ x: number; y: number }>,
  baseY: number,
): { line: string; area: string } {
  if (!pts.length) return { line: "", area: "" };
  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
  return { line, area };
}

/**
 * ChartArea (21st.dev @uiable/components/chart-area)
 * Multi-series comparative gradient SVG Area Chart comparing extraction solvents
 * across temperatures (40–80 °C) with interactive hover crosshair & metric switcher.
 */
export function ChartArea({ defaultMetric = "A", className }: ChartAreaProps) {
  const [metric, setMetric] = React.useState<ChartAreaMetric>(defaultMetric);
  const [activeIdx, setActiveIdx] = React.useState<number>(3); // 70 °C optimum default

  const series = React.useMemo(() => {
    return SOLVENTS.map((sol) => {
      const values = TEMPS.map((T) => {
        const res = compute(T, sol.solvent, sol.ratio);
        return { T, val: Number(res[metric]), color: res.color };
      });
      return { ...sol, values };
    });
  }, [metric]);

  const allVals = series.flatMap((s) => s.values.map((v) => v.val));
  const minVal = Math.min(...allVals) * 0.88;
  const maxVal = Math.max(...allVals) * 1.06;

  const W = 680;
  const H = 240;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const baseY = padT + plotH;

  const toX = (i: number) => padL + (i / (TEMPS.length - 1)) * plotW;
  const toY = (v: number) =>
    padT + plotH - ((v - minVal) / Math.max(0.0001, maxVal - minVal)) * plotH;

  const activeTemp = TEMPS[activeIdx] ?? 70;
  const meta = METRIC_META[metric];

  return (
    <div className={cn("ui21-chart-area-card print:hidden", className)}>
      <div className="ui21-chart-area-head">
        <div>
          <span className="ledger-index">COMPARATIVE AREA CHART · @UIABLE ({meta.code})</span>
          <h3>{meta.label}</h3>
          <p>{meta.desc}</p>
        </div>

        <div className="ui21-chart-area-tabs" role="tablist" aria-label="Pilih metrik kurva area">
          {(Object.keys(METRIC_META) as ChartAreaMetric[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={metric === m}
              className={cn("ui21-chart-area-tab", metric === m && "active")}
              onClick={() => setMetric(m)}
            >
              {m === "A" ? "A (540 nm)" : m === "a" ? "CIE a*" : m === "KS" ? "K/S" : "Rendemen %"}
            </button>
          ))}
        </div>
      </div>

      <div className="ui21-chart-area-stage">
        <svg
          className="ui21-chart-area-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={meta.label}
        >
          <defs>
            {series.map((s) => (
              <linearGradient key={s.id} id={`areaGrad-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.fill} stopOpacity="0.52" />
                <stop offset="100%" stopColor={s.fill} stopOpacity="0.04" />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
            const y = padT + f * plotH;
            const v = maxVal - f * (maxVal - minVal);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="rgba(59, 29, 10, 0.16)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fill="#3b1d0a"
                >
                  {metric === "A" ? v.toFixed(2) : v.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Stacked Smooth Area Curves */}
          {series.map((s) => {
            const pts = s.values.map((v, idx) => ({ x: toX(idx), y: toY(v.val) }));
            const { line, area } = buildSmoothAreaPath(pts, baseY);
            return (
              <g key={s.id}>
                <path d={area} fill={`url(#areaGrad-${s.id})`} />
                <path d={line} fill="none" stroke={s.stroke} strokeWidth="3" strokeLinecap="round" />
                {pts.map((pt, idx) => (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r={activeIdx === idx ? 6.5 : 4}
                    fill="#fffaf0"
                    stroke={s.stroke}
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            );
          })}

          {/* Active Crosshair */}
          <line
            x1={toX(activeIdx)}
            y1={padT}
            x2={toX(activeIdx)}
            y2={baseY}
            stroke="#3b1d0a"
            strokeWidth="2"
            strokeDasharray="3 3"
          />

          {/* X-Axis Temperature Labels & Interactive Hit Columns */}
          {TEMPS.map((T, idx) => {
            const x = toX(idx);
            return (
              <g
                key={T}
                className="ui21-chart-hit-col"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
              >
                <rect
                  x={x - plotW / 10}
                  y={padT}
                  width={plotW / 5}
                  height={plotH}
                  fill="transparent"
                />
                <text
                  x={x}
                  y={H - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={activeIdx === idx ? "800" : "600"}
                  fontFamily="var(--font-mono)"
                  fill="#3b1d0a"
                >
                  {T} °C
                </text>
              </g>
            );
          })}
        </svg>

        {/* Live Crosshair Telemetry Readout Strip */}
        <div className="ui21-chart-area-legend">
          <span className="ui21-chart-temp-pill mono">SUHU INSPEKSI: {activeTemp} °C</span>
          {series.map((s) => {
            const val = s.values[activeIdx]?.val ?? 0;
            return (
              <div key={s.id} className="ui21-chart-legend-item">
                <i className="ui21-chart-dot" style={{ background: s.stroke }} aria-hidden="true" />
                <span>{s.label}:</span>
                <strong className="mono">
                  {metric === "A" ? val.toFixed(3) : val.toFixed(2)} {meta.unit}
                </strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
