import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface OrbitalStage {
  id: string;
  step: string;
  titleId: string;
  titleEn: string;
  principle: string;
  metricLabel: string;
  metricValue: string;
  descId: string;
  descEn: string;
}

const ORBITAL_STAGES: OrbitalStage[] = [
  {
    id: "feedstock",
    step: "01",
    titleId: "Bahan Baku Terbarukan (Kayu Secang)",
    titleEn: "Renewable Feedstock (Sappanwood)",
    principle: "Prinsip #7 Green Chemistry: Penggunaan Bahan Baku Terbarukan",
    metricLabel: "Sumber Biomassa",
    metricValue: "100% Hayati (40 Mesh)",
    descId: "Memanfaatkan serutan teras kayu secang (Caesalpinia sappan L.) lokal sebagai pengganti pewarna azo sintetis berbasis petrokimia.",
    descEn: "Utilizes local sappanwood heartwood shavings (Caesalpinia sappan L.) to replace petrochemical synthetic azo dyes.",
  },
  {
    id: "extraction",
    step: "02",
    titleId: "Sintesis & Ekstraksi Pelarut Hijau",
    titleEn: "Green Solvent Extraction",
    principle: "Prinsip #5 Green Chemistry: Pelarut & Media Reaksi Lebih Aman",
    metricLabel: "Toksisitas Pelarut",
    metricValue: "Nol Pelarut Halogen/Kloroform",
    descId: "Menggunakan akuades (H₂O) dan bio-etanol 50% pada rasio 1:10–1:20 yang aman bagi praktikan sekolah dan mudah didegradasi.",
    descEn: "Uses distilled water (H₂O) and 50% bio-ethanol at 1:10–1:20 ratios, safe for students and biodegradable.",
  },
  {
    id: "energy",
    step: "03",
    titleId: "Optimasi Termal & Efisiensi Energi",
    titleEn: "Thermal Optimization & Energy Efficiency",
    principle: "Prinsip #6 Green Chemistry: Desain untuk Efisiensi Energi",
    metricLabel: "Titik Optimum Termal",
    metricValue: "60–70 °C (30 Menit)",
    descId: "Menghindari pemanasan mendidih berlebih (≥80 °C) sehingga menghemat energi sekaligus mencegah degradasi termal kromofor brazilein.",
    descEn: "Avoids excessive boiling (≥80 °C), saving thermal energy while preventing chromophore degradation.",
  },
  {
    id: "analysis",
    step: "04",
    titleId: "Analisis Real-Time Tanpa Derivatisasi",
    titleEn: "Real-Time Non-Destructive Analysis",
    principle: "Prinsip #11 Green Chemistry: Analisis Real-Time untuk Pencegahan Polusi",
    metricLabel: "Metode Kuantifikasi",
    metricValue: "UV-Vis 540 nm & CIE L*a*b*",
    descId: "Mengukur absorbansi dan koordinat warna secara langsung tanpa reagen derivatisasi berbahaya.",
    descEn: "Directly measures absorbance and color coordinates without hazardous derivatization reagents.",
  },
  {
    id: "neutralization",
    step: "05",
    titleId: "Netralisasi Limbah & Kompos Biomassa",
    titleEn: "Waste Neutralization & Biomass Composting",
    principle: "Prinsip #1 & #10 Green Chemistry: Pencegahan Limbah & Desain Degradasi",
    metricLabel: "Target pH Buangan",
    metricValue: "pH 6,5 – 7,5 (Netral)",
    descId: "Ampas serutan kayu dikomposkan sebagai biomassa organik, sedangkan filtrat uji pH dinetralkan sebelum dibuang.",
    descEn: "Spent wood shavings are composted as organic biomass, while pH assay filtrates are neutralized prior to disposal.",
  },
];

export function RadialOrbitalTimeline() {
  const { lang } = useI18n();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = ORBITAL_STAGES[activeIdx];

  return (
    <div className="ui21-orbital-wrap">
      <div className="ui21-cardstack-head">
        <div>
          <span className="ledger-index">SIKLUS HIDUP GREEN CHEMISTRY</span>
          <h3>
            {lang === "id"
              ? "Timeline Orbital Ekstraksi Berkelanjutan & Zero-Waste"
              : "Sustainable Extraction & Zero-Waste Orbital Timeline"}
          </h3>
        </div>
        <span className="section-meta-badge mono">
          TAHAP {current.step} / 05
        </span>
      </div>

      <div className="ui21-orbital-grid">
        {/* Radial SVG / Interactive Node Ring */}
        <div className="ui21-orbital-ring-box" role="tablist" aria-label="Green Chemistry Lifecycle">
          <svg viewBox="0 0 260 260" className="ui21-orbital-svg" aria-hidden="true">
            <circle cx="130" cy="130" r="92" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.35" />
            <circle cx="130" cy="130" r="46" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.2" />
          </svg>
          <div className="ui21-orbital-center">
            <span className="mono">C₁₆H₁₂O₅</span>
            <strong>GREEN LAB</strong>
          </div>
          {ORBITAL_STAGES.map((stage, idx) => {
            const angle = (idx / ORBITAL_STAGES.length) * Math.PI * 2 - Math.PI / 2;
            const xPct = 50 + Math.cos(angle) * 36;
            const yPct = 50 + Math.sin(angle) * 36;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                style={{ left: `${xPct}%`, top: `${yPct}%` }}
                className={cn("ui21-orbital-node", idx === activeIdx && "active")}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="mono">{stage.step}</span>
              </button>
            );
          })}
        </div>

        {/* Stage Detail Inspector */}
        <div className="ui21-orbital-detail" aria-live="polite">
          <div className="ui21-orbital-detail-top">
            <span className="ui21-orbital-principle mono">{current.principle}</span>
            <div className="ui21-orbital-metric">
              <span>{current.metricLabel}:</span>
              <strong className="mono">{current.metricValue}</strong>
            </div>
          </div>
          <h4>
            {current.step}. {lang === "id" ? current.titleId : current.titleEn}
          </h4>
          <p>{lang === "id" ? current.descId : current.descEn}</p>

          <div className="ui21-orbital-step-bar">
            {ORBITAL_STAGES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={cn("ui21-orbital-step-chip", idx === activeIdx && "active")}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="mono">{s.step}</span>
                <span>{(lang === "id" ? s.titleId : s.titleEn).split("(")[0].trim()}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
