import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CONTENT } from "@/lib/content";
import { TEMPS, compute } from "@/lib/model";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/Icon";
import { MagneticButton } from "@/components/ui21/MagneticButton";
import { TextScrambleReveal } from "@/components/ui21/TextScrambleReveal";
import { SlideUpText } from "@/components/ui/slide-up-text";
import HelixRibbonHero from "@/components/ui/helix-ribbon-hero";
import { useLabRun, useUi } from "@/lib/store";
import { HeroSpectrumChart } from "@/sections/dynamic/charts";
import type { SectionName } from "@/lib/nav-icons";

const SWATCHES = TEMPS.map((T) => {
  const m = compute(T, "water", "1:15");
  return { T, color: m.color, A: m.A, a: m.a, KS: m.KS, yield: m.yield };
});

export function BerandaSection() {
  const { t, tl, tList, fill, lang } = useI18n();
  const goTo = useUi((s) => s.goTo);
  const goToPrelab = useUi((s) => s.goToPrelab);
  const setTemp = useLabRun((s) => s.setTemp);
  const [inspectedTemp, setInspectedTemp] = useState<number>(70);
  const [overviewTab, setOverviewTab] = useState<"konteks" | "spesifikasi">("konteks");
  const [showGuide, setShowGuide] = useState<boolean>(() => {
    try {
      return localStorage.getItem("vl-secang-hide-guide") !== "1";
    } catch {
      return true;
    }
  });
  const reduce = useReducedMotion();

  const dismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem("vl-secang-hide-guide", "1");
    } catch {
      /* ignore */
    }
  };

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  const activeSample = SWATCHES.find((s) => s.T === inspectedTemp) ?? SWATCHES[3];
  const keywords = tl(CONTENT.keywords)
    .split("·")
    .map((k) => k.trim())
    .filter(Boolean);

  const routeForKeyword = (kw: string): SectionName => {
    const low = kw.toLowerCase();
    if (low.includes("uv-vis") || low.includes("l*a*b*") || low.includes("k/s")) return "data";
    if (low.includes("suhu") || low.includes("temperature") || low.includes("intensitas") || low.includes("intensity")) return "lab";
    return "teori";
  };

  const flowTargets: SectionName[] = ["prelab", "teori", "lab", "data"];

  return (
    <div className="monograph-home">
      {/* 0. 3D Interactive Helix Ribbon Story Hero */}
      <HelixRibbonHero
        autoPlay
        lang={lang}
        onPrimaryAction={() => goTo("lab")}
        primaryActionLabel={lang === "id" ? "Masuk Lab 3D" : "Enter 3D Lab"}
      />

      {/* 0.5 Panduan Cepat 3 Langkah untuk Pengguna Baru (HP, Tablet & PC) */}
      {showGuide && (
        <aside className="quickstart-bar print:hidden" aria-label={lang === "id" ? "Panduan cepat praktikum" : "Quick start guide"}>
          <div className="quickstart-head">
            <span className="quickstart-badge">
              {lang === "id" ? "PANDUAN CEPAT · 3 LANGKAH" : "QUICK START · 3 STEPS"}
            </span>
            <button
              type="button"
              className="quickstart-close"
              onClick={dismissGuide}
              aria-label={lang === "id" ? "Tutup panduan cepat" : "Dismiss quick guide"}
            >
              ✕
            </button>
          </div>
          <div className="quickstart-steps">
            <button type="button" className="quickstart-step" onClick={() => goToPrelab("k3lh")}>
              <span className="qs-num">01</span>
              <span>
                <strong>{lang === "id" ? "Pre-Lab & Teori" : "Pre-Lab & Theory"}</strong>
                <small>{lang === "id" ? "Pahami K3LH & kromofor brazilein" : "Review safety & brazilein theory"}</small>
              </span>
            </button>
            <button type="button" className="quickstart-step" onClick={() => goTo("lab")}>
              <span className="qs-num">02</span>
              <span>
                <strong>{lang === "id" ? "Simulasi Lab 3D & pH" : "3D Lab & pH Test"}</strong>
                <small>{lang === "id" ? "Uji suhu 40–80 °C & indikator pH" : "Run 40–80 °C extraction & pH test"}</small>
              </span>
            </button>
            <button type="button" className="quickstart-step" onClick={() => goTo("lkpd")}>
              <span className="qs-num">03</span>
              <span>
                <strong>{lang === "id" ? "Isi E-LKM & Simpan PDF" : "Fill E-LKM & Save PDF"}</strong>
                <small>{lang === "id" ? "Data tersinkron otomatis siap cetak A4" : "Auto-synced table & A4 PDF export"}</small>
              </span>
            </button>
          </div>
        </aside>
      )}

      {/* 1. Clean 2-Column Hero & Live Spectrophotometer Stage */}
      <section className="hero-panel" aria-label={t("home.heroTitle")}>
        <div className="hero">
          <div className="hero-content">
            <motion.div {...enter(0)} className="monograph-register">
              <span className="register-code">EXP-2026 · GREEN CHEMISTRY VIRTUAL LAB</span>
              <span className="register-sep" aria-hidden="true">/</span>
              <span className="register-domain">{t("home.kicker")}</span>
            </motion.div>

            <motion.h2 {...enter(0.05)} className="hero-title">
              <SlideUpText text={t("home.heroTitle")} mode="chars" stagger={0.014} duration={0.34} />
            </motion.h2>
            <motion.p {...enter(0.1)} className="hero-lead">
              <SlideUpText text={t("home.heroLead")} mode="words" stagger={0.015} duration={0.3} />
            </motion.p>

            <motion.div {...enter(0.14)} className="hero-cta">
              <MagneticButton
                className="btn btn-primary btn-lg"
                type="button"
                onClick={() => goTo("lab")}
              >
                <span>
                  {lang === "id" ? "Mulai Praktikum Virtual" : "Start Virtual Practicum"}
                </span>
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
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </MagneticButton>
              <MagneticButton
                className="btn btn-outline btn-lg"
                type="button"
                onClick={() => goTo("lkpd")}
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
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                  <path d="M9 12h6M9 16h4" />
                </svg>
                <span>
                  {lang === "id" ? "Buka E-LKM / LKPD" : "Open Interactive E-LKM"}
                </span>
              </MagneticButton>
              <MagneticButton
                className="btn btn-outline btn-lg"
                type="button"
                onClick={() => goToPrelab("k3lh")}
              >
                <Icon name="flask" className="btn-ico" />
                <span>
                  {lang === "id" ? "Pre-Lab & K3LH" : "Pre-Lab & Safety"}
                </span>
              </MagneticButton>
            </motion.div>

            <motion.div
              {...enter(0.18)}
              className="hero-stats"
              role="list"
              aria-label={lang === "id" ? "Parameter Eksperimen" : "Experimental Parameters"}
            >
              <div className="hero-stat" role="listitem">
                <span className="hero-stat-idx">01</span>
                <strong>5 <small>level</small></strong>
                <span>{t("home.statTemp")} (40–80 °C)</span>
              </div>
              <div className="hero-stat" role="listitem">
                <span className="hero-stat-idx">02</span>
                <strong>30 <small>mnt</small></strong>
                <span>{t("home.statTime")}</span>
              </div>
              <div className="hero-stat" role="listitem">
                <span className="hero-stat-idx">03</span>
                <strong>150 <small>rpm</small></strong>
                <span>{t("home.statRpm")} · 40 mesh</span>
              </div>
            </motion.div>
          </div>

          <motion.div {...enter(0.08)} className="hero-visual">
            <div className="hero-spec">
              <div className="hero-spec-head">
                <div>
                  <span className="hero-spec-badge">{t("home.specTitle")}</span>
                  <span className="hero-spec-sub">{t("home.specNote")}</span>
                </div>
                <span className="spec-live-tag">UV-VIS 400–700 nm</span>
              </div>

              <HeroSpectrumChart
                id="hero-spectrum"
                className="hero-spec-canvas"
                width="360"
                height="150"
                aria-hidden="true"
              />

              <div className="spec-telemetry-bar" aria-live="polite">
                <div className="spec-telemetry-cell">
                  <span className="spec-telemetry-k">{lang === "id" ? "Suhu Uji" : "Test Temp"}</span>
                  <strong className="spec-telemetry-v">
                    <TextScrambleReveal text={`${activeSample.T} °C`} />
                  </strong>
                </div>
                <div className="spec-telemetry-cell">
                  <span className="spec-telemetry-k">A (540 nm)</span>
                  <strong className="spec-telemetry-v">
                    <TextScrambleReveal text={activeSample.A.toFixed(3)} />
                  </strong>
                </div>
                <div className="spec-telemetry-cell">
                  <span className="spec-telemetry-k">CIE a*</span>
                  <strong className="spec-telemetry-v">
                    <TextScrambleReveal text={`+${activeSample.a.toFixed(1)}`} />
                  </strong>
                </div>
                <div className="spec-telemetry-cell">
                  <span className="spec-telemetry-k">K/S</span>
                  <strong className="spec-telemetry-v">
                    <TextScrambleReveal text={activeSample.KS.toFixed(2)} />
                  </strong>
                </div>
              </div>

              <div
                id="hero-swatches"
                className="hero-swatches"
                role="group"
                aria-label={t("lab.presets")}
              >
                {SWATCHES.map(({ T, color }) => (
                  <button
                    key={T}
                    type="button"
                    className={"hero-swatch" + (inspectedTemp === T ? " active" : "")}
                    data-temp={T}
                    style={{ background: color }}
                    title={fill(t("home.presetTip"), { T })}
                    aria-label={fill(t("home.presetTip"), { T })}
                    onMouseEnter={() => setInspectedTemp(T)}
                    onFocus={() => setInspectedTemp(T)}
                    onClick={() => {
                      goTo("lab");
                      setTemp(T);
                    }}
                  >
                    <span className="hero-swatch-temp">{T}°</span>
                  </button>
                ))}
              </div>
              <p className="hero-spec-hint">{t("home.specHint")}</p>
            </div>

            <dl className="hero-facts">
              <div className="hero-fact-row">
                <dt>Simplisia</dt>
                <dd>Caesalpinia sappan L.</dd>
              </div>
              <div className="hero-fact-row">
                <dt>Prekursor</dt>
                <dd>Brazilin (C₁₆H₁₄O₅ · 285 nm)</dd>
              </div>
              <div className="hero-fact-row">
                <dt>Kromofor</dt>
                <dd>Brazilein (C₁₆H₁₂O₅ · 540 nm)</dd>
              </div>
              <div className="hero-fact-row">
                <dt>Metrik</dt>
                <dd>CIE L*a*b* · K/S · UV-Vis</dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </section>

      {/* 2. Module Directory — 4 Primary Stages + Quick Module Jumps */}
      <section className="protocol-stepper-section" aria-label={t("home.flowTitle")}>
        <div className="ledger-section-head">
          <span className="label">01 / ALUR MODUL PRAKTIKUM</span>
          <h3><SlideUpText text={t("home.flowTitle")} mode="words" /></h3>
          <p>{t("home.flowLead")}</p>
        </div>

        <div className="flow-strip">
          {[1, 2, 3, 4].map((num, idx) => {
            const target = flowTargets[idx];
            return (
              <button
                key={num}
                type="button"
                className="flow-step"
                onClick={() => goTo(target)}
              >
                <div className="flow-step-top">
                  <span className="flow-num">0{num}</span>
                  <span className="flow-action-hint">
                    {lang === "id" ? "Buka halaman →" : "Open page →"}
                  </span>
                </div>
                <div>
                  <h4>{t(`home.flow${num}Title`)}</h4>
                  <p>{t(`home.flow${num}Body`)}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="home-quick-modules">
          <span className="label">{lang === "id" ? "MODUL PENDUKUNG" : "SUPPORTING MODULES"}</span>
          <div className="home-quick-links">
            <button type="button" className="keyword-chip" onClick={() => goTo("indikator")}>
              {lang === "id" ? "Indikator pH Alami" : "Natural pH Indicator"}
            </button>
            <button type="button" className="keyword-chip" onClick={() => goTo("video")}>
              {lang === "id" ? "Video & Molekul 3D" : "Video & 3D Molecule"}
            </button>
            <button type="button" className="keyword-chip" onClick={() => goTo("kuis")}>
              {lang === "id" ? "Kuis Evaluasi" : "Evaluation Quiz"}
            </button>
            <button type="button" className="keyword-chip" onClick={() => goTo("lkpd")}>
              {lang === "id" ? "Lembar Kerja (LKPD)" : "Worksheet (LKPD)"}
            </button>
          </div>
        </div>
      </section>

      {/* 3. Tabbed Research Context & Specification (keeps homepage compact & scannable) */}
      <section className="home-ledger-section" aria-label={t("home.whyTitle")}>
        <div className="home-tab-header">
          <div className="ledger-section-head" style={{ marginBottom: 0 }}>
            <span className="label">02 / RINGKASAN MONOGRAF</span>
            <h3>
              <SlideUpText
                text={
                  overviewTab === "konteks"
                    ? t("home.whyTitle")
                    : lang === "id"
                      ? "Capaian Pembelajaran & Desain Eksperimen"
                      : "Learning Objectives & Experimental Design"
                }
                mode="words"
              />
            </h3>
          </div>
          <div className="segmented-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={overviewTab === "konteks"}
              className={"segmented-tab" + (overviewTab === "konteks" ? " active" : "")}
              onClick={() => setOverviewTab("konteks")}
            >
              {lang === "id" ? "Konteks Etnosains" : "Ethnoscience Context"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={overviewTab === "spesifikasi"}
              className={"segmented-tab" + (overviewTab === "spesifikasi" ? " active" : "")}
              onClick={() => setOverviewTab("spesifikasi")}
            >
              {lang === "id" ? "Capaian & Variabel" : "Goals & Variables"}
            </button>
          </div>
        </div>

        {overviewTab === "konteks" ? (
          <div className="asymmetric-ledger">
            <article className="ledger-flagship">
              <div className="ledger-card-top">
                <span className="ledger-index">01 · ETNOSAINS BATIK</span>
                <Icon name="wood" className="ico-static" />
              </div>
              <h4>{t("home.why1Title")}</h4>
              <p>{t("home.why1Body")}</p>
              <div className="reaction-strip" aria-label={lang === "id" ? "Jalur oksidasi pigmen" : "Pigment oxidation pathway"}>
                <div className="reaction-node">
                  <span className="reaction-formula">C₁₆H₁₄O₅</span>
                  <strong>Brazilin</strong>
                  <small>{lang === "id" ? "Tak berwarna · λ 285 nm" : "Colorless · λ 285 nm"}</small>
                </div>
                <div className="reaction-arrow" aria-hidden="true">
                  <span>+ O₂ / ΔT</span>
                  <div className="reaction-line" />
                </div>
                <div className="reaction-node active">
                  <span className="reaction-formula">C₁₆H₁₂O₅</span>
                  <strong>Brazilein</strong>
                  <small>{lang === "id" ? "Merah kuinoid · λ 540 nm" : "Quinoid red · λ 540 nm"}</small>
                </div>
              </div>
            </article>

            <div className="ledger-side-stack">
              <article className="ledger-row-card">
                <div className="ledger-card-top">
                  <span className="ledger-index">02 · KOLORIMETRI & SPEKTROSKOPI</span>
                  <Icon name="chart" className="ico-static" />
                </div>
                <h4>{t("home.why2Title")}</h4>
                <p>{t("home.why2Body")}</p>
              </article>

              <article className="ledger-row-card">
                <div className="ledger-card-top">
                  <span className="ledger-index">03 · GREEN CHEMISTRY</span>
                  <Icon name="leaf" className="ico-static" />
                </div>
                <h4>{t("home.why3Title")}</h4>
                <p>{t("home.why3Body")}</p>
              </article>
            </div>
          </div>
        ) : (
          <div className="spec-matrix-grid">
            <div className="info-card">
              <div className="info-card-head">
                <span className="ledger-index">03 · CAPAIAN PEMBELAJARAN</span>
                <span className="card-glyph" aria-hidden="true">
                  <Icon name="target" className="ico-static" />
                </span>
              </div>
              <h3>{t("home.goalTitle")}</h3>
              <ol className="numbered-spec-list">
                {tList("home.goals").map((item, i) => (
                  <li key={i}>
                    <span className="spec-li-num">0{i + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="info-card">
              <div className="info-card-head">
                <span className="ledger-index">04 · DESAIN EKSPERIMEN & INDEKS</span>
                <span className="card-glyph" aria-hidden="true">
                  <Icon name="flask" className="ico-static" />
                </span>
              </div>
              <h3>{t("home.varTitle")}</h3>
              <ul className="variable-spec-list">
                {tList("home.variables").map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>

              <div className="keyword-matrix-block">
                <span className="label">{t("home.keyTitle")}</span>
                <div id="home-keywords" className="keyword-tag-cloud">
                  {keywords.map((kw, i) => (
                    <button
                      key={i}
                      type="button"
                      className="keyword-chip"
                      onClick={() => goTo(routeForKeyword(kw))}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="note-box" role="note">
        <span className="note-icon" aria-hidden="true">
          <Icon name="info" className="ico-static" />
        </span>
        <p>
          <strong>{t("home.noteTitle")}</strong>{" "}
          <span>{t("home.note")}</span>
        </p>
      </div>
    </div>
  );
}
