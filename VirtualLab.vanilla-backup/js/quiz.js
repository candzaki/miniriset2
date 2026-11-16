/* =========================================================
   quiz.js — Kuis pilihan ganda + penilaian
   ========================================================= */
"use strict";

const Quiz = (function () {
  const container = () => document.getElementById("quiz-container");
  const state = { answers: {}, submitted: false };

  function render() {
    const box = container();
    box.innerHTML = "";
    state.answers = {};
    state.submitted = false;

    const total = CONTENT.quiz.length;
    const progress = document.createElement("div");
    progress.className = "quiz-progress-wrap";
    progress.innerHTML =
      '<div class="quiz-progress-head">' +
        '<span>' + t("quiz.progressLabel") + '</span>' +
        '<span id="quiz-progress-text">' + fill(t("quiz.progress"), { n: 0, total }) + '</span>' +
      '</div>' +
      '<div class="quiz-progress" role="progressbar" aria-label="' + t("quiz.progressLabel") + '" ' +
        'aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="0">' +
        '<span id="quiz-progress-bar" class="quiz-progress-bar"></span>' +
      '</div>';
    box.appendChild(progress);

    CONTENT.quiz.forEach((q, qi) => {
      const card = document.createElement("div");
      card.className = "quiz-question";
      card.dataset.q = qi;

      const qText = document.createElement("div");
      qText.className = "q-text";
      const qNum = document.createElement("span");
      qNum.className = "q-num";
      qNum.textContent = qi + 1;
      const qBody = document.createElement("span");
      qBody.className = "q-body";
      qBody.textContent = tl(q.q);
      qText.appendChild(qNum);
      qText.appendChild(qBody);
      card.appendChild(qText);

      q.options.forEach((opt, oi) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        label.dataset.q = qi;
        label.dataset.o = oi;
        const letter = document.createElement("span");
        letter.className = "opt-letter";
        letter.textContent = String.fromCharCode(65 + oi);
        const text = document.createElement("span");
        text.className = "opt-text";
        text.textContent = tl(opt);
        label.appendChild(letter);
        label.appendChild(text);
        label.addEventListener("click", () => select(qi, oi));
        card.appendChild(label);
      });

      const expl = document.createElement("div");
      expl.className = "quiz-explanation";
      expl.id = "expl-" + qi;
      card.appendChild(expl);

      box.appendChild(card);
    });

    const actions = document.createElement("div");
    actions.className = "quiz-actions";
    const submitBtn = document.createElement("button");
    submitBtn.className = "btn btn-primary";
    submitBtn.id = "quiz-submit";
    submitBtn.textContent = t("quiz.submit");
    submitBtn.addEventListener("click", submit);
    actions.appendChild(submitBtn);

    const score = document.createElement("div");
    score.className = "quiz-score";
    score.id = "quiz-score";
    actions.appendChild(score);

    box.appendChild(actions);
  }

  function updateProgress() {
    const total = CONTENT.quiz.length;
    const answered = Object.keys(state.answers).length;
    const text = document.getElementById("quiz-progress-text");
    if (text) text.textContent = fill(t("quiz.progress"), { n: answered, total });
    const bar = document.getElementById("quiz-progress-bar");
    if (bar) bar.style.width = (total ? (answered / total) * 100 : 0) + "%";
    const track = document.querySelector(".quiz-progress");
    if (track) track.setAttribute("aria-valuenow", answered);
  }

  function select(qi, oi) {
    if (state.submitted) return;
    state.answers[qi] = oi;
    const card = container().querySelector(`.quiz-question[data-q="${qi}"]`);
    card.querySelectorAll(".quiz-option").forEach((opt) => {
      opt.classList.toggle("selected", Number(opt.dataset.o) === oi);
    });
    card.classList.add("answered");
    updateProgress();
  }

  function submit() {
    const total = CONTENT.quiz.length;
    const answered = Object.keys(state.answers).length;
    if (answered < total) {
      if (!confirm(t("quiz.notAll"))) return;
    }

    state.submitted = true;
    let correct = 0;

    CONTENT.quiz.forEach((q, qi) => {
      const chosen = state.answers[qi];
      const card = container().querySelector(`.quiz-question[data-q="${qi}"]`);
      card.querySelectorAll(".quiz-option").forEach((opt) => {
        const oi = Number(opt.dataset.o);
        if (oi === q.answer) opt.classList.add("correct");
        else if (oi === chosen) opt.classList.add("wrong");
      });
      const expl = document.getElementById("expl-" + qi);
      expl.innerHTML = iconSvg("bulb", "explain-ico");
      const explainText = document.createElement("span");
      explainText.textContent = tl(q.explain);
      expl.appendChild(explainText);
      expl.classList.add("show");
      if (chosen === q.answer) correct++;
    });

    const scoreEl = document.getElementById("quiz-score");
    scoreEl.textContent = fill(t("quiz.score"), { n: correct, total });

    const ratio = correct / total;
    let msgKey = "quiz.low";
    if (ratio === 1) msgKey = "quiz.perfect";
    else if (ratio >= 0.8) msgKey = "quiz.good";
    else if (ratio >= 0.6) msgKey = "quiz.ok";
    const msg = document.createElement("div");
    msg.textContent = t(msgKey);
    msg.style.fontWeight = "600";
    scoreEl.appendChild(msg);

    const btn = document.getElementById("quiz-submit");
    btn.textContent = t("quiz.retry");
    btn.addEventListener("click", () => render());
  }

  return { render };
})();
