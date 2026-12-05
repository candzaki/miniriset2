"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface EtherealProps {
  /** Current extraction temperature (40–80 °C) driving wave frequency & chromophore hue. */
  temperature?: number;
  /** Primary chromophore hex color. */
  accentHex?: string;
  /** Interactive mode: allows clicking/tapping to pulse spectral wave rings. */
  interactive?: boolean;
  className?: string;
}

/**
 * Ethereal (21st.dev @lovesickfromthe6ix/components/ethereal)
 * Computational artistry & interactive spectral interference visualizer
 * rendering multi-harmonic brazilein (540 nm) chromophore ribbons and tactile
 * wavelength rings.
 */
export function Ethereal({
  temperature = 70,
  accentHex = "#b91c1c",
  interactive = true,
  className,
}: EtherealProps) {
  const reduce = useReducedMotion();
  const [pulseCount, setPulseCount] = React.useState(0);
  const [harmonicMode, setHarmonicMode] = React.useState<"540nm" | "285nm" | "cie">("540nm");

  const speedSec = Math.max(4.5, 11 - (temperature - 40) * 0.12);

  return (
    <div
      className={cn("ui21-ethereal-card print:hidden", className)}
      onClick={() => {
        if (interactive) setPulseCount((c) => c + 1);
      }}
    >
      <div className="ui21-ethereal-head">
        <div>
          <span className="ledger-index">ETHEREAL COMPUTATIONAL OPTICS · @LOVESICKFROMTHE6IX</span>
          <h4>Interferensi Harmonik Kromofor Brazilein (λ 540 nm)</h4>
        </div>
        <div
          className="ui21-ethereal-modes"
          role="group"
          aria-label="Mode harmonik gelombang spektral"
          onClick={(e) => e.stopPropagation()}
        >
          {(["540nm", "285nm", "cie"] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={cn("ui21-ethereal-chip", harmonicMode === m && "active")}
              onClick={() => setHarmonicMode(m)}
            >
              {m === "540nm" ? "λ 540 nm (Brazilein)" : m === "285nm" ? "λ 285 nm (Brazilin)" : "CIE L*a*b* Field"}
            </button>
          ))}
        </div>
      </div>

      <div className="ui21-ethereal-stage">
        <svg
          className="ui21-ethereal-svg"
          viewBox="0 0 720 190"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="etherealGradA" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffd51f" />
              <stop offset="50%" stopColor={accentHex} />
              <stop offset="100%" stopColor="#ff6fb0" />
            </linearGradient>
            <linearGradient id="etherealGradB" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c9f227" stopOpacity="0.65" />
              <stop offset="50%" stopColor={accentHex} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ff7a1a" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Harmonic interference ribbons */}
          <path
            className={cn("ui21-ethereal-wave w1", !reduce && "is-animating")}
            style={{ animationDuration: `${speedSec}s` }}
            d={
              harmonicMode === "540nm"
                ? "M 0 110 C 140 25, 260 170, 380 85 C 500 10, 610 155, 720 75 L 720 190 L 0 190 Z"
                : harmonicMode === "285nm"
                  ? "M 0 130 C 120 60, 240 145, 360 95 C 480 45, 600 135, 720 90 L 720 190 L 0 190 Z"
                  : "M 0 95 C 160 15, 290 175, 420 70 C 540 15, 630 165, 720 60 L 720 190 L 0 190 Z"
            }
            fill="url(#etherealGradB)"
          />
          <path
            className={cn("ui21-ethereal-wave w2", !reduce && "is-animating")}
            style={{ animationDuration: `${speedSec * 0.82}s` }}
            d="M 0 105 C 120 165, 250 20, 370 100 C 490 170, 600 30, 720 95"
            fill="none"
            stroke="url(#etherealGradA)"
            strokeWidth="4"
          />
          <path
            className={cn("ui21-ethereal-wave w3", !reduce && "is-animating")}
            style={{ animationDuration: `${speedSec * 1.18}s` }}
            d="M 0 85 C 150 20, 270 155, 390 75 C 510 15, 620 150, 720 70"
            fill="none"
            stroke="#3b1d0a"
            strokeWidth="2.2"
            strokeDasharray="6 6"
          />

          {/* Spectral resonance nodes */}
          {[120, 260, 385, 520, 630].map((cx, i) => {
            const cy = [78, 108, 68, 96, 74][i];
            return (
              <g key={cx} transform={`translate(${cx}, ${cy})`}>
                <circle r={12 + (pulseCount % 3) * 2} fill="#fffaf0" stroke="#3b1d0a" strokeWidth="2.2" />
                <circle r="5.5" fill={i === 2 ? accentHex : "#ffd51f"} />
              </g>
            );
          })}
        </svg>

        <div className="ui21-ethereal-readout mono">
          <span>SUHU: <strong>{temperature} °C</strong></span>
          <span>FREKUENSI TERMAL: <strong>{(10 / speedSec).toFixed(2)} Hz</strong></span>
          <span>MODE: <strong>{harmonicMode.toUpperCase()}</strong></span>
          <span>PULSA RESONANSI: <strong>{pulseCount}</strong></span>
        </div>
      </div>
    </div>
  );
}
