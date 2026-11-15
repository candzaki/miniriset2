/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";

export function KuisSection() {
  const { t } = useI18n();
  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.quiz")}
        </span>
        <h2 className="section-title">
          {t("quiz.title")}
        </h2>
        <p className="section-lead">
          {t("quiz.lead")}
        </p>
      </div>
      <div id="quiz-container" className="quiz-container">
      </div>
    </>
  );
}
