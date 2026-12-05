/* LkpdSheet — E-LKM / E-LKPD Interaktif All-in-One (Mode Ringkas & Mode Lengkap)
   + Export PDF A4 Publikasi (Kop Resmi, Jawaban Auto-Expand Tanpa Terpotong,
     Swatches Warna Akurat, Grafik SVG, Rubrik Penilaian & Kolom Pengesahan). */
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { CONTENT } from "@/lib/content";
import { TEMPS, compute } from "@/lib/model";
import { showToast, useLabData, useUi } from "@/lib/store";

const L = CONTENT.lkpd;
const LKM_STORAGE_KEY = "vl-secang-lkm-answers-v2";

const K3LH_CHECKS = [
  {
    id: "k3_apd",
    idText: "APD lengkap (jas lab, kacamata pelindung, sarung tangan nitril)",
    enText: "Full PPE (lab coat, safety goggles, nitrile gloves)",
  },
  {
    id: "k3_heat",
    idText: "Kontrol suhu hotplate ≤ 80 °C & gunakan penjepit saat memindah gelas kimia",
    enText: "Hotplate temp ≤ 80 °C & use beaker tongs for hot glassware",
  },
  {
    id: "k3_waste",
    idText: "Pelarut akuades (Green Chemistry) & ampas kayu secang dibuang ke limbah organik",
    enText: "Aqueous solvent (Green Chemistry) & sappanwood residue disposed as organic waste",
  },
];

const PH_QUICK = [
  {
    ph: 2,
    labelId: "Asam Kuat",
    labelEn: "Strong Acid",
    color: "#facc15",
    colorNameId: "Kuning Cerah",
    colorNameEn: "Bright Yellow",
    descId: "Bentuk kationik terprotonasi menggeser serapan ke λ lebih pendek → Kuning Cerah.",
    descEn: "Protonated cationic form shifts absorption to shorter λ → Bright Yellow.",
  },
  {
    ph: 4,
    labelId: "Asam Lemah",
    labelEn: "Weak Acid",
    color: "#fb923c",
    colorNameId: "Jingga Hangat",
    colorNameEn: "Warm Orange",
    descId: "Kesetimbangan protonasi sebagian menghasilkan warna Jingga Hangat.",
    descEn: "Partial protonation equilibrium yields a Warm Orange hue.",
  },
  {
    ph: 7,
    labelId: "Netral",
    labelEn: "Neutral",
    color: "#dc2646",
    colorNameId: "Merah Ruby",
    colorNameEn: "Ruby Red",
    descId: "Brazilein terkonjugasi seimbang menghasilkan warna Merah Ruby (λ max ≈ 540 nm).",
    descEn: "Balanced conjugated brazilein yields Ruby Red (λ max ≈ 540 nm).",
  },
  {
    ph: 9,
    labelId: "Basa Lemah",
    labelEn: "Weak Base",
    color: "#c026d3",
    colorNameId: "Magenta Cerah",
    colorNameEn: "Vivid Magenta",
    descId: "Deprotonasi gugus fenolik memperpanjang delokalisasi π → Magenta Cerah.",
    descEn: "Phenolic deprotonation extends π-delocalization → Vivid Magenta.",
  },
  {
    ph: 11,
    labelId: "Basa Kuat",
    labelEn: "Strong Base",
    color: "#6b21a8",
    colorNameId: "Ungu-Violet",
    colorNameEn: "Deep Violet",
    descId: "Bentuk anionik terdeprotonasi penuh menggeser warna ke Ungu-Violet Pekat.",
    descEn: "Fully deprotonated anionic form shifts color to Deep Violet-Purple.",
  },
];

const QUICK_QUIZ = [
  {
    key: "qq_1",
    qId: "Senyawa kromofor utama hasil oksidasi yang memberi warna merah pada ekstrak kayu secang adalah…",
    qEn: "The primary oxidized chromophore responsible for the red color of sappanwood extract is…",
    optsId: ["Brazilein", "Klorofil-a", "Kurkumin"],
    optsEn: ["Brazilein", "Chlorophyll-a", "Curcumin"],
    correct: 0,
  },
  {
    key: "qq_2",
    qId: "Panjang gelombang serapan maksimum (λ max) spektrofotometer UV-Vis untuk ekstrak secang netral berada di sekitar…",
    qEn: "The UV-Vis peak absorption wavelength (λ max) of neutral sappanwood extract is near…",
    optsId: ["420 nm", "540 nm", "680 nm"],
    optsEn: ["420 nm", "540 nm", "680 nm"],
    correct: 1,
  },
  {
    key: "qq_3",
    qId: "Mengapa ekstraksi dengan air (akuades) pada 70 °C sesuai prinsip Green Chemistry?",
    qEn: "Why does aqueous extraction at 70 °C align with Green Chemistry?",
    optsId: [
      "Pelarut non-toksik, aman, & energi pemanasan efisien",
      "Membutuhkan pelarut organik korosif berlebih",
      "Menghasilkan limbah logam berat",
    ],
    optsEn: [
      "Non-toxic solvent, safe, & energy-efficient heating",
      "Requires excess corrosive organic solvents",
      "Generates heavy-metal waste",
    ],
    correct: 0,
  },
];

const RUBRIC_ROWS = [
  { id: "Kesiapan K3LH & Prosedur Green Chemistry", en: "Safety (K3LH) & Green Chemistry Readiness", weight: "10%" },
  { id: "Rumusan Variabel & Hipotesis Ilmiah", en: "Variables & Scientific Hypothesis", weight: "15%" },
  { id: "Kelengkapan Tabel Pengamatan & Grafik UV-Vis", en: "Observation Table & UV-Vis Trend Chart", weight: "30%" },
  { id: "Analisis Kinetika Suhu & Uji Indikator pH", en: "Thermal Kinetics Analysis & pH Indicator", weight: "25%" },
  { id: "Kesimpulan & Refleksi Etnosains", en: "Conclusion & Ethnoscience Reflection", weight: "20%" },
];

type AnswersMap = Record<string, string>;

function loadAnswers(): AnswersMap {
  try {
    const raw = localStorage.getItem(LKM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AnswersMap) : {};
  } catch {
    return {};
  }
}

export function triggerCleanPdfPrint(studentName?: string) {
  const prevTitle = document.title;
  const cleanName = (studentName || "Praktikum")
    .trim()
    .replace(/[^a-zA-Z0-9\-_ ]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 36);
  document.title = `E-LKM-Secang-${cleanName || "Praktikum"}`;

  const restore = () => {
    document.title = prevTitle;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
  // Fallback restore in case browser does not fire afterprint
  setTimeout(restore, 1500);
}

/** Editable textarea on screen + non-clipping print mirror div in A4 PDF */
function AnswerField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  return (
    <div className="elkm-answer-wrap">
      <textarea
        className="elkm-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <div className={"elkm-print-answer" + (!value.trim() ? " is-empty" : "")}>
        {value.trim() ? value : "\u00A0"}
      </div>
    </div>
  );
}

function ObservationRows() {
  const rows = useLabData((s) => s.rows);
  const total = Math.max(L.dataTable.rows, rows.length);
  const cells = Array.from({ length: 8 }, (_, i) => i);
  return (
    <>
      {Array.from({ length: total }, (_, i) => {
        const r = rows[i];
        const values = r
          ? [
              r.temp,
              null,
              r.A.toFixed(3),
              r.L.toFixed(1),
              r.a.toFixed(1),
              r.b.toFixed(1),
              r.KS.toFixed(2),
              r.yield.toFixed(1),
            ]
          : [null, null, null, null, null, null, null, null];
        return (
          <tr key={i}>
            {cells.map((ci) =>
              r && ci === 1 ? (
                <td key={ci}>
                  <span
                    className="color-swatch"
                    style={{ background: r.color }}
                    title={r.color}
                  />
                </td>
              ) : (
                <td key={ci}>{values[ci] != null ? values[ci] : "\u00A0"}</td>
              ),
            )}
          </tr>
        );
      })}
    </>
  );
}

function LiveTrendSvg({ lang }: { lang: "id" | "en" }) {
  const rows = useLabData((s) => s.rows);
  const sorted = [...rows].sort((a, b) => a.temp - b.temp);

  const W = 560;
  const H = 152;
  const padL = 48;
  const padR = 22;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minT = TEMPS[0];
  const maxT = TEMPS[TEMPS.length - 1];
  const maxA = Math.max(1.6, ...sorted.map((r) => r.A + 0.15));

  const xOf = (t: number) => padL + ((t - minT) / Math.max(1, maxT - minT)) * plotW;
  const yOf = (a: number) => padT + plotH - (a / maxA) * plotH;
  const pts = sorted.map((r) => `${xOf(r.temp)},${yOf(r.A)}`).join(" ");

  return (
    <div className="elkm-chart-box">
      <div className="elkm-chart-head">
        <strong>
          {lang === "id"
            ? "Grafik Tren Otomatis: Suhu Ekstraksi (°C) vs Absorbansi A₅₄₀"
            : "Live Trend Chart: Extraction Temp (°C) vs Absorbance A₅₄₀"}
        </strong>
        <span>{sorted.length} {lang === "id" ? "titik data" : "data points"}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="elkm-trend-svg" role="img" aria-label="UV-Vis trend chart">
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#3b1d0a" strokeWidth="2" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#3b1d0a" strokeWidth="2" />

        {TEMPS.map((t) => (
          <text
            key={t}
            x={xOf(t)}
            y={H - 7}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#3b1d0a"
          >
            {t}°C
          </text>
        ))}

        {[0.4, 0.8, 1.2, 1.6].map((a) => {
          const y = yOf(a);
          if (y < padT) return null;
          return (
            <g key={a}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke="rgba(59,29,10,0.16)"
                strokeDasharray="4 4"
              />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#5a3217">
                {a.toFixed(1)}
              </text>
            </g>
          );
        })}

        {sorted.length > 1 && (
          <polyline fill="none" stroke="#1f9e3c" strokeWidth="3.2" points={pts} />
        )}
        {sorted.map((r, i) => (
          <circle
            key={`${r.temp}-${r.solvent}-${r.ratio}-${i}`}
            cx={xOf(r.temp)}
            cy={yOf(r.A)}
            r="6"
            fill={r.color}
            stroke="#3b1d0a"
            strokeWidth="2"
          />
        ))}

        {sorted.length === 0 && (
          <text
            x={W / 2}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#5a3217"
          >
            {lang === "id"
              ? "Catat data dari Mini-Lab di atas atau tab Lab 3D untuk menampilkan kurva"
              : "Record data from the Mini-Lab above or 3D Lab tab to render curve"}
          </text>
        )}
      </svg>
    </div>
  );
}

export interface LkpdSheetProps {
  compact?: boolean;
  onProgressChange?: (pct: number) => void;
}

export function LkpdSheet({ compact = true, onProgressChange }: LkpdSheetProps) {
  const { t, tl, tlArr, lang } = useI18n();
  const rows = useLabData((s) => s.rows);
  const addRow = useLabData((s) => s.add);
  const goTo = useUi((s) => s.goTo);

  const [answers, setAnswers] = useState<AnswersMap>(loadAnswers);
  const [miniTemp, setMiniTemp] = useState<number>(TEMPS[0]);
  const [selectedPhIdx, setSelectedPhIdx] = useState<number>(2);
  const [progressPct, setProgressPct] = useState<number>(0);

  const miniResult = compute(miniTemp, "water", "1:15");
  const activePh = PH_QUICK[selectedPhIdx] ?? PH_QUICK[2];

  const bestRow = rows.length > 0
    ? rows.reduce((best, r) => (r.A > best.A ? r : best), rows[0])
    : null;
  const minRow = rows.length > 0
    ? rows.reduce((lo, r) => (r.A < lo.A ? r : lo), rows[0])
    : null;

  const quizAnswered = QUICK_QUIZ.filter((q) => answers[q.key] !== undefined && answers[q.key] !== "").length;
  const quizCorrect = QUICK_QUIZ.filter((q) => Number(answers[q.key]) === q.correct).length;

  const updateAnswer = (key: string, val: string) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: val };
      try {
        localStorage.setItem(LKM_STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore quota */
      }
      return next;
    });
  };

  const toggleCheck = (key: string) => {
    updateAnswer(key, answers[key] === "1" ? "" : "1");
  };

  useEffect(() => {
    const k3Done = K3LH_CHECKS.filter((c) => answers[c.id] === "1").length;
    const textKeys = compact
      ? ["id_0", "id_1", "vb", "vt", "hypothesis", "ph_note", "q_0", "q_1", "conclusion"]
      : [
          "id_0",
          "id_1",
          "vb",
          "vt",
          "hypothesis",
          "ph_note",
          ...L.analysis.questions.map((_, i) => `q_${i}`),
          "conclusion",
        ];
    const filled = textKeys.filter((k) => (answers[k] || "").trim().length > 2).length;
    const dataTarget = 4;
    const done = filled + k3Done + quizAnswered + Math.min(dataTarget, rows.length);
    const total = textKeys.length + K3LH_CHECKS.length + QUICK_QUIZ.length + dataTarget;
    const pct = Math.round((done / total) * 100);
    setProgressPct(pct);
    onProgressChange?.(pct);
  }, [answers, rows.length, compact, quizAnswered, onProgressChange]);

  const recordMiniTemp = () => {
    const ok = addRow(miniResult);
    showToast(
      ok
        ? lang === "id"
          ? `Data ${miniTemp} °C (A₅₄₀ = ${miniResult.A.toFixed(3)}) dicatat ke E-LKM!`
          : `Recorded ${miniTemp} °C (A₅₄₀ = ${miniResult.A.toFixed(3)}) to E-LKM!`
        : lang === "id"
          ? `Kombinasi ${miniTemp} °C (Akuades 1:15) sudah tercatat.`
          : `${miniTemp} °C (Water 1:15) is already recorded.`,
      ok ? "success" : "warn",
    );
  };

  const recordAllTemps = () => {
    let added = 0;
    for (const T of TEMPS) {
      if (addRow(compute(T, "water", "1:15"))) added++;
    }
    showToast(
      added > 0
        ? lang === "id"
          ? `${added} variasi suhu ditambahkan ke Tabel & Grafik E-LKM!`
          : `Added ${added} temperature runs to E-LKM Table & Chart!`
        : lang === "id"
          ? "Semua variasi suhu akuades 1:15 sudah lengkap."
          : "All aqueous 1:15 runs are already recorded.",
      added > 0 ? "success" : "warn",
    );
  };

  const fillDemoAnswers = () => {
    const today = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const demo: AnswersMap = {
      id_0: "Kelompok 1 — Kimia Etnosains",
      id_1: "24031015 / Kelas A",
      id_2: today,
      k3_apd: "1",
      k3_heat: "1",
      k3_waste: "1",
      vb: "Suhu ekstraksi (40, 50, 60, 70, 80 °C)",
      vt: "Absorbansi A₅₄₀, warna CIE L*a*b*, nilai K/S, dan rendemen (%)",
      vk: "Pelarut akuades, rasio serutan kayu secang 1:15 b/v, waktu 30 menit",
      hypothesis:
        "Semakin tinggi suhu ekstraksi hingga titik optimal (~70 °C), laju difusi brazilin dari jaringan kayu secang meningkat sehingga kadar brazilein, absorbansi A₅₄₀, dan intensitas warna merah (a*) semakin tinggi.",
      ph_note:
        "Pada pH asam (pH 2–4), brazilein terprotonasi berwarna kuning-jingga; pada pH netral (pH 7) berwarna merah ruby (λ max 540 nm); dan pada pH basa (pH 9–11) mengalami deprotonasi menjadi magenta hingga ungu-violet pekat.",
      q_0:
        "Kenaikan suhu dari 40 °C ke 70 °C menurunkan viskositas air dan meningkatkan energi kinetik molekul sehingga perpindahan massa brazilin dari sel kayu secang berlangsung jauh lebih cepat dan menghasilkan absorbansi A₅₄₀ puncak.",
      q_1:
        "Berdasarkan Hukum Lambert-Beer (A = ε·b·c), peningkatan absorbansi A₅₄₀ berbanding lurus dengan konsentrasi kromofor brazilein terlarut, yang juga dikonfirmasi oleh kenaikan nilai kemerahan CIE a* dan kekuatan warna K/S.",
      q_2:
        "Penggunaan pelarut air (akuades) menggantikan pelarut organik beracun memenuhi prinsip Green Chemistry: aman, murah, terbarukan, dan menghasilkan limbah organik kayu yang mudah terurai.",
      qq_1: "0",
      qq_2: "1",
      qq_3: "0",
      conclusion:
        "Suhu ekstraksi berpengaruh signifikan terhadap intensitas warna ekstrak kayu secang (Caesalpinia sappan L.). Kondisi optimal dicapai pada suhu ~70 °C (akuades 1:15 b/v) dengan intensitas warna merah-ruby pekat sekaligus efektif sebagai indikator pH alami ramah lingkungan.",
    };
    setAnswers(demo);
    try {
      localStorage.setItem(LKM_STORAGE_KEY, JSON.stringify(demo));
    } catch {
      /* ignore */
    }
    for (const T of TEMPS) {
      addRow(compute(T, "water", "1:15"));
    }
    showToast(
      lang === "id"
        ? "Contoh jawaban & data lengkap terisi (100%) — siap pratinjau/simpan PDF A4!"
        : "Sample answers & full dataset populated (100%) — ready for A4 PDF!",
      "success",
    );
  };

  const buildSummaryText = () =>
    [
      `# ${tl(L.heading)}`,
      `Nama / Kelompok: ${answers.id_0 || "-"}`,
      `NIM / Kelas: ${answers.id_1 || "-"}`,
      `Tanggal: ${answers.id_2 || "-"}`,
      "",
      `## Variabel & Hipotesis`,
      `- Variabel Bebas: ${answers.vb || "-"}`,
      `- Variabel Terikat: ${answers.vt || "-"}`,
      `- Variabel Kontrol: ${answers.vk || "Pelarut akuades, rasio 1:15 b/v, waktu 30 menit"}`,
      `- Hipotesis: ${answers.hypothesis || "-"}`,
      "",
      `## Data Pengamatan Ekstraksi (${rows.length} baris)`,
      `| Suhu (°C) | A540 | L* | a* | b* | K/S | Yield (%) |`,
      `|---|---|---|---|---|---|---|`,
      ...rows.map(
        (r) =>
          `| ${r.temp} | ${r.A.toFixed(3)} | ${r.L.toFixed(1)} | ${r.a.toFixed(1)} | ${r.b.toFixed(1)} | ${r.KS.toFixed(2)} | ${r.yield.toFixed(1)} |`,
      ),
      "",
      `## Pengamatan Indikator pH Brazilein`,
      answers.ph_note || "-",
      "",
      `## Analisis & Cek Pemahaman (Skor Cepat: ${quizCorrect}/${QUICK_QUIZ.length})`,
      ...L.analysis.questions.map((q, i) => `${i + 1}. ${tl(q)}\n   Jawaban: ${answers[`q_${i}`] || "-"}`),
      "",
      `## Kesimpulan & Refleksi Green Chemistry`,
      answers.conclusion || "-",
    ].join("\n");

  const copySummaryClipboard = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      showToast(
        lang === "id"
          ? "Ringkasan E-LKM disalin! Siap tempel ke Classroom/WhatsApp."
          : "E-LKM summary copied to clipboard!",
        "success",
      );
    } catch {
      showToast(
        lang === "id"
          ? "Gagal menyalin otomatis — gunakan tombol Unduh (.MD)."
          : "Clipboard blocked — use Download (.MD) instead.",
        "warn",
      );
    }
  };

  const exportMarkdown = () => {
    const blob = new Blob([buildSummaryText()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `E-LKM-Secang-${(answers.id_0 || "Praktikum").replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === "id" ? "Ringkasan E-LKM berhasil diunduh (.md)!" : "E-LKM summary exported (.md)!", "success");
  };

  const resetAnswers = () => {
    setAnswers({});
    try {
      localStorage.removeItem(LKM_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    showToast(lang === "id" ? "Isian E-LKM direset." : "E-LKM answers reset.");
  };

  const displayedQuestions = compact ? L.analysis.questions.slice(0, 2) : L.analysis.questions;

  return (
    <div id="lkpd-container" className={"lkpd-sheet elkm-sheet" + (compact ? " is-compact" : "")}>
      {/* Kop Resmi Khusus Cetak / PDF A4 */}
      <div className="elkm-print-header">
        <div className="elkm-print-kop-left">
          <span className="elkm-print-doccode">DOK. E-LKM / E-LKPD · KIMIA ETNOSAINS &amp; GREEN CHEMISTRY</span>
          <h2>{tl(L.heading)}</h2>
          <p>{tl(L.subject)}</p>
        </div>
        <div className="elkm-print-kop-meta">
          <div><span>Mode</span><strong>{compact ? "Ringkas All-in-One" : "Lengkap"}</strong></div>
          <div><span>Progres</span><strong>{progressPct}%</strong></div>
          <div><span>Cek Cepat</span><strong>{quizCorrect}/{QUICK_QUIZ.length}</strong></div>
        </div>
      </div>

      <div className="elkm-cover-bar print:hidden">
        <div className="elkm-cover-badge">
          <span>
            {compact
              ? lang === "id"
                ? "E-LKM / LKPD RINGKAS ALL-IN-ONE · SIAP PDF A4"
                : "COMPACT ALL-IN-ONE WORKSHEET · A4 PDF READY"
              : lang === "id"
                ? "E-LKM / LKPD LENGKAP · PROSEDUR & ANALISIS MENDALAM"
                : "FULL E-WORKSHEET · DETAILED PROCEDURE & ANALYSIS"}
          </span>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={fillDemoAnswers}>
          {lang === "id" ? "Isi Contoh 100% (Tes PDF)" : "Fill 100% Sample (Test PDF)"}
        </button>
      </div>

      <h3 className="print:hidden">{tl(L.heading)}</h3>
      <p className="elkm-subject print:hidden">{tl(L.subject)}</p>

      {/* BLOK A: IDENTITAS & CHECKLIST K3LH RINGKAS */}
      <div className="elkm-block-tag">A · {lang === "id" ? "IDENTITAS, TUJUAN & KESIAPAN K3LH" : "IDENTITY, OBJECTIVE & SAFETY"}</div>
      <div className="elkm-identity-grid">
        {([L.identity, L.class, L.date] as const).map((label, i) => (
          <label key={i} className="elkm-field">
            <span>{tl(label)}</span>
            <input
              type="text"
              value={answers[`id_${i}`] ?? ""}
              onChange={(e) => updateAnswer(`id_${i}`, e.target.value)}
              placeholder={
                i === 0
                  ? lang === "id" ? "Nama lengkap / Kelompok..." : "Full name / Group..."
                  : i === 1
                    ? lang === "id" ? "NIM / Kelas..." : "Student ID / Class..."
                    : lang === "id" ? "Tanggal praktikum..." : "Date..."
              }
            />
          </label>
        ))}
      </div>

      <p className="elkm-compact-obj">
        <strong>{tl(L.objective.title)}:</strong> {tl(L.objective.body)}
      </p>

      <div className="elkm-k3-box">
        <div className="elkm-k3-head">
          <strong>{lang === "id" ? "Checklist K3LH & Green Chemistry (Pre-Lab)" : "Safety & Green Chemistry Checklist"}</strong>
          <button type="button" className="btn btn-outline btn-sm print:hidden" onClick={() => goTo("prelab")}>
            {lang === "id" ? "Detail K3LH →" : "Safety Details →"}
          </button>
        </div>
        <div className="elkm-k3-list">
          {K3LH_CHECKS.map((item) => (
            <label key={item.id} className="elkm-k3-item">
              <input
                type="checkbox"
                checked={answers[item.id] === "1"}
                onChange={() => toggleCheck(item.id)}
              />
              <span>{lang === "id" ? item.idText : item.enText}</span>
            </label>
          ))}
        </div>
      </div>

      {/* BLOK B: KONSEP INTI, VARIABEL & HIPOTESIS */}
      <div className="elkm-block-tag">B · {lang === "id" ? "KONSEP INTI, VARIABEL & HIPOTESIS" : "CORE THEORY, VARIABLES & HYPOTHESIS"}</div>
      <div className="elkm-theory-strip">
        <div>
          <small>{lang === "id" ? "Kromofor Utama" : "Key Chromophore"}</small>
          <strong>Brazilin → Brazilein (C₁₆H₁₂O₅)</strong>
        </div>
        <div>
          <small>{lang === "id" ? "Hukum Lambert-Beer" : "Beer-Lambert Law"}</small>
          <strong>A = ε · b · c (λ = 540 nm)</strong>
        </div>
        <div>
          <small>{lang === "id" ? "Parameter Warna" : "Color Metrics"}</small>
          <strong>CIE L*a*b* &amp; Kubelka-Munk K/S</strong>
        </div>
      </div>

      <div className="elkm-var-grid elkm-var-3">
        <label className="elkm-field">
          <span>{lang === "id" ? "Variabel Bebas" : "Independent Var."}</span>
          <input
            type="text"
            value={answers.vb ?? ""}
            onChange={(e) => updateAnswer("vb", e.target.value)}
            placeholder={lang === "id" ? "Suhu ekstraksi (40–80 °C)" : "Temp (40–80 °C)"}
          />
        </label>
        <label className="elkm-field">
          <span>{lang === "id" ? "Variabel Terikat" : "Dependent Var."}</span>
          <input
            type="text"
            value={answers.vt ?? ""}
            onChange={(e) => updateAnswer("vt", e.target.value)}
            placeholder={lang === "id" ? "Absorbansi A₅₄₀, a*, K/S" : "Absorbance A₅₄₀, a*, K/S"}
          />
        </label>
        <label className="elkm-field">
          <span>{lang === "id" ? "Variabel Kontrol" : "Controlled Var."}</span>
          <input
            type="text"
            value={answers.vk ?? ""}
            onChange={(e) => updateAnswer("vk", e.target.value)}
            placeholder={lang === "id" ? "Akuades 1:15 b/v, 30 mnt" : "Water 1:15 w/v, 30 min"}
          />
        </label>
      </div>
      <AnswerField
        value={answers.hypothesis ?? ""}
        onChange={(v) => updateAnswer("hypothesis", v)}
        placeholder={
          lang === "id"
            ? "Tuliskan hipotesis sementara Anda: Semakin tinggi suhu ekstraksi (40–70 °C), maka..."
            : "Write your hypothesis: As extraction temperature increases (40–70 °C)..."
        }
      />

      {!compact && (
        <>
          <h4>{tl(L.tools.title)}</h4>
          <ul>
            {L.tools.items.map((it, i) => (
              <li key={i}>{tl(it)}</li>
            ))}
          </ul>
          <h4>{tl(L.procedure.title)}</h4>
          <ol>
            {L.procedure.steps.map((s, i) => (
              <li key={i}>{tl(s)}</li>
            ))}
          </ol>
        </>
      )}

      {/* BLOK C: MINI-LAB TERTANAM + TABEL + RINGKASAN STATISTIK + GRAFIK */}
      <div className="elkm-block-tag">C · {lang === "id" ? "PENGAMBILAN DATA EKSTRAKSI, TABEL & GRAFIK UV-VIS" : "EXTRACTION DATA, TABLE & UV-VIS CHART"}</div>

      <div className="elkm-minilab print:hidden">
        <div className="elkm-minilab-ctrl">
          <div className="elkm-minilab-head">
            <span className="elkm-mini-pill">MINI-LAB TERTANAM · SINKRON LAB 3D</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => goTo("lab")}>
              {lang === "id" ? "Buka Lab 3D Penuh →" : "Open Full 3D Lab →"}
            </button>
          </div>
          <div className="elkm-temp-row">
            {TEMPS.map((T) => (
              <button
                key={T}
                type="button"
                className={"elkm-temp-btn" + (miniTemp === T ? " active" : "")}
                onClick={() => setMiniTemp(T)}
              >
                {T} °C
              </button>
            ))}
          </div>
          <div className="elkm-readouts">
            <div><small>A (540 nm)</small><strong>{miniResult.A.toFixed(3)}</strong></div>
            <div><small>CIE a*</small><strong>{miniResult.a.toFixed(1)}</strong></div>
            <div><small>K/S</small><strong>{miniResult.KS.toFixed(2)}</strong></div>
            <div><small>Yield (%)</small><strong>{miniResult.yield.toFixed(1)}%</strong></div>
          </div>
          <div className="elkm-mini-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={recordMiniTemp}>
              + {lang === "id" ? "Catat ke Tabel E-LKM" : "Record to E-LKM Table"}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={recordAllTemps}>
              {lang === "id" ? "Isi Semua Suhu" : "Record All Temps"}
            </button>
          </div>
        </div>

        <div className="elkm-beaker-preview">
          <div className="elkm-beaker-glass">
            <div className="elkm-beaker-fill" style={{ background: miniResult.color }} />
          </div>
          <strong>{miniTemp} °C · {miniResult.color}</strong>
          <small>{lang === "id" ? "Akuades 1:15 b/v · λ 540 nm" : "Water 1:15 w/v · λ 540 nm"}</small>
        </div>
      </div>

      {bestRow && minRow && (
        <div className="elkm-auto-summary">
          <div>
            <small>{lang === "id" ? "Suhu Optimal" : "Optimal Temp"}</small>
            <strong>{bestRow.temp} °C</strong>
          </div>
          <div>
            <small>{lang === "id" ? "A₅₄₀ Maksimum" : "Peak A₅₄₀"}</small>
            <strong>{bestRow.A.toFixed(3)}</strong>
          </div>
          <div>
            <small>{lang === "id" ? "Kemerahan a* Tertinggi" : "Max CIE a*"}</small>
            <strong>{bestRow.a.toFixed(1)}</strong>
          </div>
          <div>
            <small>{lang === "id" ? "Rentang ΔA₅₄₀" : "ΔA₅₄₀ Gain"}</small>
            <strong>+{(bestRow.A - minRow.A).toFixed(3)}</strong>
          </div>
        </div>
      )}

      <p className="lkpd-auto-note">{t("lkpd.autoNote")}</p>
      <div className="lkpd-table-scroll">
        <table className="lkpd-table">
          <thead>
            <tr>
              {tlArr(L.dataTable.headers).map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody id="lkpd-tbody">
            <ObservationRows />
          </tbody>
        </table>
      </div>

      <LiveTrendSvg lang={lang} />

      {/* BLOK D: MINI UJI INDIKATOR pH */}
      <div className="elkm-block-tag">D · {lang === "id" ? "UJI APLIKASI INDIKATOR pH ALAMI BRAZILEIN" : "NATURAL BRAZILEIN pH INDICATOR TEST"}</div>
      <div className="elkm-ph-strip print:hidden">
        <div className="elkm-ph-grid">
          {PH_QUICK.map((item, idx) => (
            <button
              key={item.ph}
              type="button"
              className={"elkm-ph-btn" + (idx === selectedPhIdx ? " active" : "")}
              onClick={() => setSelectedPhIdx(idx)}
            >
              <span className="elkm-ph-tube" style={{ background: item.color }} />
              <strong>pH {item.ph}</strong>
              <small>{lang === "id" ? item.labelId : item.labelEn}</small>
            </button>
          ))}
        </div>
        <div className="elkm-ph-detail">
          <p>
            <strong>pH {activePh.ph} ({lang === "id" ? activePh.labelId : activePh.labelEn}):</strong>{" "}
            {lang === "id" ? activePh.descId : activePh.descEn}
          </p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => goTo("indikator")}>
            {lang === "id" ? "Indikator 3D →" : "3D Indicator →"}
          </button>
        </div>
      </div>

      <div className="elkm-ph-summary-bar">
        {PH_QUICK.map((p) => (
          <span key={p.ph} className="elkm-ph-pill">
            <i style={{ background: p.color }} />
            pH {p.ph}: {lang === "id" ? p.colorNameId : p.colorNameEn}
          </span>
        ))}
      </div>

      <AnswerField
        value={answers.ph_note ?? ""}
        onChange={(v) => updateAnswer("ph_note", v)}
        placeholder={
          lang === "id"
            ? "Ringkas perubahan warna brazilein dari kondisi asam → netral → basa beserta alasannya..."
            : "Summarize brazilein color transitions from acid → neutral → base and why..."
        }
      />

      {/* BLOK E: ANALISIS & CEK PEMAHAMAN CEPAT */}
      <div className="elkm-block-tag">E · {lang === "id" ? "ANALISIS DATA & CEK PEMAHAMAN CEPAT" : "DATA ANALYSIS & QUICK COMPREHENSION CHECK"}</div>
      <ol className="elkm-analysis-list">
        {displayedQuestions.map((q, i) => (
          <li key={i}>
            <p>{tl(q)}</p>
            <AnswerField
              value={answers[`q_${i}`] ?? ""}
              onChange={(v) => updateAnswer(`q_${i}`, v)}
              placeholder={lang === "id" ? "Ketik jawaban analisis ringkas & jelas..." : "Write a concise analysis answer..."}
            />
          </li>
        ))}
      </ol>

      <div className="elkm-quiz-box">
        <div className="elkm-quiz-head">
          <strong>
            {lang === "id"
              ? `Cek Pemahaman Cepat (${quizCorrect}/${QUICK_QUIZ.length} Benar)`
              : `Quick Comprehension Check (${quizCorrect}/${QUICK_QUIZ.length} Correct)`}
          </strong>
          <button type="button" className="btn btn-outline btn-sm print:hidden" onClick={() => goTo("kuis")}>
            {lang === "id" ? "Buka Kuis Evaluasi Penuh →" : "Open Full Quiz →"}
          </button>
        </div>
        <div className="elkm-quiz-list">
          {QUICK_QUIZ.map((item, idx) => {
            const chosen = answers[item.key] !== undefined && answers[item.key] !== "" ? Number(answers[item.key]) : -1;
            const opts = lang === "id" ? item.optsId : item.optsEn;
            return (
              <div key={item.key} className="elkm-quiz-q">
                <p><strong>{idx + 1}.</strong> {lang === "id" ? item.qId : item.qEn}</p>
                <div className="elkm-quiz-opts">
                  {opts.map((opt, oi) => {
                    const isSelected = chosen === oi;
                    const isRight = isSelected && oi === item.correct;
                    const isWrong = isSelected && oi !== item.correct;
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={
                          "elkm-quiz-opt" +
                          (isSelected ? " is-selected" : "") +
                          (isRight ? " is-right" : "") +
                          (isWrong ? " is-wrong" : "")
                        }
                        onClick={() => updateAnswer(item.key, String(oi))}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BLOK F: KESIMPULAN, RUBRIK PENILAIAN & KOLOM PENGESAHAN */}
      <div className="elkm-block-tag">F · {lang === "id" ? "KESIMPULAN, RUBRIK PENILAIAN & PENGESAHAN" : "CONCLUSION, RUBRIC & SIGN-OFF"}</div>
      <p>{tl(L.conclusion.body)}</p>
      <AnswerField
        value={answers.conclusion ?? ""}
        onChange={(v) => updateAnswer("conclusion", v)}
        placeholder={lang === "id" ? "Tuliskan kesimpulan akhir dan keterkaitannya dengan prinsip Green Chemistry..." : "Write your final conclusion & Green Chemistry reflection..."}
      />

      <div className="elkm-rubric-wrap">
        <strong className="elkm-rubric-title">
          {lang === "id" ? "Rubrik Penilaian Ringkas E-LKM / E-LKPD" : "Compact Assessment Rubric"}
        </strong>
        <table className="elkm-rubric-table">
          <thead>
            <tr>
              <th>{lang === "id" ? "Aspek Penilaian" : "Criterion"}</th>
              <th style={{ width: "78px", textAlign: "center" }}>{lang === "id" ? "Bobot" : "Weight"}</th>
              <th style={{ width: "92px", textAlign: "center" }}>{lang === "id" ? "Skor" : "Score"}</th>
            </tr>
          </thead>
          <tbody>
            {RUBRIC_ROWS.map((r, idx) => (
              <tr key={idx}>
                <td>{lang === "id" ? r.id : r.en}</td>
                <td style={{ textAlign: "center", fontWeight: 700 }}>{r.weight}</td>
                <td>&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="elkm-signoff">
        <div>
          <span>{lang === "id" ? "Praktikan / Mahasiswa" : "Student"}</span>
          <div className="elkm-sign-line">{answers.id_0 || "\u00A0"}</div>
        </div>
        <div>
          <span>{lang === "id" ? "Dosen / Guru Pembimbing" : "Instructor"}</span>
          <div className="elkm-sign-line">&nbsp;</div>
        </div>
        <div>
          <span>{lang === "id" ? "Nilai Akhir" : "Final Grade"}</span>
          <div className="elkm-sign-line">&nbsp;</div>
        </div>
      </div>

      <div className="elkm-bottom-actions print:hidden">
        <button type="button" className="btn btn-primary" onClick={() => triggerCleanPdfPrint(answers.id_0)}>
          {lang === "id" ? "Simpan / Cetak PDF A4" : "Save / Print A4 PDF"}
        </button>
        <button type="button" className="btn btn-outline" onClick={copySummaryClipboard}>
          {lang === "id" ? "Salin Ringkasan" : "Copy Summary"}
        </button>
        <button type="button" className="btn btn-outline" onClick={exportMarkdown}>
          {lang === "id" ? "Unduh (.MD)" : "Download (.MD)"}
        </button>
        <button type="button" className="btn btn-outline" onClick={resetAnswers}>
          {lang === "id" ? "Reset Isian" : "Reset Answers"}
        </button>
      </div>
      <p className="elkm-mobile-pdf-tip print:hidden">
        {lang === "id"
          ? "Tips HP / iPad: saat dialog Cetak muncul, pilih 'Simpan sebagai PDF' (Android) atau Share → 'Save to Files' (iOS)."
          : "Mobile / iPad Tip: in the Print dialog, select 'Save as PDF' (Android) or Share → 'Save to Files' (iOS)."}
      </p>
    </div>
  );
}
