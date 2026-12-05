import { useMemo, useState } from "react";
import { CountUp } from "@/components/CountUp";
import { ExtractionLab3D } from "@/components/ExtractionLab3D";
import { SonarGrid } from "@/components/ui/sonar-grid";
import { InteractiveBeakerPhysics } from "@/components/ui21/InteractiveBeakerPhysics";
import { AnimatedBeamStage } from "@/components/ui21/AnimatedBeamStage";
import { MagneticButton } from "@/components/ui21/MagneticButton";
import { TextScrambleReveal } from "@/components/ui21/TextScrambleReveal";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { LabSpectrumChart } from "@/sections/dynamic/charts";
import { cn } from "@/lib/utils";
import { fill, useI18n } from "@/lib/i18n";
import { TEMPS, compute } from "@/lib/model";
import { useLabRun, useUi } from "@/lib/store";

const PRESET_COLORS = TEMPS.map((T) => compute(T, "water", "1:15").color);
const LIQUID_IDLE = "#f3d9c4";

function DeltaChip({
  label,
  delta,
  decimals,
}: {
  label: string;
  delta: number;
  decimals: number;
}) {
  const epsilon = Math.pow(10, -decimals) / 2;
  const value = Math.abs(delta) < epsilon ? 0 : delta;
  const dirSymbol = value > 0 ? "↑ " : value < 0 ? "↓ " : "= ";
  return (
    <span className={"delta-chip " + (value > 0 ? "up" : value < 0 ? "down" : "flat")}>
      <span>{label}</span>
      <b>
        {dirSymbol}
        {(value > 0 ? "+" : "") + value.toFixed(decimals)}
      </b>
    </span>
  );
}

export function LabSection() {
  const { t, lang } = useI18n();
  const goTo = useUi((s) => s.goTo);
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
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  const previewModel = useMemo(
    () => compute(temp, solvent, ratio),
    [temp, solvent, ratio],
  );
  const thumbColor = previewModel.color;
  const shown = phase === "done" && result ? result : null;
  const liquid =
    phase === "done" && result
      ? { height: "64%", background: result.color }
      : { height: phase === "running" ? "34%" : "0%", background: LIQUID_IDLE };
  const deltaOn = Boolean(shown && prev);
  const transmittancePct = shown ? Math.pow(10, -shown.A) * 100 : null;

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.lab")}</span>
          <span className="section-meta-badge">
            UV-VIS · CIE L*a*b* · K/S
          </span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("lab.title")} />
        </h2>
        <p className="section-lead">{t("lab.lead")}</p>
      </div>

      <div className="lab-layout">
        {/* 21st.dev Precision Control Console */}
        <aside className="lab-controls panel" aria-label={t("lab.controls")}>
          <div className="console-head">
            <span className="ledger-index">01 · KONSOL PARAMETER</span>
            <h3>{t("lab.controls")}</h3>
          </div>

          <div className="control-group">
            <div className="control-head">
              <label htmlFor="temp-range">{t("lab.tempLabel")}</label>
              <span className="control-badge">40–80 °C</span>
            </div>

            <div className="thermal-readout-box">
              <div className="range-value">
                <span id="temp-value">{temp}</span>
                <span className="unit"> °C</span>
              </div>
              <div className="thermal-swatch-preview">
                <span
                  className="thermal-swatch-dot"
                  style={{ background: thumbColor }}
                  aria-hidden="true"
                />
                <span className="thermal-zone-label">
                  {temp < 55
                    ? lang === "id" ? "Pra-optimum" : "Sub-optimum"
                    : temp <= 72
                      ? lang === "id" ? "Zona Optimum" : "Optimum Zone"
                      : lang === "id" ? "Risiko Degradasi" : "Degradation Risk"}
                </span>
              </div>
            </div>

            <input
              id="temp-range"
              type="range"
              min="40"
              max="80"
              step="1"
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              style={
                {
                  "--thumb-color": thumbColor,
                  "--range-pct": `${((temp - 40) / (80 - 40)) * 100}%`,
                } as React.CSSProperties
              }
            />
            <div className="range-ticks" aria-hidden="true">
              <span>40°</span>
              <span>50°</span>
              <span>60°</span>
              <span>70°</span>
              <span>80°</span>
            </div>

            <div
              id="temp-presets"
              className="temp-presets"
              role="group"
              aria-label={t("lab.presets")}
            >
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
                  <span
                    className="preset-color-pip"
                    style={{ background: PRESET_COLORS[i] }}
                    aria-hidden="true"
                  />
                  <span>{T}°</span>
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">{t("lab.solventLabel")}</span>
            <div className="option-grid two">
              <label className="option-pill">
                <input
                  type="radio"
                  name="solvent"
                  value="water"
                  checked={solvent === "water"}
                  onChange={() => setSolvent("water")}
                />
                <span className="opt-title">{t("lab.solventWater")}</span>
                <span className="opt-sub">H₂O · Polar</span>
              </label>
              <label className="option-pill">
                <input
                  type="radio"
                  name="solvent"
                  value="etanol50"
                  checked={solvent === "etanol50"}
                  onChange={() => setSolvent("etanol50")}
                />
                <span className="opt-title">{t("lab.solventEtanol")}</span>
                <span className="opt-sub">C₂H₅OH 50%</span>
              </label>
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">{t("lab.ratioLabel")}</span>
            <div className="option-grid three">
              <label className="option-pill">
                <input
                  type="radio"
                  name="ratio"
                  value="1:10"
                  checked={ratio === "1:10"}
                  onChange={() => setRatio("1:10")}
                />
                <span className="opt-title">1 : 10</span>
                <span className="opt-sub">{t("lab.ratioDense")}</span>
              </label>
              <label className="option-pill">
                <input
                  type="radio"
                  name="ratio"
                  value="1:15"
                  checked={ratio === "1:15"}
                  onChange={() => setRatio("1:15")}
                />
                <span className="opt-title">1 : 15</span>
                <span className="opt-sub">{t("lab.ratioStd")}</span>
              </label>
              <label className="option-pill">
                <input
                  type="radio"
                  name="ratio"
                  value="1:20"
                  checked={ratio === "1:20"}
                  onChange={() => setRatio("1:20")}
                />
                <span className="opt-title">1 : 20</span>
                <span className="opt-sub">{t("lab.ratioDilute")}</span>
              </label>
            </div>
          </div>

          <div className="fixed-params">
            <span className="fixed-params-tag">
              {lang === "id" ? "VARIABEL KONTROL" : "CONTROLLED VARIABLES"}
            </span>
            <span>{t("lab.fixed")}</span>
          </div>

          <div className="lab-actions">
            <MagneticButton
              id="btn-run"
              className="btn btn-primary btn-block"
              type="button"
              onClick={run}
            >
              <svg
                className="btn-ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 5.5v13l11-6.5z" />
              </svg>
              <span>{t("lab.run")}</span>
            </MagneticButton>
            <MagneticButton
              id="btn-save"
              className="btn btn-secondary btn-block"
              type="button"
              disabled={!canSave}
              onClick={save}
            >
              <svg
                className="btn-ico"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <path d="M17 21v-8H7v8" />
                <path d="M7 3v5h8" />
              </svg>
              <span>{t("lab.save")}</span>
            </MagneticButton>
            <div className="lab-secondary-actions">
              <button
                id="btn-reset"
                className="btn btn-ghost btn-block"
                type="button"
                onClick={reset}
              >
                <span>{t("lab.reset")}</span>
              </button>
              <button
                className="btn btn-outline btn-block"
                type="button"
                onClick={() => goTo("data")}
              >
                <span>{lang === "id" ? "Lihat Tabel Data" : "View Data Table"}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* 21st.dev Optical Chamber & Spectrophotometric Stage */}
        <div className="lab-stage panel">
          <div className="stage-top-bar">
            <span className="ledger-index">02 · RUANG REAKSI & SPEKTROFOTOMETER</span>
            <div className="stage-top-right">
              <div className="stage-mode-toggle" role="tablist" aria-label={lang === "id" ? "Mode tampilan lab" : "Lab view mode"}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "3d"}
                  className={cn("stage-mode-btn", viewMode === "3d" && "active")}
                  onClick={() => setViewMode("3d")}
                >
                  3D
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "2d"}
                  className={cn("stage-mode-btn", viewMode === "2d" && "active")}
                  onClick={() => setViewMode("2d")}
                >
                  2D
                </button>
              </div>
              <span className="stage-phase-badge" data-phase={phase}>
                {phase === "running"
                  ? lang === "id" ? "EKSTRAKSI BERJALAN" : "EXTRACTING"
                  : phase === "done"
                    ? lang === "id" ? "TERUKUR" : "MEASURED"
                    : lang === "id" ? "SIAGA" : "STANDBY"}
              </span>
            </div>
          </div>

          <div
            id="lab-status"
            className={cn("lab-status", status.cls)}
            role="status"
            aria-live="polite"
          >
            <span className="status-indicator-tag">
              {phase === "running" ? "RUN" : phase === "done" ? "OK" : "IDLE"}
            </span>
            <span>{fill(t(status.key), status.map)}</span>
          </div>

          {/* 3D Interactive Chamber (Default) or 2D Classic Dual Apparatus View */}
          {viewMode === "3d" ? (
            <ExtractionLab3D
              temperature={phase === "running" ? runTemp : result?.temp ?? temp}
              liquidColor={shown ? shown.color : thumbColor}
              phase={phase}
              solvent={solvent}
              ratio={ratio}
              absorbance={shown ? shown.A : null}
              transmittancePct={transmittancePct}
              lang={lang}
            />
          ) : (
            <SonarGrid
              spacing={24}
              dotRadius={1.25}
              baseOpacity={0.22}
              pingEvery={phase === "running" ? 1.1 : 3.2}
              speed={220}
              ringWidth={76}
              amplitude={1.9}
              interactive={true}
              color={shown ? shown.color : thumbColor}
              pingArea={[0.18, 0.25, 0.82, 0.75]}
              className="apparatus-stage-grid"
            >
              <div className="beaker-area">
                <span className="apparatus-label">
                  {lang === "id" ? "BEJANA EKSTRAKSI (30 MNT · 150 RPM)" : "EXTRACTION VESSEL (30 MIN · 150 RPM)"}
                </span>
                <div id="beaker" className={cn("beaker", phase === "running" && "is-heating")}>
                  <div id="beaker-liquid" className="beaker-liquid" style={liquid} />
                  <InteractiveBeakerPhysics
                    temperature={phase === "running" ? runTemp : result?.temp ?? temp}
                    active={phase === "running" || phase === "done"}
                    liquidColor={shown ? shown.color : thumbColor}
                    fillPercent={phase === "done" ? 64 : phase === "running" ? 34 : 0}
                  />
                  <div className="beaker-ticks" aria-hidden="true" />
                  <div id="beaker-label" className="beaker-label">
                    {phase === "idle"
                      ? t("lab.beakerIdle")
                      : (phase === "running" ? runTemp : result?.temp ?? runTemp) + " °C"}
                  </div>
                </div>
                <div className="beaker-caption">{t("lab.beakerCaption")}</div>
              </div>

              <div className="cuvette-area">
                <span className="apparatus-label">
                  {lang === "id" ? "SEL KUVET UV-VIS (l = 1,0 cm)" : "UV-VIS CUVETTE CELL (l = 1.0 cm)"}
                </span>
                <AnimatedBeamStage
                  sampleColor={shown ? shown.color : thumbColor}
                  transmittancePct={transmittancePct}
                  active={phase === "running" || phase === "done"}
                />
                <div className="cuvette-meta-row">
                  <span>
                    {lang === "id" ? "Hukum Beer-Lambert: " : "Beer-Lambert Law: "}
                    <code className="mono">A = -log₁₀(I / I₀)</code>
                  </span>
                  {shown && (
                    <span className="cuvette-hex-badge">
                      <span className="color-swatch" style={{ background: shown.color }} aria-hidden="true" />
                      <code className="mono">
                        <TextScrambleReveal text={shown.color} />
                      </code>
                    </span>
                  )}
                </div>
              </div>
            </SonarGrid>
          )}

          {/* Empty / Standby / Loading State when no completed measurement is shown yet (R-27) */}
          {!shown && (
            <div className="lab-standby-card" role="region" aria-label={lang === "id" ? "Status Instrumen" : "Instrument Status"}>
              {phase === "running" ? (
                <div className="standby-running">
                  <span className="standby-spinner" aria-hidden="true" />
                  <div>
                    <strong>
                      {lang === "id"
                        ? `Mengekstraksi sampel pada ${runTemp} °C...`
                        : `Extracting sample at ${runTemp} °C...`}
                    </strong>
                    <p>
                      {lang === "id"
                        ? "Pelarut sedang menembus matriks kayu secang dan mengoksidasi brazilin menjadi brazilein."
                        : "Solvent is penetrating the sappanwood matrix and oxidizing brazilin into brazilein."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="standby-idle">
                  <div>
                    <strong>
                      {lang === "id"
                        ? "Instrumen siap: belum ada spektrum yang diukur pada sesi ini"
                        : "Instrument ready: no spectrum measured in this session yet"}
                    </strong>
                    <p>
                      {lang === "id"
                        ? `Parameter terpasang: ${temp} °C · ${solvent === "water" ? "Akuades (H₂O)" : "Bio-etanol 50%"} · Rasio ${ratio}. Tekan tombol di bawah untuk menjalankan ekstraksi dan membaca 7 metrik kolorimetri.`
                        : `Armed parameters: ${temp} °C · ${solvent === "water" ? "Distilled water (H₂O)" : "Bio-ethanol 50%"} · Ratio ${ratio}. Press the button below to run the extraction and read 7 colorimetric metrics.`}
                    </p>
                  </div>
                  <button type="button" className="btn btn-primary" onClick={run}>
                    {t("lab.run")} ({temp} °C)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 7-Channel Spectrophotometric Telemetry Grid */}
          <div
            id="lab-results"
            className={cn("lab-results", !shown && "hidden", shown && fresh && "fresh")}
          >
            <div className="metric" title={t("metric.A.tip")}>
              <span className="metric-label">{t("metric.A")}</span>
              <CountUp id="res-A" className="metric-value" value={shown ? shown.A : null} decimals={3} runId={runId} />
            </div>
            <div className="metric" title={t("metric.lamda.tip")}>
              <span className="metric-label">{t("metric.lamda")}</span>
              <CountUp id="res-lamda" className="metric-value" value={shown ? shown.lamdaMax : null} decimals={0} runId={runId} />
            </div>
            <div className="metric" title={t("metric.L.tip")}>
              <span className="metric-label">{t("metric.L")}</span>
              <CountUp id="res-L" className="metric-value" value={shown ? shown.L : null} decimals={1} runId={runId} />
            </div>
            <div className="metric" title={t("metric.a.tip")}>
              <span className="metric-label">{t("metric.a")}</span>
              <CountUp id="res-a" className="metric-value" value={shown ? shown.a : null} decimals={1} runId={runId} />
            </div>
            <div className="metric" title={t("metric.b.tip")}>
              <span className="metric-label">{t("metric.b")}</span>
              <CountUp id="res-b" className="metric-value" value={shown ? shown.b : null} decimals={1} runId={runId} />
            </div>
            <div className="metric" title={t("metric.KS.tip")}>
              <span className="metric-label">{t("metric.KS")}</span>
              <CountUp id="res-KS" className="metric-value" value={shown ? shown.KS : null} decimals={2} runId={runId} />
            </div>
            <div className="metric" title={t("metric.yield.tip")}>
              <span className="metric-label">{t("metric.yield")}</span>
              <CountUp id="res-yield" className="metric-value" value={shown ? shown.yield : null} decimals={1} runId={runId} />
            </div>

            <div
              id="delta-row"
              className={cn("delta-row", !deltaOn && "hidden")}
              aria-live="polite"
            >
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

          <div
            id="spectrum-panel"
            className={cn("spectrum-panel", !shown && "hidden", shown && fresh && "fresh")}
          >
            <div className="spectrum-panel-head">
              <h4>{t("lab.spectrumTitle")}</h4>
              {shown && (
                <span className="spectrum-meta-pill">
                  {shown.temp} °C · {shown.ratio} · λmax {shown.lamdaMax} nm
                </span>
              )}
            </div>
            <LabSpectrumChart
              id="spectrum-canvas"
              className="chart-canvas"
              width="640"
              height="300"
            />
          </div>
        </div>
      </div>
    </>
  );
}
