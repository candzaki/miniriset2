import { useState, type CSSProperties } from "react";
import { describeKey, inkOn, phColor } from "@/lib/indicator-color";
import { InteractiveBeakerPhysics } from "@/components/ui21/InteractiveBeakerPhysics";
import { IndicatorLab3D } from "@/components/IndicatorLab3D";
import { TextScrambleReveal } from "@/components/ui21/TextScrambleReveal";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const PH_DEFAULT = 7;
const segVar = (c: string, ink: string) =>
  ({ "--phc": c, "--phc-ink": ink }) as CSSProperties;

export function IndikatorSection() {
  const { t, tl, fill, lang } = useI18n();
  const [ph, setPh] = useState<number>(PH_DEFAULT);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  const color = phColor(ph);
  const species =
    ph <= 3
      ? { formula: "H₂In⁺", state: lang === "id" ? "Terprotonasi penuh (Asam Kuat)" : "Fully protonated (Strong Acid)", wl: "≈ 445 nm" }
      : ph <= 6
        ? { formula: "H₂In⁺ / HIn", state: lang === "id" ? "Transisi Asam Lemah" : "Weak Acid Transition", wl: "≈ 485 nm" }
        : ph === 7
          ? { formula: "HIn", state: lang === "id" ? "Bentuk Kuinoid Netral" : "Neutral Quinoid Form", wl: "≈ 540 nm" }
          : ph <= 10
            ? { formula: "HIn / In⁻", state: lang === "id" ? "Deprotonasi Parsial (Basa Lemah)" : "Partially Deprotonated (Weak Base)", wl: "≈ 558 nm" }
            : { formula: "In²⁻", state: lang === "id" ? "Anion Terkonjugasi (Basa Kuat)" : "Conjugated Anion (Strong Base)", wl: "≈ 575 nm" };

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.ind")}</span>
          <span className="section-meta-badge">pH 1–14 · H₂In⁺ ⇌ HIn ⇌ In²⁻</span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("ind.title")} />
        </h2>
        <p className="section-lead">{t("ind.lead")}</p>
      </div>

      <div className="indicator-layout">
        <div className="lab-controls panel">
          <div className="console-head">
            <span className="ledger-index">01 · KOMPARATOR pH</span>
            <h3>{t("ind.controlTitle")}</h3>
          </div>

          <div className="control-group">
            <div className="control-head">
              <label htmlFor="ph-range">{t("ind.phLabel")}</label>
              <span className="control-badge accent">
                pH <b id="ph-value">{ph}</b>
              </span>
            </div>
            <input
              id="ph-range"
              type="range"
              min="1"
              max="14"
              step="1"
              value={ph}
              style={
                {
                  "--thumb-color": color,
                  "--range-pct": `${((ph - 1) / 13) * 100}%`,
                } as CSSProperties
              }
              onChange={(e) => setPh(Number(e.target.value))}
            />
          </div>

          <div id="ph-strip" className="ph-strip">
            <div className="ph-scale" role="group" aria-label={t("ind.phLabel")}>
              {[...Array(14)]
                .map((_, i) => i + 1)
                .map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={cn("ph-seg", n === ph && "active")}
                    data-ph={n}
                    style={segVar(phColor(n), inkOn(phColor(n)))}
                    aria-label={"pH " + n}
                    aria-pressed={n === ph}
                    onClick={() => setPh(n)}
                  >
                    <span className="ph-num">{n}</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Protonation Equilibrium Readout */}
          <div className="ph-equilibrium-box" aria-live="polite">
            <div className="ph-eq-row">
              <span className="ph-eq-k">{lang === "id" ? "Spesies Dominan" : "Dominant Species"}</span>
              <strong className="ph-eq-v mono">
                <TextScrambleReveal text={species.formula} />
              </strong>
            </div>
            <div className="ph-eq-row">
              <span className="ph-eq-k">{lang === "id" ? "Puncak Serapan" : "Absorption Peak"}</span>
              <strong className="ph-eq-v mono">
                <TextScrambleReveal text={species.wl} />
              </strong>
            </div>
            <div className="ph-eq-row">
              <span className="ph-eq-k">{lang === "id" ? "Keadaan Ionik" : "Ionic State"}</span>
              <span className="ph-eq-state">{species.state}</span>
            </div>
          </div>

          <div
            id="ph-description"
            className="ph-description"
            style={{ "--ph-now": color } as CSSProperties}
          >
            <span className="ph-desc-swatch" style={{ background: color }} aria-hidden="true" />
            <span>{t(describeKey(ph))}</span>
          </div>
        </div>

        <div className="lab-stage panel">
          <div className="stage-top-bar">
            <span className="ledger-index">02 · RESPON KROMATIK & MEKANISME</span>
            <div className="stage-top-right">
              <div className="stage-mode-toggle" role="tablist" aria-label={lang === "id" ? "Mode tampilan indikator" : "Indicator view mode"}>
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
              <span className="stage-phase-badge">pH {ph}</span>
            </div>
          </div>

          {viewMode === "3d" ? (
            <IndicatorLab3D
              ph={ph}
              color={color}
              speciesFormula={species.formula}
              wavelength={species.wl}
              lang={lang}
            />
          ) : (
            <div className="beaker-area ph-indicator-beaker">
              <div id="ph-beaker" className="beaker">
                <div
                  id="ph-liquid"
                  className="beaker-liquid"
                  style={{ background: color, height: "70%" }}
                />
                <InteractiveBeakerPhysics
                  temperature={55}
                  active={true}
                  liquidColor={color}
                  fillPercent={70}
                />
                <div className="beaker-ticks" aria-hidden="true" />
                <div id="ph-beaker-label" className="beaker-label">
                  {"pH " + ph}
                </div>
              </div>
              <div className="beaker-caption">{t("ind.beakerCaption")}</div>
              <p
                id="ph-color-value"
                className="ph-color-value"
                style={{ "--ph-now": color } as CSSProperties}
              >
                <TextScrambleReveal text={color} />
              </p>
            </div>
          )}

          <div className="theory-card inset">
            <span className="ledger-index">MEKANISME PROTONASI BRAZILEIN</span>
            <h4>{t("ind.mechanismTitle")}</h4>
            <p>{t("ind.mechanism")}</p>
          </div>
        </div>
      </div>

      <div className="ind-extra-grid">
        <div className="panel ind-house">
          <div className="console-head">
            <span className="ledger-index">03 · SAMPEL RUMAH TANGGA</span>
            <h3>{t("ind.houseTitle")}</h3>
          </div>
          <p className="panel-hint">{t("ind.houseHint")}</p>
          <div id="ph-household" className="house-list">
            {CONTENT.household.map((item) => {
              const isSelected = Math.round(item.ph) === ph;
              return (
                <button
                  key={item.ph}
                  type="button"
                  className={cn("house-item", isSelected && "active")}
                  aria-pressed={isSelected}
                  title={tl(item.name) + " · pH " + item.ph}
                  onClick={() => setPh(Math.round(item.ph))}
                >
                  <span
                    className="house-chip"
                    aria-hidden="true"
                    style={{ "--phc": phColor(item.ph) } as CSSProperties}
                  />
                  <span className="house-info">
                    <span className="house-name">{tl(item.name)}</span>
                    <span className="house-note">{tl(item.note)}</span>
                  </span>
                  <span className="house-ph">{fill(t("ind.housePh"), { pH: item.ph })}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel ind-steps">
          <div className="console-head">
            <span className="ledger-index">04 · PROSEDUR UJI TETES</span>
            <h3>{t("ind.stepsTitle")}</h3>
          </div>
          <ol className="step-list">
            <li className="step-item">
              <span className="step-num">01</span>
              <div>
                <h4>{t("ind.step1Title")}</h4>
                <p>{t("ind.step1Body")}</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-num">02</span>
              <div>
                <h4>{t("ind.step2Title")}</h4>
                <p>{t("ind.step2Body")}</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-num">03</span>
              <div>
                <h4>{t("ind.step3Title")}</h4>
                <p>{t("ind.step3Body")}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </>
  );
}
