import { useMemo, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { DataLineChart, DataSpectraChart } from "@/sections/dynamic/charts";
import { ChartArea } from "@/components/ui/chart-area";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { cn } from "@/lib/utils";
import { downloadCSV } from "@/lib/csv";
import { useI18n } from "@/lib/i18n";
import { demoData } from "@/lib/model";
import { rowKey, showToast, useLabData, useUi } from "@/lib/store";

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
  const goTo = useUi((s) => s.goTo);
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

  const tableLabelVars = {
    "--label-2": `"${t("tbl.solvent")}"`,
    "--label-3": `"${t("tbl.ratio")}"`,
    "--label-4": `"${t("tbl.A")}"`,
    "--label-5": `"${t("tbl.lamda")}"`,
    "--label-6": `"${t("tbl.L")}"`,
    "--label-7": `"${t("tbl.a")}"`,
    "--label-8": `"${t("tbl.b")}"`,
    "--label-9": `"${t("tbl.KS")}"`,
    "--label-10": `"${t("tbl.yield")}"`,
    "--label-11": `"${t("tbl.color")}"`,
  } as CSSProperties;

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.data")}</span>
          <span className="section-meta-badge">
            {rows.length} {lang === "id" ? "REKOR TERSIMPAN" : "SAVED RECORDS"}
          </span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("data.title")} />
        </h2>
        <p className="section-lead">{t("data.lead")}</p>
      </div>

      {/* 21st.dev @uiable/components/chart-area Multi-Solvent Comparative Area Chart */}
      <ChartArea defaultMetric="A" />

      {/* Telemetry Summary Tiles (only shown when real user/sample data exists) */}
      <div
        id="data-stats"
        className={cn("stat-grid", !stats && "hidden")}
        aria-label={t("data.statsTitle")}
      >
        {stats && (
          <>
            <div className="stat-tile">
              <span className="stat-k">01 · {t("data.statCount")}</span>
              <strong className="stat-v">{String(stats.count)}</strong>
              <span className="stat-s">{t("data.subSaved")}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-k">02 · {t("data.statMeanA")}</span>
              <strong className="stat-v">{stats.meanA.toFixed(3)}</strong>
              <span className="stat-s">{t("data.subAll")}</span>
            </div>
            <div className="stat-tile highlight">
              <span className="stat-k">03 · {t("data.statBestA")}</span>
              <strong className="stat-v">{best?.A.toFixed(3)}</strong>
              <span className="stat-s">{best?.temp} °C · {best?.ratio}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-k">04 · {t("data.statMeanYield")}</span>
              <strong className="stat-v">{stats.meanYield.toFixed(1)}%</strong>
              <span className="stat-s">{t("data.subAll")}</span>
            </div>
          </>
        )}
      </div>

      {/* Optimum Temperature Recommendation Banner (No decorative left stripe) */}
      <div id="data-opt" className={cn("opt-card", !best && "hidden")} aria-live="polite">
        {best && (
          <>
            <span className="opt-icon" aria-hidden="true">
              <Icon name="target" />
            </span>
            <div className="opt-body-wrap">
              <div className="opt-head-row">
                <h3>{t("data.optTitle")}</h3>
                <span className="opt-temp-pill">{best.temp} °C OPTIMUM</span>
              </div>
              <p>{optBody}</p>
              <p className="opt-meta">
                {tl(best.solventShort) + " · " + best.ratio + " · " + t("data.optNote")}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Workbench Action Bar */}
      <div className="data-toolbar">
        <button
          id="btn-load-demo"
          className="btn btn-secondary"
          type="button"
          onClick={() => loadDemo(demoData())}
        >
          <svg
            className="btn-ico"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
          <span>{t("data.loadDemo")}</span>
        </button>
        <button
          id="btn-export-csv"
          className="btn btn-outline"
          type="button"
          disabled={empty}
          onClick={onExport}
        >
          <svg
            className="btn-ico"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M4 19h16" />
          </svg>
          <span>{t("data.export")}</span>
        </button>
        <button
          id="btn-clear-data"
          className="btn btn-ghost"
          type="button"
          disabled={empty}
          onClick={onClear}
        >
          <svg
            className="btn-ico"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m6 6 1 14h10l1-14" />
          </svg>
          <span>{t("data.clear")}</span>
        </button>
      </div>

      {/* Container-Query Responsive Observation Table */}
      <div
        className="table-wrap"
        tabIndex={0}
        role="region"
        aria-labelledby="data-table-caption"
      >
        <table
          id="data-table"
          className={cn("data-table", empty && "hidden")}
          style={tableLabelVars}
        >
          <caption id="data-table-caption" className="sr-only">
            {t("data.title")}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t("tbl.temp")}</th>
              <th scope="col">{t("tbl.solvent")}</th>
              <th scope="col">{t("tbl.ratio")}</th>
              <th scope="col">{t("tbl.A")}</th>
              <th scope="col">{t("tbl.lamda")}</th>
              <th scope="col">{t("tbl.L")}</th>
              <th scope="col">{t("tbl.a")}</th>
              <th scope="col">{t("tbl.b")}</th>
              <th scope="col">{t("tbl.KS")}</th>
              <th scope="col">{t("tbl.yield")}</th>
              <th scope="col">{t("tbl.color")}</th>
              <th scope="col">
                <span className="sr-only">{t("data.del")}</span>
              </th>
            </tr>
          </thead>
          <tbody id="data-tbody">
            {rows.map((r, i) => (
              <tr key={rowKey(r)} className={cn(flash === rowKey(r) && "row-in")}>
                <th scope="row">{r.temp} °C</th>
                <td>{tl(r.solventShort)}</td>
                <td>{r.ratio}</td>
                <td>{r.A.toFixed(3)}</td>
                <td>{r.lamdaMax}</td>
                <td>{r.L}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
                <td>{r.KS}</td>
                <td>{r.yield}%</td>
                <td>
                  <span
                    className="color-swatch"
                    style={{ background: r.color }}
                    title={r.color}
                    aria-label={r.color}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="del-btn"
                    title={t("data.del")}
                    aria-label={`${t("data.del")} ${r.temp} °C`}
                    onClick={() => onDelete(i)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div id="data-empty" className={cn("empty-state", !empty && "hidden")}>
          <span className="empty-glyph" aria-hidden="true">
            <Icon name="flask" className="ico-static" />
          </span>
          <strong>{t("data.emptyTitle")}</strong>
          <p>{t("data.empty")}</p>
          <div className="empty-state-actions">
            <button
              id="btn-empty-demo"
              className="btn btn-primary"
              type="button"
              onClick={() => loadDemo(demoData())}
            >
              <span>{t("data.emptyAction")}</span>
            </button>
            <button
              className="btn btn-outline"
              type="button"
              onClick={() => goTo("lab")}
            >
              <span>{lang === "id" ? "Buka Laboratorium Virtual" : "Open Virtual Lab"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Chart Analytical Workbench */}
      <div className="chart-grid">
        <div className="chart-card">
          <div className="chart-card-head">
            <span className="ledger-index">PLOT 01 · KROMATISITAS MERAH</span>
            <h4>{t("chart.aStar")}</h4>
          </div>
          <DataLineChart id="chart-a" className="chart-canvas" width="560" height="280" metric="a" />
        </div>
        <div className="chart-card">
          <div className="chart-card-head">
            <span className="ledger-index">PLOT 02 · GRAVIMETRI</span>
            <h4>{t("chart.yield")}</h4>
          </div>
          <DataLineChart id="chart-yield" className="chart-canvas" width="560" height="280" metric="yield" />
        </div>
        <div className="chart-card wide">
          <div className="chart-card-head">
            <span className="ledger-index">PLOT 03 · KUBELKA-MUNK</span>
            <h4>{t("chart.ks")}</h4>
          </div>
          <DataLineChart id="chart-ks" className="chart-canvas wide" width="560" height="280" metric="KS" />
        </div>
        <div className="chart-card wide">
          <div className="chart-card-head">
            <span className="ledger-index">PLOT 04 · PROFIL SPEKTROFOTOMETRI</span>
            <h4>{t("chart.spectrum")}</h4>
          </div>
          <DataSpectraChart id="chart-spectra" className="chart-canvas wide" width="560" height="300" />
        </div>
      </div>
    </>
  );
}
