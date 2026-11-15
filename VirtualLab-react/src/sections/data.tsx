/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/Icon";
import { DataLineChart, DataSpectraChart } from "@/sections/dynamic/charts";

export function DataSection() {
  const { t } = useI18n();
  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.data")}
        </span>
        <h2 className="section-title">
          {t("data.title")}
        </h2>
        <p className="section-lead">
          {t("data.lead")}
        </p>
      </div>
      <div id="data-stats" className="stat-grid hidden" aria-label={t("data.statsTitle")}>
      </div>
      <div id="data-opt" className="opt-card hidden" aria-live="polite">
      </div>
      <div className="data-toolbar">
        <button id="btn-load-demo" className="btn btn-secondary" type="button">
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path></svg>
          <span>
            {t("data.loadDemo")}
          </span>
        </button>
        <button id="btn-export-csv" className="btn btn-secondary" type="button" disabled>
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 19h16"></path></svg>
          <span>
            {t("data.export")}
          </span>
        </button>
        <button id="btn-clear-data" className="btn btn-ghost" type="button">
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="m6 6 1 14h10l1-14"></path></svg>
          <span>
            {t("data.clear")}
          </span>
        </button>
      </div>
      <div className="table-wrap">
        <table id="data-table" className="data-table">
          <thead>
            <tr>
              <th>
                {t("tbl.temp")}
              </th>
              <th>
                {t("tbl.solvent")}
              </th>
              <th>
                {t("tbl.ratio")}
              </th>
              <th>
                {t("tbl.A")}
              </th>
              <th>
                {t("tbl.lamda")}
              </th>
              <th>
                {t("tbl.L")}
              </th>
              <th>
                {t("tbl.a")}
              </th>
              <th>
                {t("tbl.b")}
              </th>
              <th>
                {t("tbl.KS")}
              </th>
              <th>
                {t("tbl.yield")}
              </th>
              <th>
                {t("tbl.color")}
              </th>
              <th>
              </th>
            </tr>
          </thead>
          <tbody id="data-tbody">
          </tbody>
        </table>
        <div id="data-empty" className="empty-state">
          <span className="empty-glyph" aria-hidden="true">
            <Icon name="flask" className="ico-static" />
          </span>
          <strong>
            {t("data.emptyTitle")}
          </strong>
          <p>
            {t("data.empty")}
          </p>
          <button id="btn-empty-demo" className="btn btn-outline" type="button">
            <span>{t("data.emptyAction")}</span>
          </button>
        </div>
      </div>
      <div className="chart-grid">
        <div className="chart-card">
          <h4>
            {t("chart.aStar")}
          </h4>
          <DataLineChart id="chart-a" className="chart-canvas" width="560" height="280" metric="a" />
        </div>
        <div className="chart-card">
          <h4>
            {t("chart.yield")}
          </h4>
          <DataLineChart id="chart-yield" className="chart-canvas" width="560" height="280" metric="yield" />
        </div>
        <div className="chart-card wide">
          <h4>
            {t("chart.ks")}
          </h4>
          <DataLineChart id="chart-ks" className="chart-canvas wide" width="560" height="280" metric="KS" />
        </div>
        <div className="chart-card wide">
          <h4>
            {t("chart.spectrum")}
          </h4>
          <DataSpectraChart id="chart-spectra" className="chart-canvas wide" width="560" height="300" />
        </div>
      </div>
    </>
  );
}
