import { useState } from "react";
import { LkpdSheet, triggerCleanPdfPrint } from "@/components/LkpdSheet";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { useI18n } from "@/lib/i18n";
import { showToast, useLabData, useUi } from "@/lib/store";

export function LkpdSection() {
  const { t, lang } = useI18n();
  const rows = useLabData((s) => s.rows);
  const goTo = useUi((s) => s.goTo);
  const [progress, setProgress] = useState(0);
  const [compactMode, setCompactMode] = useState(true);

  const onFill = () =>
    showToast(
      rows.length ? t("lkpd.filled") : t("lkpd.fillEmpty"),
      rows.length ? "success" : "warn",
    );

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">
            {lang === "id" ? "E-LKM / E-LKPD INTERAKTIF × VIRTUAL LAB 3D" : "INTERACTIVE E-WORKSHEET × 3D VIRTUAL LAB"}
          </span>
          <span className="section-meta-badge">
            {lang === "id" ? `PROGRES ${progress}%` : `PROGRESS ${progress}%`} ·{" "}
            {rows.length > 0
              ? `${rows.length} ${lang === "id" ? "DATA TERSINKRON" : "ROWS SYNCED"}`
              : lang === "id" ? "ALL-IN-ONE A4" : "ALL-IN-ONE A4"}
          </span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("lkpd.title")} />
        </h2>
        <p className="section-lead">{t("lkpd.lead")}</p>
      </div>

      <div className="lkpd-wrap">
        <div className="lkpd-actions lkpd-actions-top print:hidden">
          <div className="lkpd-sync-status">
            <div className="elkm-prog-row">
              <span className="ledger-index">
                {lang === "id" ? `PROGRES E-LKM · ${progress}%` : `E-LKM PROGRESS · ${progress}%`}
              </span>
              <div className="elkm-prog-track" aria-hidden="true">
                <div className="elkm-prog-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="elkm-mode-switch" role="group" aria-label="Worksheet layout mode">
                <button
                  type="button"
                  className={"elkm-mode-btn" + (compactMode ? " active" : "")}
                  onClick={() => setCompactMode(true)}
                >
                  {lang === "id" ? "Ringkas (All-in-One)" : "Compact (All-in-One)"}
                </button>
                <button
                  type="button"
                  className={"elkm-mode-btn" + (!compactMode ? " active" : "")}
                  onClick={() => setCompactMode(false)}
                >
                  {lang === "id" ? "Lengkap" : "Full"}
                </button>
              </div>
            </div>
            <p>
              {rows.length > 0
                ? lang === "id"
                  ? `${rows.length} hasil ekstraksi tersinkron otomatis antara Lab 3D dan E-LKM. Mencakup K3LH, Teori, Mini-Lab, pH, Kuis Cepat & Kesimpulan.`
                  : `${rows.length} extraction runs auto-synced. Covers Safety, Theory, Mini-Lab, pH, Quick Check & Conclusion.`
                : lang === "id"
                  ? "Satu lembar kerja ringkas mencakup K3LH, Konsep, Mini-Lab, Grafik UV-Vis, Indikator pH, Cek Pemahaman & Cetak A4."
                  : "One compact worksheet covering Safety, Concepts, Mini-Lab, UV-Vis Chart, pH Indicator, Quick Check & A4 Print."}
            </p>
          </div>
          <div className="lkpd-action-buttons">
            <button
              className="btn btn-outline"
              type="button"
              onClick={() => goTo("lab")}
            >
              <span>{lang === "id" ? "Lab 3D" : "3D Lab"}</span>
            </button>
            <button
              id="btn-fill-lkpd"
              className="btn btn-secondary"
              type="button"
              onClick={onFill}
            >
              <span>{t("lkpd.fill")}</span>
            </button>
            <button
              id="btn-print-lkpd"
              className="btn btn-primary"
              type="button"
              onClick={() => triggerCleanPdfPrint()}
            >
              <span>{lang === "id" ? "Simpan PDF A4" : "Save A4 PDF"}</span>
            </button>
          </div>
        </div>

        <LkpdSheet compact={compactMode} onProgressChange={setProgress} />
      </div>
    </>
  );
}
