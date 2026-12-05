import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useUi } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { SectionName } from "@/lib/nav-icons";

interface StepItem {
  id: string;
  code: string;
  titleId: string;
  titleEn: string;
  detailId: string;
  detailEn: string;
  targetSection: SectionName;
}

const STEPS: StepItem[] = [
  {
    id: "step-apd",
    code: "STEP 01 · K3LH",
    titleId: "Verifikasi APD, MSDS & Kesiapan Alat Gelas",
    titleEn: "Verify PPE, MSDS & Glassware Readiness",
    detailId: "Kenakan jas lab, kacamata pelindung, sarung tangan nitril, serta nyalakan lemari asam untuk ekstraksi bio-etanol.",
    detailEn: "Wear lab coat, safety goggles, nitrile gloves, and activate the fume hood for bio-ethanol extraction.",
    targetSection: "beranda",
  },
  {
    id: "step-prep",
    code: "STEP 02 · PREPARASI",
    titleId: "Penimbangan Simplisia 40 Mesh & Pemilihan Pelarut",
    titleEn: "Weigh 40-Mesh Shavings & Select Green Solvent",
    detailId: "Siapkan serutan kayu secang 40 mesh dengan rasio bahan:pelarut 1:10, 1:15, atau 1:20 dalam akuades atau bio-etanol 50%.",
    detailEn: "Prepare 40-mesh sappanwood shavings at 1:10, 1:15, or 1:20 ratio in distilled water or 50% bio-ethanol.",
    targetSection: "lab",
  },
  {
    id: "step-extract",
    code: "STEP 03 · EKSTRAKSI",
    titleId: "Ekstraksi Termostatik 40–80 °C & Pembacaan UV-Vis",
    titleEn: "40–80 °C Thermostatic Extraction & UV-Vis Assay",
    detailId: "Jalankan ekstraksi selama 30 menit (150 rpm), amati perubahan warna, dan catat nilai A (540 nm), CIE L*a*b*, serta K/S.",
    detailEn: "Run extraction for 30 min (150 rpm), observe color shift, and record A (540 nm), CIE L*a*b*, and K/S.",
    targetSection: "lab",
  },
  {
    id: "step-waste",
    code: "STEP 04 · LIMBAH & LKPD",
    titleId: "Netralisasi Limbah, Analisis Grafik & Cetak LKPD",
    titleEn: "Waste Neutralization, Graph Analysis & Print Worksheet",
    detailId: "Pilah ampas organik dan netralkan larutan uji pH, lalu bandingkan kurva suhu optimum di tab Data dan cetak LKPD.",
    detailEn: "Sort organic biomass and neutralize pH test solutions, then compare optimum temperature curves and print the LKPD.",
    targetSection: "data",
  },
];

export function ProcedureStepper() {
  const { lang } = useI18n();
  const goTo = useUi((s) => s.goTo);
  const [completed, setCompleted] = useState<Record<string, boolean>>({
    "step-apd": true,
  });

  const toggleStep = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const doneCount = STEPS.filter((s) => completed[s.id]).length;

  return (
    <div className="ui21-stepper-wrap">
      <div className="ui21-cardstack-head">
        <div>
          <span className="ledger-index">PROSEDUR OPERASIONAL STANDAR (SOP)</span>
          <h3>
            {lang === "id"
              ? "Daftar Periksa Prosedur Praktikum & K3LH"
              : "Practicum & Safety Procedure Checklist"}
          </h3>
        </div>
        <span className="section-meta-badge mono">
          {doneCount} / {STEPS.length} {lang === "id" ? "SELESAI" : "COMPLETED"}
        </span>
      </div>

      <div className="ui21-stepper-list">
        {STEPS.map((s) => {
          const isDone = Boolean(completed[s.id]);
          return (
            <div
              key={s.id}
              className={cn("ui21-stepper-item", isDone && "done")}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                className="ui21-stepper-check mono"
                onClick={() => toggleStep(s.id)}
                aria-label={lang === "id" ? s.titleId : s.titleEn}
              >
                {isDone ? "✓" : "○"}
              </button>
              <div className="ui21-stepper-body">
                <span className="mono ui21-stepper-code">{s.code}</span>
                <h4>{lang === "id" ? s.titleId : s.titleEn}</h4>
                <p>{lang === "id" ? s.detailId : s.detailEn}</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => goTo(s.targetSection)}
              >
                {lang === "id" ? "Buka" : "Open"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
