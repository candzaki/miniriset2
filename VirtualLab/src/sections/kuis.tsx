/* Kerangka dari index.html vanilla (scripts/html-to-jsx.mjs); #quiz-container
   diisi di sini, memetakan render()/select()/submit() js/quiz.js.
   Perilaku yang ditiru apa adanya, termasuk yang aneh — lihat catatan di
   onSubmit dan di kelas opsi. */
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function KuisSection() {
  const { t, tl, fill } = useI18n();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = CONTENT.quiz.length;
  const answered = Object.keys(answers).length;
  const correct = CONTENT.quiz.reduce((n, q, qi) => (answers[qi] === q.answer ? n + 1 : n), 0);
  const ratio = total ? correct / total : 0;
  const msgKey = ratio === 1 ? "quiz.perfect" : ratio >= 0.8 ? "quiz.good" : ratio >= 0.6 ? "quiz.ok" : "quiz.low";

  const select = (qi: number, oi: number) => {
    /* Menjawab setelah nilai keluar tidak diizinkan (vanilla: state.submitted). */
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qi]: oi }));
  };

  const onSubmit = () => {
    if (submitted) {
      /* QUIRK ORACLE: submit() tidak pernah dilepas dari tombolnya ketika
         labelnya berubah menjadi "Ulangi", jadi klik kedua menjalankan
         penilaian ulang LALU render(). Bila masih ada soal kosong, confirm()
         "belum lengkap" muncul lagi dan JAWABANNYA DIABAIKAN — dialog apa
         pun, kuis tereset. Disalin, tidak diperbaiki: ini perilaku yang
         dilihat guru hari ini (js/quiz.js:153). */
      if (answered < total) window.confirm(t("quiz.notAll"));
      setAnswers({});
      setSubmitted(false);
      return;
    }
    /* Kuis belum boleh dinilai kalau ada soal kosong — kecuali guru
       menyetujui dialognya (js/quiz.js:111-116). */
    if (answered < total && !window.confirm(t("quiz.notAll"))) return;
    setSubmitted(true);
  };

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
        <div className="quiz-progress-wrap">
          <div className="quiz-progress-head">
            <span>{t("quiz.progressLabel")}</span>
            <span id="quiz-progress-text">{fill(t("quiz.progress"), { n: answered, total })}</span>
          </div>
          <div
            className="quiz-progress"
            role="progressbar"
            aria-label={t("quiz.progressLabel")}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={answered}
          >
            <span
              id="quiz-progress-bar"
              className="quiz-progress-bar"
              style={{ width: `${total ? (answered / total) * 100 : 0}%` }}
            />
          </div>
        </div>

        {CONTENT.quiz.map((q, qi) => (
          <div key={qi} className={cn("quiz-question", answers[qi] !== undefined && "answered")} data-q={qi}>
            <div className="q-text">
              <span className="q-num">{qi + 1}</span>
              <span className="q-body">{tl(q.q)}</span>
            </div>
            {q.options.map((opt, oi) => (
              <label
                key={oi}
                className={cn(
                  "quiz-option",
                  /* .selected TIDAK pernah dilepas saat penilaian: vanilla
                     hanya menambah .correct/.wrong di atasnya. */
                  answers[qi] === oi && "selected",
                  submitted && oi === q.answer && "correct",
                  submitted && answers[qi] === oi && oi !== q.answer && "wrong",
                )}
                data-q={qi}
                data-o={oi}
                onClick={() => select(qi, oi)}
              >
                <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
                <span className="opt-text">{tl(opt)}</span>
              </label>
            ))}
            <div className={cn("quiz-explanation", submitted && "show")} id={"expl-" + qi}>
              {submitted && <Icon name="bulb" className="explain-ico" />}
              {submitted && <span>{tl(q.explain)}</span>}
            </div>
          </div>
        ))}

        <div className="quiz-actions">
          <button className="btn btn-primary" id="quiz-submit" type="button" onClick={onSubmit}>
            {submitted ? t("quiz.retry") : t("quiz.submit")}
          </button>
          <div className="quiz-score" id="quiz-score">
            {submitted && fill(t("quiz.score"), { n: correct, total })}
            {submitted && <div style={{ fontWeight: "600" }}>{t(msgKey)}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
