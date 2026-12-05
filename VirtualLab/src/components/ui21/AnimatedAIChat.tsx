import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  title?: string;
  body: string;
  formula?: string;
}

const QUICK_PROMPTS = [
  {
    id: "compat",
    labelId: "Cek kompatibilitas reagen",
    labelEn: "Check reagent compatibility",
    question: "Bagaimana kompatibilitas reagen pada ekstraksi secang dan uji indikator pH?",
  },
  {
    id: "acid-waste",
    labelId: "Cara buang limbah asam kuat?",
    labelEn: "How to dispose of strong acid waste?",
    question: "Bagaimana prosedur K3LH pembuangan limbah asam kuat dan basa kuat dari uji indikator?",
  },
  {
    id: "m1v1",
    labelId: "Hitung pengenceran M1V1",
    labelEn: "Calculate M1V1 dilution",
    question: "Bagaimana cara menghitung pengenceran bio-etanol 96% menjadi bio-etanol 50% sebanyak 100 mL?",
  },
  {
    id: "opt-temp",
    labelId: "Mengapa 60–70 °C suhu optimum?",
    labelEn: "Why is 60–70 °C the optimum temperature?",
    question: "Mengapa suhu 60–70 °C memberikan intensitas warna brazilein tertinggi dibanding 80 °C?",
  },
];

function resolveChemistryAnswer(q: string): { title: string; body: string; formula: string } {
  const low = q.toLowerCase();
  if (low.includes("kompatibilitas") || low.includes("compatibility") || low.includes("reagen")) {
    return {
      title: "Matriks Kompatibilitas Reagen (MSDS)",
      body: "1) Akuades dan Bio-etanol 50% saling larut sempurna (miscible) dan aman untuk ekstraksi kayu secang, namun bio-etanol wajib dijauhkan dari api terbuka (gunakan penangas air). 2) Jangan pernah mencampurkan larutan uji pemutih (NaClO, basa) dengan asam kuat (HCl/cuka pekat) karena menghasilkan gas klorin (Cl₂) beracun.",
      formula: "NaClO(aq) + 2HCl(aq) → Cl₂(g)↑ + NaCl(aq) + H₂O(l) [HINDARI]",
    };
  }
  if (low.includes("limbah") || low.includes("asam") || low.includes("buang") || low.includes("dispose")) {
    return {
      title: "Protokol Netralisasi & Pemilahan Limbah K3LH",
      body: "Limbah larutan asam kuat (pH < 3) atau basa kuat (pH > 11) tidak boleh dibuang langsung ke wastafel. Encerkan terlebih dahulu (selalu tambahkan asam ke air, bukan sebaliknya), lalu titrasi perlahan dengan NaHCO₃ atau asam sitrat encer hingga pH berada pada rentang 6,5–7,5 menggunakan indikator secang (warna merah-oranye netral).",
      formula: "H⁺(aq) + OH⁻(aq) → H₂O(l)   |   Target Buangan: pH 6,5 – 7,5",
    };
  }
  if (low.includes("m1v1") || low.includes("pengenceran") || low.includes("dilution") || low.includes("etanol")) {
    return {
      title: "Perhitungan Stoikiometri Pengenceran (M₁·V₁ = M₂·V₂)",
      body: "Untuk membuat V₂ = 100 mL bio-etanol 50% dari stok C₁ = 96%: V₁ = (50% × 100 mL) / 96% = 52,08 mL bio-etanol 96%, lalu tambahkan akuades hingga volume total mencapai 100,0 mL di dalam labu ukur.",
      formula: "V₁ = (C₂ × V₂) / C₁ = (50 × 100 mL) / 96 = 52,08 mL stok + Akuades ad 100 mL",
    };
  }
  return {
    title: "Kinetika Ekstraksi & Stabilitas Termal Brazilein",
    body: "Pada rentang 40–70 °C, kenaikan suhu meningkatkan energi kinetik dan konstanta difusi Fick sehingga kelarutan brazilin meningkat dan teroksidasi menjadi brazilein (λmaks ≈ 540 nm). Di atas 70–80 °C, degradasi termal ikatan kuinoid brazilein mulai mendominasi sehingga nilai a* (merah) dan K/S menurun menjadi kecokelatan.",
    formula: "Brazilin (C₁₆H₁₄O₅, 285 nm) + ½ O₂ ──[60–70 °C]──▶ Brazilein (C₁₆H₁₂O₅, 540 nm)",
  };
}

export interface AnimatedAIChatProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnimatedAIChat({ open, onOpenChange }: AnimatedAIChatProps) {
  const { lang } = useI18n();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      title: "Asisten Pre-Lab, K3LH & Stoikiometri",
      body: "Pilih salah satu topik cepat di bawah atau ajukan pertanyaan mengenai kompatibilitas reagen, prosedur netralisasi limbah, perhitungan M₁V₁, maupun kinetika suhu ekstraksi kayu secang.",
      formula: "K3LH READY · CIE L*a*b* · M₁V₁ = M₂V₂",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const askQuestion = (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      body: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      const ans = resolveChemistryAnswer(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: "a-" + Date.now(),
          role: "assistant",
          title: ans.title,
          body: ans.body,
          formula: ans.formula,
        },
      ]);
      setLoading(false);
      requestAnimationFrame(() =>
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      );
    }, 240);
  };

  if (!open) return null;

  return (
    <div
      className="ui21-cmd-backdrop print:hidden"
      onClick={() => onOpenChange(false)}
    >
      <aside
        id="ui21-ai-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={lang === "id" ? "Tutor Pre-Lab dan K3LH Kimia" : "Pre-Lab and Safety Chemistry Tutor"}
        className="ui21-ai-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui21-ai-head">
          <div>
            <span className="ledger-index">ASISTEN LABORATORIUM KIMIA</span>
            <h3>{lang === "id" ? "Tutor K3LH, MSDS & Stoikiometri" : "K3LH, MSDS & Stoichiometry Tutor"}</h3>
          </div>
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={() => onOpenChange(false)}
            aria-label={lang === "id" ? "Tutup asisten" : "Close assistant"}
          >
            ✕
          </button>
        </div>

        <div className="ui21-ai-chips" role="group" aria-label="Pertanyaan cepat">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="keyword-chip"
              onClick={() => askQuestion(p.question)}
            >
              {lang === "id" ? p.labelId : p.labelEn}
            </button>
          ))}
        </div>

        <div className="ui21-ai-messages" aria-live="polite">
          {messages.map((m) => (
            <div
              key={m.id}
              className={"ui21-ai-msg " + (m.role === "user" ? "is-user" : "is-bot")}
            >
              {m.title && <strong className="ui21-ai-msg-title">{m.title}</strong>}
              <p>{m.body}</p>
              {m.formula && (
                <code className="ui21-ai-formula mono">{m.formula}</code>
              )}
            </div>
          ))}
          {loading && (
            <div className="ui21-ai-loader" role="status">
              <span className="mono">Menganalisis protokol K3LH & stoikiometri...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="ui21-ai-form"
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
        >
          <input
            type="text"
            className="ui21-ai-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "id"
                ? "Tanyakan prosedur K3LH, MSDS, M1V1, atau ekstraksi secang..."
                : "Ask about K3LH safety, MSDS, M1V1 dilution, or sappanwood..."
            }
          />
          <button type="submit" className="btn btn-primary btn-sm">
            {lang === "id" ? "Kirim" : "Send"}
          </button>
        </form>
      </aside>
    </div>
  );
}
