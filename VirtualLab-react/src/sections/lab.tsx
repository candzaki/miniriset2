/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";
import { LabSpectrumChart } from "@/sections/dynamic/charts";

export function LabSection() {
  const { t } = useI18n();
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
            <input id="temp-range" type="range" min="40" max="80" step="1" value="60" />
            <div className="range-value"><span id="temp-value">60</span><span className="unit"> °C</span></div>
            <div className="range-ticks" aria-hidden="true"><span>40</span><span>50</span><span>60</span><span>70</span><span>80</span></div>
            <div id="temp-presets" className="temp-presets" role="group" aria-label={t("lab.presets")}>
            </div>
          </div>
          <div className="control-group">
            <span className="control-label">
              {t("lab.solventLabel")}
            </span>
            <div className="option-grid two">
              <label className="option-pill">
                <input type="radio" name="solvent" value="water" checked />
                <span className="opt-title">
                  {t("lab.solventWater")}
                </span>
                <span className="opt-sub">
                  H₂O
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="solvent" value="etanol50" />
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
                <input type="radio" name="ratio" value="1:10" />
                <span className="opt-title">
                  1 : 10
                </span>
                <span className="opt-sub">
                  {t("lab.ratioDense")}
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="ratio" value="1:15" checked />
                <span className="opt-title">
                  1 : 15
                </span>
                <span className="opt-sub">
                  {t("lab.ratioStd")}
                </span>
              </label>
              <label className="option-pill">
                <input type="radio" name="ratio" value="1:20" />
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
            <button id="btn-run" className="btn btn-primary btn-block" type="button">
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5.5v13l11-6.5z"></path></svg>
              <span>
                {t("lab.run")}
              </span>
            </button>
            <button id="btn-save" className="btn btn-secondary btn-block" type="button" disabled>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><path d="M17 21v-8H7v8"></path><path d="M7 3v5h8"></path></svg>
              <span>
                {t("lab.save")}
              </span>
            </button>
            <button id="btn-reset" className="btn btn-ghost btn-block" type="button">
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 4v5h5"></path></svg>
              <span>
                {t("lab.reset")}
              </span>
            </button>
          </div>
        </aside>
        {/* Panel hasil */}
        <div className="lab-stage panel">
          <div id="lab-status" className="lab-status" role="status" aria-live="polite">
            {t("lab.statusIdle")}
          </div>
          <div className="beaker-area">
            <div id="beaker" className="beaker">
              <div id="beaker-liquid" className="beaker-liquid">
              </div>
              <div className="beaker-ticks" aria-hidden="true">
              </div>
              <div id="beaker-label" className="beaker-label">
                —
              </div>
            </div>
            <div className="beaker-caption">
              {t("lab.beakerCaption")}
            </div>
          </div>
          <div id="lab-results" className="lab-results hidden">
            <div className="metric" title={t("metric.A.tip")}><span className="metric-label">{t("metric.A")}</span><span id="res-A" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.lamda.tip")}><span className="metric-label">{t("metric.lamda")}</span><span id="res-lamda" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.L.tip")}><span className="metric-label">{t("metric.L")}</span><span id="res-L" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.a.tip")}><span className="metric-label">{t("metric.a")}</span><span id="res-a" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.b.tip")}><span className="metric-label">{t("metric.b")}</span><span id="res-b" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.KS.tip")}><span className="metric-label">{t("metric.KS")}</span><span id="res-KS" className="metric-value">—</span></div>
            <div className="metric" title={t("metric.yield.tip")}><span className="metric-label">{t("metric.yield")}</span><span id="res-yield" className="metric-value">—</span></div>
            <div id="delta-row" className="delta-row hidden" aria-live="polite">
              <span className="delta-title">{t("lab.deltaTitle")}</span>
            </div>
          </div>
          <div id="spectrum-panel" className="spectrum-panel hidden">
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
