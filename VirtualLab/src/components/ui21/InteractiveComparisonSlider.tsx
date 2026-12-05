import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { compute } from "@/lib/model";

/**
 * InteractiveComparisonSlider: 21st.dev interactive before/after comparison
 * slider contrasting Precursor Brazilin (40 °C, low oxidation) vs Oxidized
 * Brazilein (70 °C optimum, quinoid chromophore).
 */
export function InteractiveComparisonSlider() {
  const { lang } = useI18n();
  const [splitPct, setSplitPct] = useState(54);

  const lowTemp = compute(40, "water", "1:15");
  const optTemp = compute(70, "water", "1:15");

  return (
    <div className="ui21-compare-card panel">
      <div className="ui21-cardstack-head">
        <div>
          <span className="ledger-index">KOMPARATOR KROMOFOR INTERAKTIF (21ST.DEV SLIDER)</span>
          <h3>
            {lang === "id"
              ? "Perbandingan Visual & Kuantitatif: Brazilin (40 °C) vs Brazilein (70 °C Optimum)"
              : "Visual & Quantitative Comparison: Brazilin (40 °C) vs Brazilein (70 °C Optimum)"}
          </h3>
        </div>
        <span className="section-meta-badge mono">
          GESER PEMBATAS: {splitPct}%
        </span>
      </div>

      <div className="ui21-compare-stage">
        {/* Right Layer (Full width base: 70 °C Brazilein Optimum) */}
        <div
          className="ui21-compare-layer is-right"
          style={{ background: optTemp.color }}
        >
          <div className="ui21-compare-badge right">
            <span className="mono">70 °C · BRAZILEIN (C₁₆H₁₂O₅)</span>
            <strong className="mono">
              A = {optTemp.A.toFixed(3)} · a* = +{optTemp.a.toFixed(1)} · K/S = {optTemp.KS.toFixed(2)}
            </strong>
            <small>
              {lang === "id"
                ? "Kromofor kuinoid terkonjugasi penuh (λmaks ≈ 540 nm)"
                : "Fully conjugated quinoid chromophore (λmax ≈ 540 nm)"}
            </small>
          </div>
        </div>

        {/* Left Layer (Clipped by splitPct: 40 °C Brazilin Precursor) */}
        <div
          className="ui21-compare-layer is-left"
          style={{
            background: lowTemp.color,
            clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
          }}
        >
          <div className="ui21-compare-badge left">
            <span className="mono">40 °C · BRAZILIN DOMINAN (C₁₆H₁₄O₅)</span>
            <strong className="mono">
              A = {lowTemp.A.toFixed(3)} · a* = +{lowTemp.a.toFixed(1)} · K/S = {lowTemp.KS.toFixed(2)}
            </strong>
            <small>
              {lang === "id"
                ? "Ekstraksi lambat, oksidasi fenol menjadi kuinoid belum optimal"
                : "Slow extraction, phenol-to-quinoid oxidation not yet optimal"}
            </small>
          </div>
        </div>

        {/* Divider Line */}
        <div
          className="ui21-compare-divider"
          style={{ left: `${splitPct}%` }}
          aria-hidden="true"
        >
          <span className="ui21-compare-handle mono">⇄</span>
        </div>

        <input
          type="range"
          min="10"
          max="90"
          step="1"
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label={
            lang === "id"
              ? "Geser perbandingan warna ekstrak 40 derajat dan 70 derajat Celsius"
              : "Slide to compare 40°C and 70°C extract color"
          }
          className="ui21-compare-range-overlay"
        />
      </div>
    </div>
  );
}
