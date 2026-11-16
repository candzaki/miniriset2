/* Kerangka dari index.html vanilla (scripts/html-to-jsx.mjs). Dua wadah
   kosong diisi di sini, memetakan renderHeroSwatches() (js/main.js:715-738)
   dan renderKeywords() (js/main.js:18). */
import { CONTENT } from "@/lib/content";
import { TEMPS, compute } from "@/lib/model";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/Icon";
import { useLabRun, useUi } from "@/lib/store";
import { HeroSpectrumChart } from "@/sections/dynamic/charts";

/* Warna swatch = hasil model pada air 1:15, angka yang sama dengan preset di
   tab Lab — satu sumber, tidak ada palet yang ditulis dengan tangan. */
const SWATCHES = TEMPS.map((T) => ({ T, color: compute(T, "water", "1:15").color }));

export function BerandaSection() {
  const { t, tl, tList, fill } = useI18n();
  const goTo = useUi((s) => s.goTo);
  const setTemp = useLabRun((s) => s.setTemp);
  return (
    <>
      <div className="hero">
        <div className="hero-content">
          <span className="hero-kicker">
            {t("home.kicker")}
          </span>
          <h2 className="hero-title">
            {t("home.heroTitle")}
          </h2>
          <p className="hero-lead">
            {t("home.heroLead")}
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" type="button" onClick={() => goTo("lab")}>
              <span>
                {t("home.ctaStart")}
              </span>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>
            </button>
            <button className="btn btn-outline btn-lg" type="button" onClick={() => goTo("teori")}>
              <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              <span>
                {t("home.ctaTheory")}
              </span>
            </button>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>5</strong>
              <span>{t("home.statTemp")}</span>
            </div>
            <div className="hero-stat">
              <strong>30<small>mnt</small></strong>
              <span>{t("home.statTime")}</span>
            </div>
            <div className="hero-stat">
              <strong>150<small>rpm</small></strong>
              <span>{t("home.statRpm")}</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-spec">
            <div className="hero-spec-head">
              <span className="hero-spec-badge">{t("home.specTitle")}</span>
              <span className="hero-spec-sub">{t("home.specNote")}</span>
            </div>
            <HeroSpectrumChart id="hero-spectrum" className="hero-spec-canvas" width="360" height="150" aria-hidden="true" />
            <div id="hero-swatches" className="hero-swatches" role="group" aria-label={t("lab.presets")}>
              {SWATCHES.map(({ T, color }) => (
                <button
                  key={T}
                  type="button"
                  className="hero-swatch"
                  data-temp={T}
                  style={{ background: color }}
                  title={fill(t("home.presetTip"), { T })}
                  aria-label={fill(t("home.presetTip"), { T })}
                  onClick={() => {
                    /* Urutan sama seperti vanilla: pindah ke tab Lab dulu,
                       baru slider diisi — perpindahan section punya animasi
                       sendiri dan suhu harus sudah terpasang saat tiba. */
                    goTo("lab");
                    setTemp(T);
                  }}
                />
              ))}
            </div>
            <p className="hero-spec-hint">
              {t("home.specHint")}
            </p>
          </div>
          <dl className="hero-facts">
            <dt>
              Sappan
            </dt>
            <dd>
              Caesalpinia sappan L.
            </dd>
            <dt>
              Brazilin
            </dt>
            <dd>
              C₁₆H₁₄O₅
            </dd>
            <dt>
              Brazilein
            </dt>
            <dd>
              C₁₆H₁₂O₅
            </dd>
            <dt>
              λmax
            </dt>
            <dd>
              ≈ 540 nm
            </dd>
            <dt>
              K/S
            </dt>
            <dd>
              L*a*b* · ΔE · UV-Vis
            </dd>
          </dl>
        </div>
      </div>
      <div className="why-grid">
        <article className="why-card" data-num="01">
          <span className="why-ico" aria-hidden="true">
            <Icon name="leaf" className="ico-static" />
          </span>
          <h3>
            {t("home.why1Title")}
          </h3>
          <p>
            {t("home.why1Body")}
          </p>
        </article>
        <article className="why-card" data-num="02">
          <span className="why-ico" aria-hidden="true">
            <Icon name="chart" className="ico-static" />
          </span>
          <h3>
            {t("home.why2Title")}
          </h3>
          <p>
            {t("home.why2Body")}
          </p>
        </article>
        <article className="why-card" data-num="03">
          <span className="why-ico" aria-hidden="true">
            <Icon name="leaf" className="ico-static" />
          </span>
          <h3>
            {t("home.why3Title")}
          </h3>
          <p>
            {t("home.why3Body")}
          </p>
        </article>
      </div>
      <div className="flow-strip">
        <div className="flow-step">
          <span className="flow-num">
            1
          </span>
          <div>
            <h4>
              {t("home.flow1Title")}
            </h4>
            <p>
              {t("home.flow1Body")}
            </p>
          </div>
        </div>
        <div className="flow-step">
          <span className="flow-num">
            2
          </span>
          <div>
            <h4>
              {t("home.flow2Title")}
            </h4>
            <p>
              {t("home.flow2Body")}
            </p>
          </div>
        </div>
        <div className="flow-step">
          <span className="flow-num">
            3
          </span>
          <div>
            <h4>
              {t("home.flow3Title")}
            </h4>
            <p>
              {t("home.flow3Body")}
            </p>
          </div>
        </div>
        <div className="flow-step">
          <span className="flow-num">
            4
          </span>
          <div>
            <h4>
              {t("home.flow4Title")}
            </h4>
            <p>
              {t("home.flow4Body")}
            </p>
          </div>
        </div>
      </div>
      <div className="card-grid">
        <div className="info-card">
          <span className="card-glyph" aria-hidden="true">
            <Icon name="target" className="ico-static" />
          </span>
          <h3>
            {t("home.goalTitle")}
          </h3>
          <ul>
            {tList("home.goals").map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="info-card">
          <span className="card-glyph" aria-hidden="true">
            <Icon name="flask" className="ico-static" />
          </span>
          <h3>
            {t("home.varTitle")}
          </h3>
          <ul>
            {tList("home.variables").map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="info-card">
          <span className="card-glyph" aria-hidden="true">
            <Icon name="compass" className="ico-static" />
          </span>
          <h3>
            {t("home.keyTitle")}
          </h3>
          <p id="home-keywords" className="keywords">
            {tl(CONTENT.keywords)}
          </p>
        </div>
      </div>
      <div className="note-box">
        <span className="note-icon" aria-hidden="true">
          <Icon name="info" className="ico-static" />
        </span>
        <p>
          <strong>{t("home.noteTitle")}</strong>
          {/* Spasi ini ada di index.html sebagai teks di antara </strong> dan
              <span> (perataan indentasi HTML), dan JSX membuang teks antar-elemen
              yang hanya berisi baris baru — tanpa ini halaman membaca
              "Catatan:Data pada simulasi…". Bugnya pertama kali muncul sebagai
              lebar baris berbeda di compare-geometry (yang digambar, bukan
              tulisannya); pass teks tergambar di compare-dom sekarang menangkap
              kelas ini di semua section sekaligus. */}{" "}
          <span>{t("home.note")}</span>
        </p>
      </div>
    </>
  );
}
