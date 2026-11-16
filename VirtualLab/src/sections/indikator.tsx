/* Kerangka dari index.html vanilla (scripts/html-to-jsx.mjs). Bagian yang di
   versi vanilla diisi js/indicator.js kini turunan state: strip pH 1-14,
   warna cairan, label, dan daftar larutan rumah tangga (js/main.js:625-669).

   Kontras tinta TIDAK digantikan kelas Tailwind: inkOn() dipertahankan sebagai
   fungsi dan hasilnya tetap ditulis ke --phc-ink, supaya pemilih warna chip
   mengikuti angka yang sama dengan oracle di setiap tema. */
import { useState } from "react";
import { describeKey, inkOn, phColor } from "@/lib/indicator-color";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

const PH_DEFAULT = 7;
const segVar = (c: string, ink: string) => ({ "--phc": c, "--phc-ink": ink }) as CSSProperties;

export function IndikatorSection() {
  const { t, tl, fill } = useI18n();
  const [ph, setPh] = useState<number>(PH_DEFAULT);

  /* Semua angka di bawah diturunkan dari satu nilai, sama seperti update()
     vanilla yang membaca slider lalu menulis enam tempat sekaligus. */
  const color = phColor(ph);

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
                <span className="control-badge accent">pH <b id="ph-value">{ph}</b></span>
              </div>
              <input
                id="ph-range"
                type="range"
                min="1"
                max="14"
                step="1"
                value={ph}
                style={{ "--thumb-color": color } as CSSProperties}
                onChange={(e) => setPh(Number(e.target.value))}
              />
            </div>
            <div id="ph-strip" className="ph-strip">
              <div className="ph-scale">
                {[...Array(14)].map((_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={cn("ph-seg", n === ph && "active")}
                    data-ph={n}
                    style={segVar(phColor(n), inkOn(phColor(n)))}
                    aria-label={"pH " + n}
                    aria-pressed={n === ph}
                    onClick={() => setPh(n)}
                  >
                    <span className="ph-num">{n}</span>
                  </button>
                ))}
              </div>
            </div>
            <div id="ph-description" className="ph-description" style={{ "--ph-now": color } as CSSProperties}>
              {t(describeKey(ph))}
            </div>
          </div>
        </div>
        <div className="lab-stage panel">
          <div className="beaker-area ph-indicator-beaker">
            <div id="ph-beaker" className="beaker">
              <div id="ph-liquid" className="beaker-liquid" style={{ background: color, height: "70%" }}>
              </div>
              <div className="beaker-ticks" aria-hidden="true">
              </div>
              <div id="ph-beaker-label" className="beaker-label">
                {"pH " + ph}
              </div>
            </div>
            <div className="beaker-caption">
              {t("ind.beakerCaption")}
            </div>
            <p id="ph-color-value" className="ph-color-value" style={{ "--ph-now": color } as CSSProperties}>
              {color}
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
            {CONTENT.household.map((item) => (
              <button
                key={item.ph}
                type="button"
                className="house-item"
                title={tl(item.name) + " · pH " + item.ph}
                onClick={() => setPh(Math.round(item.ph))}
              >
                {/* Chip memakai pH PERSIS (6,6 → warna terinterpolasi) dan
                    var--phc menempel padanya, BUKAN pada tombolnya; klik
                    membulatkan ke langkah slider — dua angka berbeda di
                    vanilla, dan keduanya harus tetap berbeda di sini. */}
                <span
                  className="house-chip"
                  aria-hidden="true"
                  style={{ "--phc": phColor(item.ph) } as CSSProperties}
                />
                <span className="house-info">
                  <span className="house-name">{tl(item.name)}</span>
                  <span className="house-note">{tl(item.note)}</span>
                </span>
                <span className="house-ph">{fill(t("ind.housePh"), { pH: item.ph })}</span>
              </button>
            ))}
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
