import { useI18n } from "@/lib/i18n";
import { useUi, type PrelabTab } from "@/lib/store";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { RadialOrbitalTimeline } from "@/components/ui21/RadialOrbitalTimeline";
import { ProcedureStepper } from "@/components/ui21/ProcedureStepper";
import { CardStack } from "@/components/ui21/CardStack";
import { CircularGallery } from "@/components/ui21/CircularGallery";
import { LabControlsAndCharts } from "@/components/ui21/LabControlsAndCharts";

const TABS: { id: PrelabTab; num: string; idLabel: string; enLabel: string; idSub: string; enSub: string }[] = [
  {
    id: "prosedur",
    num: "01",
    idLabel: "Alur & Prosedur",
    enLabel: "Flow & Procedure",
    idSub: "Tahapan ekstraksi & panduan langkah",
    enSub: "Extraction stages & step-by-step guide",
  },
  {
    id: "k3lh",
    num: "02",
    idLabel: "K3LH, MSDS & Alat Gelas",
    enLabel: "Safety, MSDS & Glassware",
    idSub: "Lembar keselamatan & spesifikasi instrumen",
    enSub: "Safety sheets & glassware specifications",
  },
  {
    id: "limbah",
    num: "03",
    idLabel: "Interlock & Pemilah Limbah",
    enLabel: "Interlocks & Waste Sorter",
    idSub: "Simulasi keamanan alat & pengelolaan limbah hijau",
    enSub: "Safety interlocks & green waste management",
  },
];

export function PreLabSection() {
  const { lang } = useI18n();
  const prelabTab = useUi((s) => s.prelabTab);
  const setPrelabTab = useUi((s) => s.setPrelabTab);
  const goTo = useUi((s) => s.goTo);

  return (
    <div className="prelab-page">
      <div className="section-head">
        <div className="section-head-top">
          <span className="section-eyebrow">
            {lang === "id" ? "Modul 01 · K3LH & Persiapan" : "Module 01 · Safety & Pre-Lab"}
          </span>
          <span className="section-meta-badge">PRE-LAB WORKBENCH</span>
        </div>
        <h2 className="section-title">
          <SlideUpText
            text={
              lang === "id"
                ? "Persiapan Praktikum, K3LH & Alat Laboratorium"
                : "Pre-Lab Preparation, Safety & Laboratory Apparatus"
            }
            mode="words"
          />
        </h2>
        <p className="section-lead">
          {lang === "id"
            ? "Pelajari prosedur ekstraksi kayu secang, piktogram keselamatan bahan (GHS/MSDS), spesifikasi alat gelas, serta tata kelola limbah hijau sebelum menjalankan praktikum."
            : "Review the sappanwood extraction procedure, GHS/MSDS hazard sheets, glassware specifications, and green waste handling before running the lab simulation."}
        </p>
      </div>

      {/* Clean Sub-Navigation so tools never pile up vertically */}
      <div className="subtab-bar" role="tablist" aria-label={lang === "id" ? "Sub-modul Pre-Lab" : "Pre-Lab Sub-modules"}>
        {TABS.map((tab) => {
          const active = prelabTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={"subtab-btn" + (active ? " active" : "")}
              onClick={() => setPrelabTab(tab.id)}
            >
              <span className="subtab-num">{tab.num}</span>
              <span className="subtab-text">
                <strong>{lang === "id" ? tab.idLabel : tab.enLabel}</strong>
                <small>{lang === "id" ? tab.idSub : tab.enSub}</small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="subtab-panel" role="tabpanel">
        {prelabTab === "prosedur" && (
          <div className="ui21-dual-showcase">
            <RadialOrbitalTimeline />
            <ProcedureStepper />
          </div>
        )}

        {prelabTab === "k3lh" && (
          <div className="ui21-dual-showcase">
            <CardStack />
            <CircularGallery />
          </div>
        )}

        {prelabTab === "limbah" && (
          <LabControlsAndCharts />
        )}
      </div>

      <div className="page-footer-cta">
        <div>
          <span className="label">{lang === "id" ? "LANGKAH SELANJUTNYA" : "NEXT STEP"}</span>
          <h4>
            {lang === "id"
              ? "Sudah siap menjalankan ekstraksi?"
              : "Ready to run the extraction?"}
          </h4>
        </div>
        <div className="page-footer-cta-actions">
          <button type="button" className="btn btn-outline" onClick={() => goTo("teori")}>
            {lang === "id" ? "Baca Dasar Teori" : "Read Theory"}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => goTo("lab")}>
            {lang === "id" ? "Buka Virtual Lab →" : "Open Virtual Lab →"}
          </button>
        </div>
      </div>
    </div>
  );
}
