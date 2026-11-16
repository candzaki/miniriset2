/* Tab Data. Kerangka markup dari index.html vanilla (scripts/html-to-jsx.mjs),
   lalu dirangkai tangan di sini — file ini BEKU dari generator; penjaga
   paritasnya tests/compare-dom.cjs dan tests/compare-data.cjs.

   Yang di bawah memetakan state store ke tiga lubang yang di versi vanilla
   diisi JS: #data-stats, #data-opt, #data-tbody (js/main.js:420-580). */
import { useMemo } from "react";
import { Icon } from "@/components/Icon";
import { DataLineChart, DataSpectraChart } from "@/sections/dynamic/charts";
import { cn } from "@/lib/utils";
import { downloadCSV } from "@/lib/csv";
import { useI18n } from "@/lib/i18n";
import { demoData } from "@/lib/model";
import { rowKey, showToast, useLabData } from "@/lib/store";

/* Ringkasan empat ubin (js/main.js:518-547). Rata-rata memakai pembagi
   rows.length — bukan jumlah baris terisi — persis seperti vanilla. */
function useStats() {
  const rows = useLabData((s) => s.rows);
  return useMemo(() => {
    if (!rows.length) return null;
    const meanA = rows.reduce((sum, r) => sum + r.A, 0) / rows.length;
    const meanYield = rows.reduce((sum, r) => sum + r.yield, 0) / rows.length;
    const best = rows.reduce((a, b) => (b.A > a.A ? b : a), rows[0]);
    return { count: rows.length, meanA, meanYield, best };
  }, [rows]);
}

export function DataSection() {
  const { t, tl, lang } = useI18n();
  const rows = useLabData((s) => s.rows);
  const flash = useLabData((s) => s.flash);
  const remove = useLabData((s) => s.remove);
  const clear = useLabData((s) => s.clear);
  const loadDemo = useLabData((s) => s.loadDemo);
  const stats = useStats();
  const empty = rows.length === 0;

  const best = stats?.best ?? null;
  const optBody = best ? t("data.optBody", { T: best.temp, A: best.A.toFixed(3) }) : "";

  const onDelete = (i: number) => {
    remove(i);
    showToast(t("toast.deleted"), "warn");
  };
  const onClear = () => {
    if (empty) return;
    if (!window.confirm(t("data.confirmClear"))) return;
    clear();
    showToast(t("toast.cleared"), "warn");
  };
  const onExport = () => {
    if (empty) return;
    downloadCSV(rows, lang);
    showToast(t("toast.exported"));
  };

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
      <div id="data-stats" className={cn("stat-grid", !stats && "hidden")} aria-label={t("data.statsTitle")}>
        {stats && (
          <>
            <div className="stat-tile"><span className="stat-k">{t("data.statCount")}</span><strong className="stat-v">{String(stats.count)}</strong><span className="stat-s">{t("data.subSaved")}</span></div>
            <div className="stat-tile"><span className="stat-k">{t("data.statMeanA")}</span><strong className="stat-v">{stats.meanA.toFixed(3)}</strong><span className="stat-s">{t("data.subAll")}</span></div>
            <div className="stat-tile"><span className="stat-k">{t("data.statBestA")}</span><strong className="stat-v">{best?.A.toFixed(3)}</strong><span className="stat-s">{best?.temp} °C</span></div>
            <div className="stat-tile"><span className="stat-k">{t("data.statMeanYield")}</span><strong className="stat-v">{stats.meanYield.toFixed(1)}%</strong><span className="stat-s">{t("data.subAll")}</span></div>
          </>
        )}
      </div>
      <div id="data-opt" className={cn("opt-card", !best && "hidden")} aria-live="polite">
        {best && (
          <>
            <span className="opt-icon" aria-hidden="true"><Icon name="target" /></span>
            <div>
              <h3>{t("data.optTitle")}</h3>
              <p>{optBody}</p>
              <p className="opt-meta">{tl(best.solventShort) + " · " + best.ratio + " · " + t("data.optNote")}</p>
            </div>
          </>
        )}
      </div>
      <div className="data-toolbar">
        <button id="btn-load-demo" className="btn btn-secondary" type="button" onClick={() => loadDemo(demoData())}>
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path></svg>
          <span>
            {t("data.loadDemo")}
          </span>
        </button>
        <button id="btn-export-csv" className="btn btn-secondary" type="button" disabled={empty} onClick={onExport}>
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 19h16"></path></svg>
          <span>
            {t("data.export")}
          </span>
        </button>
        <button id="btn-clear-data" className="btn btn-ghost" type="button" disabled={empty} onClick={onClear}>
          <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="m6 6 1 14h10l1-14"></path></svg>
          <span>
            {t("data.clear")}
          </span>
        </button>
      </div>
      <div className="table-wrap">
        <table id="data-table" className={cn("data-table", empty && "hidden")}>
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
            {rows.map((r, i) => (
              <tr key={rowKey(r)} className={cn(flash === rowKey(r) && "row-in")}>
                {/* Hanya A yang diformat; L/a/b/K/S/rendemen dicetak apa adanya
                    seperti vanilla, dan compute() sudah membulatkannya — jadi
                    10 tampil sebagai "10", bukan "10,0". */}
                <td>{r.temp}</td>
                {/* solventShort diambil dari BARIS tersimpan, bukan dari
                    SOLVENTS[key]: catatan guru di localStorage mengandung
                    pasangan {id,en} yang bisa jadi tidak ada di daftar
                    pelarut versi sekarang. */}
                <td>{tl(r.solventShort)}</td>
                <td>{r.ratio}</td>
                <td>{r.A.toFixed(3)}</td>
                <td>{r.lamdaMax}</td>
                <td>{r.L}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
                <td>{r.KS}</td>
                <td>{r.yield}</td>
                <td><span className="color-swatch" style={{ background: r.color }} title={r.color}></span></td>
                <td>
                  <button className="del-btn" title={t("data.del")} onClick={() => onDelete(i)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div id="data-empty" className={cn("empty-state", !empty && "hidden")}>
          <span className="empty-glyph" aria-hidden="true">
            <Icon name="flask" className="ico-static" />
          </span>
          <strong>
            {t("data.emptyTitle")}
          </strong>
          <p>
            {t("data.empty")}
          </p>
          <button id="btn-empty-demo" className="btn btn-outline" type="button" onClick={() => loadDemo(demoData())}>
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
