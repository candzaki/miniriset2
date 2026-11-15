/* Tab Laboratorium. Kerangka markupnya dibangkitkan dari index.html vanilla
   (scripts/html-to-jsx.mjs) lalu dirangkai dengan tangan di sini; file ini kini
   BEKU — generator melewatinya, jadi jangan harapkan regenerasi. Penjaga
   paritasnya bukan generator, melainkan tests/compare-dom.cjs (struktur DOM per
   section terhadap :8080) dan tests/compare-charts.cjs (pixel kanvas).

   Semua state mesin run ada di lib/store.ts (useLabRun); yang di bawah hanya
   memetakan state itu ke atribut yang di versi vanilla ditulis lewat JS:
   js/simulation.js:133-292. */
import { useMemo } from "react";
import { CountUp } from "@/components/CountUp";
import { LabSpectrumChart } from "@/sections/dynamic/charts";
import { cn } from "@/lib/utils";
import { fill, useI18n } from "@/lib/i18n";
import { TEMPS, compute } from "@/lib/model";
import { useLabRun } from "@/lib/store";

/* Warna preset = akuades 1:15 pada tiap suhu, sama seperti buildPresets();
   tidak bergantung state, jadi dihitung sekali di cakupan modul. */
const PRESET_COLORS = TEMPS.map((T) => compute(T, "water", "1:15").color);

const LIQUID_IDLE = "#f3d9c4";

function DeltaChip({ label, delta, decimals }: { label: string; delta: number; decimals: number }) {
  // Pembulatan "nol" persis seperti deltaChip(): di bawah setengah unit
  // desimal terakhir dianggap tidak berubah, supaya chip tidak berbunyi +0.0.
  const epsilon = Math.pow(10, -decimals) / 2;
  const value = Math.abs(delta) < epsilon ? 0 : delta;
  return (
    <span className={"delta-chip " + (value > 0 ? "up" : value < 0 ? "down" : "flat")}>
      {label + " "}
      <b>{(value > 0 ? "+" : "") + value.toFixed(decimals)}</b>
    </span>
  );
}

export function LabSection() {
  const { t } = useI18n();
  const temp = useLabRun((s) => s.temp);
  const solvent = useLabRun((s) => s.solvent);
  const ratio = useLabRun((s) => s.ratio);
  const phase = useLabRun((s) => s.phase);
  const result = useLabRun((s) => s.result);
  const prev = useLabRun((s) => s.prev);
  const fresh = useLabRun((s) => s.fresh);
  const runId = useLabRun((s) => s.runId);
  const runTemp = useLabRun((s) => s.runTemp);
  const status = useLabRun((s) => s.status);
  const canSave = useLabRun((s) => s.canSave);
  const setTemp = useLabRun((s) => s.setTemp);
  const setSolvent = useLabRun((s) => s.setSolvent);
  const setRatio = useLabRun((s) => s.setRatio);
  const run = useLabRun((s) => s.run);
  const save = useLabRun((s) => s.save);
  const reset = useLabRun((s) => s.reset);

  // syncTempColor(): warna thumb slider = warna ekstrak dari parameter saat ini.
  const thumbColor = useMemo(() => compute(temp, solvent, ratio).color, [temp, solvent, ratio]);
  const shown = phase === "done" && result ? result : null;
  const liquid =
    phase === "done" && result
      ? { height: "62%", background: result.color }
      : { height: phase === "running" ? "30%" : "0%", background: LIQUID_IDLE };
  const deltaOn = Boolean(shown && prev);

  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.lab")}
        </span>
        <h2 className="section-title">
          {t("lab.title")}
        </h2>
        <p className="section-lead">
          {t("lab.lead")}
        </p>
      </div>
      <div className="lab-layout">
        {/* Panel kontrol */}
        <aside className="lab-controls panel">
          <h3>
            {t("lab.controls")}
          </h3>
          <div className="control-group">
            <div className="control-head">
              <label htmlFor="temp-range">
                {t("lab.tempLabel")}
              </label>
              <span className="control-badge">
                40–80
              </span>
            </div>
            <input
              id="temp-range"
              type="range"
              min="40"
              max="80"
              step="1"
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              style={{
                "--thumb-color": thumbColor,
                // bindRangeProgress(): --range-pct untuk jejak isian slider
                "--range-pct": `${((temp - 40) / (80 - 40)) * 100}%`,
              } as React.CSSProperties}
            />
            <div className="range-value"><span id="temp-value">{temp}</span><span className="unit"> °C</span></div>
            <div className="range-ticks" aria-hidden="true"><span>40</span><span>50</span><span>60</span><span>70</span><span>80</span></div>
            <div id="temp-presets" className="temp-presets" role="group" aria-label={t("lab.presets")}>
              {TEMPS.map((T, i) => (
                <button
                  key={T}
                  type="button"
                  className={cn("temp-preset", temp === T && "active")}
                  data-temp={T}
                  aria-pressed={temp === T}
                  title={fill(t("lab.presetTip"), { T })}
                  aria-label={fill(t("lab.presetTip"), { T })}
                  style={{ "--preset-c": PRESET_COLORS[i] } as React.CSSProperties}
                  onClick={() => setTemp(T)}
                >
                  {T + "°"}
                </button>
              ))}
            </div>
          </div>
          <div className="control-group">
            <span className="control-label">
              {t("lab.solventLabel")}
            </span>
            <div className="option-grid two">
              <label className="option-pill">
                <input type="radio" name="solvent" value="water" checked={solvent === "water"} onChange={() => setSolvent("water")} />
                <span className="opt-title">
                  {t("lab.solventWater")}
                </span>
                <span className="opt-sub">
                  H₂O
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="solvent" value="etanol50" checked={solvent === "etanol50"} onChange={() => setSolvent("etanol50")} />
                <span className="opt-title">
                  {t("lab.solventEtanol")}
                </span>
                <span className="opt-sub">
                  C₂H₅OH 50%
                </span>
              </label>
            </div>
          </div>
          <div className="control-group">
            <span className="control-label">
              {t("lab.ratioLabel")}
            </span>
            <div className="option-grid three">
              <label className="option-pill">
                <input type="radio" name="ratio" value="1:10" checked={ratio === "1:10"} onChange={() => setRatio("1:10")} />
                <span className="opt-title">
                  1 : 10
                </span>
                <span className="opt-sub">
                  {t("lab.ratioDense")}
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="ratio" value="1:15" checked={ratio === "1:15"} onChange={() => setRatio("1:15")} />
                <span className="opt-title">
                  1 : 15
                </span>
                <span className="opt-sub">
                  {t("lab.ratioStd")}
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="ratio" value="1:20" checked={ratio === "1:20"} onChange={() => setRatio("1:20")} />
                <span className="opt-title">
                  1 : 20
                </span>
                <span className="opt-sub">
                  {t("lab.ratioDilute")}
                </span>
              </label>
            </div>
          </div>
          <div className="fixed-params">
            <span>{t("lab.fixed")}</span>
          </div>
          <div className="lab-actions">
            <button id="btn-run" className="btn btn-primary btn-block" type="button" onClick={run}>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5.5v13l11-6.5z"></path></svg>
              <span>
                {t("lab.run")}
              </span>
            </button>
            <button id="btn-save" className="btn btn-secondary btn-block" type="button" disabled={!canSave} onClick={save}>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><path d="M17 21v-8H7v8"></path><path d="M7 3v5h8"></path></svg>
              <span>
                {t("lab.save")}
              </span>
            </button>
            <button id="btn-reset" className="btn btn-ghost btn-block" type="button" onClick={reset}>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 4v5h5"></path></svg>
              <span>
                {t("lab.reset")}
              </span>
            </button>
          </div>
        </aside>
        {/* Panel hasil */}
        <div className="lab-stage panel">
          <div id="lab-status" className={cn("lab-status", status.cls)} role="status" aria-live="polite">
            {fill(t(status.key), status.map)}
          </div>
          <div className="beaker-area">
            <div id="beaker" className="beaker">
              <div id="beaker-liquid" className="beaker-liquid" style={liquid}>
              </div>
              <div className="beaker-ticks" aria-hidden="true">
              </div>
              <div id="beaker-label" className="beaker-label">
                {phase === "idle" ? t("lab.beakerIdle") : (phase === "running" ? runTemp : result?.temp ?? runTemp) + " °C"}
              </div>
            </div>
            <div className="beaker-caption">
              {t("lab.beakerCaption")}
            </div>
          </div>
          <div id="lab-results" className={cn("lab-results", !shown && "hidden", shown && fresh && "fresh")}>
            <div className="metric" title={t("metric.A.tip")}><span className="metric-label">{t("metric.A")}</span><CountUp id="res-A" className="metric-value" value={shown ? shown.A : null} decimals={3} runId={runId} /></div>
            <div className="metric" title={t("metric.lamda.tip")}><span className="metric-label">{t("metric.lamda")}</span><CountUp id="res-lamda" className="metric-value" value={shown ? shown.lamdaMax : null} decimals={0} runId={runId} /></div>
            <div className="metric" title={t("metric.L.tip")}><span className="metric-label">{t("metric.L")}</span><CountUp id="res-L" className="metric-value" value={shown ? shown.L : null} decimals={1} runId={runId} /></div>
            <div className="metric" title={t("metric.a.tip")}><span className="metric-label">{t("metric.a")}</span><CountUp id="res-a" className="metric-value" value={shown ? shown.a : null} decimals={1} runId={runId} /></div>
            <div className="metric" title={t("metric.b.tip")}><span className="metric-label">{t("metric.b")}</span><CountUp id="res-b" className="metric-value" value={shown ? shown.b : null} decimals={1} runId={runId} /></div>
            <div className="metric" title={t("metric.KS.tip")}><span className="metric-label">{t("metric.KS")}</span><CountUp id="res-KS" className="metric-value" value={shown ? shown.KS : null} decimals={2} runId={runId} /></div>
            <div className="metric" title={t("metric.yield.tip")}><span className="metric-label">{t("metric.yield")}</span><CountUp id="res-yield" className="metric-value" value={shown ? shown.yield : null} decimals={1} runId={runId} /></div>
            <div id="delta-row" className={cn("delta-row", !deltaOn && "hidden")} aria-live="polite">
              {deltaOn && shown && prev && (
                <>
                  <span className="delta-title">{t("lab.deltaTitle")}</span>
                  <span className="delta-vs">{fill(t("lab.deltaVs"), { T: prev.temp })}</span>
                  <DeltaChip label={t("lab.deltaA")} delta={shown.a - prev.a} decimals={1} />
                  <DeltaChip label={t("lab.deltaKS")} delta={shown.KS - prev.KS} decimals={2} />
                  <DeltaChip label={t("lab.deltaYield")} delta={shown.yield - prev.yield} decimals={1} />
                </>
              )}
            </div>
          </div>
          <div id="spectrum-panel" className={cn("spectrum-panel", !shown && "hidden", shown && fresh && "fresh")}>
            <h4>
              {t("lab.spectrumTitle")}
            </h4>
            <LabSpectrumChart id="spectrum-canvas" className="chart-canvas" width="640" height="300" />
          </div>
        </div>
      </div>
    </>
  );
}
