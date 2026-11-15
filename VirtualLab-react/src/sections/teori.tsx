/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";

export function TeoriSection() {
  const { t } = useI18n();
  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.theory")}
        </span>
        <h2 className="section-title">
          {t("theory.title")}
        </h2>
        <p className="section-lead">
          {t("theory.lead")}
        </p>
      </div>
      <div className="theory-layout">
        <aside id="theory-toc" className="theory-toc" aria-label={t("theory.tocAria")}>
        </aside>
        <div className="theory-main">
          <div id="theory-container" className="theory-list">
          </div>
          <section id="theory-glossary" className="theory-extra panel">
          </section>
          <section id="theory-refs" className="theory-extra panel">
          </section>
        </div>
      </div>
    </>
  );
}
