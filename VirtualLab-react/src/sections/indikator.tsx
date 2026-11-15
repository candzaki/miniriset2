/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";

export function IndikatorSection() {
  const { t } = useI18n();
  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.ind")}
        </span>
        <h2 className="section-title">
          {t("ind.title")}
        </h2>
        <p className="section-lead">
          {t("ind.lead")}
        </p>
      </div>
      <div className="indicator-layout">
        <div>
          <div className="lab-controls panel">
            <h3>
              {t("ind.controlTitle")}
            </h3>
            <div className="control-group">
              <div className="control-head">
                <label htmlFor="ph-range">
                  {t("ind.phLabel")}
                </label>
                <span className="control-badge accent">pH <b id="ph-value">7</b></span>
              </div>
              <input id="ph-range" type="range" min="1" max="14" step="1" value="7" />
            </div>
            <div id="ph-strip" className="ph-strip">
            </div>
            <div id="ph-description" className="ph-description">
              {t("ind.neutral")}
            </div>
          </div>
        </div>
        <div className="lab-stage panel">
          <div className="beaker-area ph-indicator-beaker">
            <div id="ph-beaker" className="beaker">
              <div id="ph-liquid" className="beaker-liquid">
              </div>
              <div className="beaker-ticks" aria-hidden="true">
              </div>
              <div id="ph-beaker-label" className="beaker-label">
                pH 7
              </div>
            </div>
            <div className="beaker-caption">
              {t("ind.beakerCaption")}
            </div>
            <p id="ph-color-value" className="ph-color-value">
              #c0392b
            </p>
          </div>
          <div className="theory-card inset">
            <h4>
              {t("ind.mechanismTitle")}
            </h4>
            <p>
              {t("ind.mechanism")}
            </p>
          </div>
        </div>
      </div>
      <div className="ind-extra-grid">
        <div className="panel ind-house">
          <h3>
            {t("ind.houseTitle")}
          </h3>
          <p className="panel-hint">
            {t("ind.houseHint")}
          </p>
          <div id="ph-household" className="house-list">
          </div>
        </div>
        <div className="panel ind-steps">
          <h3>
            {t("ind.stepsTitle")}
          </h3>
          <ol className="step-list">
            <li className="step-item">
              <span className="step-num">
                1
              </span>
              <div>
                <h4>
                  {t("ind.step1Title")}
                </h4>
                <p>
                  {t("ind.step1Body")}
                </p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-num">
                2
              </span>
              <div>
                <h4>
                  {t("ind.step2Title")}
                </h4>
                <p>
                  {t("ind.step2Body")}
                </p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-num">
                3
              </span>
              <div>
                <h4>
                  {t("ind.step3Title")}
                </h4>
                <p>
                  {t("ind.step3Body")}
                </p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </>
  );
}
