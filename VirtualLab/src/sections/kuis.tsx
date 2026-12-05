import { useState } from "react";
import { Icon } from "@/components/Icon";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/scroll";

export function KuisSection() {
  const { t, tl, fill, lang } = useI18n();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = CONTENT.quiz.length;
  const answered = Object.keys(answers).length;
  const correct = CONTENT.quiz.reduce(
    (n, q, qi) => (answers[qi] === q.answer ? n + 1 : n),
    0,
  );
  const ratio = total ? correct / total : 0;
  const msgKey =
    ratio === 1
      ? "quiz.perfect"
      : ratio >= 0.8
        ? "quiz.good"
        : ratio >= 0.6
          ? "quiz.ok"
          : "quiz.low";

  const select = (qi: number, oi: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qi]: oi }));
  };

  const onSubmit = () => {
    if (submitted) {
      if (answered < total) window.confirm(t("quiz.notAll"));
      setAnswers({});
      setSubmitted(false);
      return;
    }
    if (answered < total && !window.confirm(t("quiz.notAll"))) return;
    setSubmitted(true);
  };

  const jumpToQuestion = (qi: number) => {
    const el = document.getElementById(`quiz-q-${qi}`);
    el?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.quiz")}</span>
          <span className="section-meta-badge">
            {answered} / {total} {lang === "id" ? "BUTIR SOAL" : "ITEMS"}
          </span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("quiz.title")} />
        </h2>
        <p className="section-lead">{t("quiz.lead")}</p>
      </div>

      <div id="quiz-container" className="quiz-container">
        <div className="quiz-progress-wrap panel">
          <div className="quiz-progress-head">
            <span>{t("quiz.progressLabel")}</span>
            <span id="quiz-progress-text">
              {fill(t("quiz.progress"), { n: answered, total })}
            </span>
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

          {/* 21st.dev Diagnostic Question Matrix */}
          <div
            className="quiz-nav-matrix"
            role="navigation"
            aria-label={lang === "id" ? "Navigasi nomor soal" : "Question number navigation"}
          >
            {CONTENT.quiz.map((q, qi) => {
              const isAns = answers[qi] !== undefined;
              const isRight = submitted && answers[qi] === q.answer;
              const isWrong = submitted && answers[qi] !== q.answer;
              return (
                <button
                  key={qi}
                  type="button"
                  className={cn(
                    "quiz-matrix-pill",
                    isAns && "answered",
                    isRight && "correct",
                    isWrong && "wrong",
                  )}
                  onClick={() => jumpToQuestion(qi)}
                >
                  <span>{String(qi + 1).padStart(2, "0")}</span>
                  {submitted && (
                    <small aria-hidden="true">{isRight ? "✓" : "✕"}</small>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {CONTENT.quiz.map((q, qi) => {
          const isAns = answers[qi] !== undefined;
          const isRight = submitted && answers[qi] === q.answer;
          return (
            <div
              key={qi}
              id={`quiz-q-${qi}`}
              className={cn("quiz-question", isAns && "answered")}
              data-q={qi}
              role="radiogroup"
              aria-labelledby={`quiz-q-title-${qi}`}
            >
              <div className="quiz-q-meta">
                <span className="q-num">#{String(qi + 1).padStart(2, "0")}</span>
                <span className="q-status-tag">
                  {submitted
                    ? isRight
                      ? lang === "id" ? "✓ TEPAT" : "✓ CORRECT"
                      : lang === "id" ? "✕ PERLU TINJAUAN" : "✕ NEEDS REVIEW"
                    : isAns
                      ? lang === "id" ? "TERJAWAB" : "ANSWERED"
                      : lang === "id" ? "BELUM DIJAWAB" : "UNANSWERED"}
                </span>
              </div>

              <div className="q-text" id={`quiz-q-title-${qi}`}>
                <span className="q-body">{tl(q.q)}</span>
              </div>

              <div className="quiz-options-grid">
                {q.options.map((opt, oi) => {
                  const isSel = answers[qi] === oi;
                  const isOptCorrect = submitted && oi === q.answer;
                  const isOptWrong = submitted && isSel && oi !== q.answer;
                  return (
                    <div
                      key={oi}
                      role="radio"
                      aria-checked={isSel}
                      tabIndex={0}
                      className={cn(
                        "quiz-option",
                        isSel && "selected",
                        isOptCorrect && "correct",
                        isOptWrong && "wrong",
                      )}
                      data-q={qi}
                      data-o={oi}
                      onClick={() => select(qi, oi)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          select(qi, oi);
                        }
                      }}
                    >
                      <span className="opt-letter">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="opt-text">{tl(opt)}</span>
                      {submitted && isOptCorrect && (
                        <span className="opt-verdict-badge">✓</span>
                      )}
                      {submitted && isOptWrong && (
                        <span className="opt-verdict-badge">✕</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className={cn("quiz-explanation", submitted && "show")}
                id={"expl-" + qi}
              >
                {submitted && <Icon name="bulb" className="explain-ico" />}
                {submitted && <span>{tl(q.explain)}</span>}
              </div>
            </div>
          );
        })}

        <div className="quiz-actions panel">
          <div className="quiz-actions-inner">
            <button
              className="btn btn-primary btn-lg"
              id="quiz-submit"
              type="button"
              onClick={onSubmit}
            >
              {submitted ? t("quiz.retry") : t("quiz.submit")}
            </button>
            <div className="quiz-score" id="quiz-score" aria-live="polite">
              {submitted && (
                <>
                  <strong>{fill(t("quiz.score"), { n: correct, total })}</strong>
                  <div>{t(msgKey)}</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
