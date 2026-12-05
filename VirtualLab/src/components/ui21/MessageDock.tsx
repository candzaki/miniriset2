import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useUi } from "@/lib/store";
import { BottomNavBar, type BottomNavItem } from "@/components/ui/bottom-nav-bar";

export interface MessageDockProps {
  onOpenSearch: () => void;
  onToggleAiChat: () => void;
  aiChatOpen: boolean;
}

/**
 * MessageDock: Integrates 21st.dev @arunachalam/components/bottom-nav-bar
 * to provide spring-animated expanding pill access to Glassware Gallery,
 * MSDS CardStack, Stoichiometry Calculator, Waste Sorter, Command Search,
 * and K3LH AI Tutor.
 */
export function MessageDock({
  onOpenSearch,
  onToggleAiChat,
  aiChatOpen,
}: MessageDockProps) {
  const { lang } = useI18n();
  const goToPrelab = useUi((s) => s.goToPrelab);
  const [calcOpen, setCalcOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<string>("glassware");

  // Stoichiometry / Dilution Calculator state (M1 * V1 = M2 * V2 & pH = -log10[H+])
  const [m1, setM1] = useState(0.5);
  const [v1, setV1] = useState(10);
  const [v2, setV2] = useState(100);
  const [hConc, setHConc] = useState(0.001);

  const m2 = v2 > 0 ? (m1 * v1) / v2 : 0;
  const calcPh = hConc > 0 ? Math.max(0, Math.min(14, -Math.log10(hConc))) : 7;

  useEffect(() => {
    if (!calcOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCalcOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [calcOpen]);

  const openPrelabSubtab = (toolId: string, tab: "prosedur" | "k3lh" | "limbah") => {
    setActiveTool(toolId);
    setCalcOpen(false);
    goToPrelab(tab);
  };

  const navItems: BottomNavItem[] = [
    {
      id: "glassware",
      label: lang === "id" ? "Alat Gelas" : "Glassware",
      badge: "01",
      active: activeTool === "glassware" && !calcOpen && !aiChatOpen,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 3h6" />
          <path d="M10 3v6.5L5 19a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 19l-5-9.5V3" />
        </svg>
      ),
      onClick: () => openPrelabSubtab("glassware", "k3lh"),
    },
    {
      id: "msds",
      label: lang === "id" ? "Reagen & MSDS" : "MSDS & GHS",
      badge: "02",
      active: activeTool === "msds" && !calcOpen && !aiChatOpen,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2 2 12l10 10 10-10L12 2Z" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
      ),
      onClick: () => openPrelabSubtab("msds", "k3lh"),
    },
    {
      id: "calc",
      label: lang === "id" ? "Kalkulator M₁V₁" : "M₁V₁ Calc",
      badge: "03",
      active: calcOpen,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="12" x2="16" y2="12" />
          <line x1="8" y1="16" x2="16" y2="16" />
        </svg>
      ),
      onClick: () => {
        setActiveTool("calc");
        setCalcOpen((v) => !v);
      },
    },
    {
      id: "waste",
      label: lang === "id" ? "Pemilah Limbah" : "Waste Sorter",
      badge: "04",
      active: activeTool === "waste" && !calcOpen && !aiChatOpen,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
          <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12" />
          <path d="m14 16-3 3 3 3" />
        </svg>
      ),
      onClick: () => openPrelabSubtab("waste", "limbah"),
    },
    {
      id: "search",
      label: lang === "id" ? "Cari ⌘K" : "Search ⌘K",
      badge: "⌘K",
      active: false,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      ),
      onClick: onOpenSearch,
    },
    {
      id: "ai",
      label: lang === "id" ? "Tutor K3LH" : "K3LH Tutor",
      badge: "AI",
      active: aiChatOpen,
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v3m0 12v3M3 12h3m12 0h3" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ),
      onClick: () => {
        setActiveTool("ai");
        onToggleAiChat();
      },
    },
  ];

  return (
    <>
      <BottomNavBar
        items={navItems}
        ariaLabel={lang === "id" ? "Instrumen Cepat Laboratorium (@arunachalam BottomNavBar)" : "Quick Laboratory Instruments (@arunachalam BottomNavBar)"}
      />

      {/* Stoichiometry & Dilution Calculator Modal */}
      {calcOpen && (
        <div
          className="ui21-cmd-backdrop print:hidden"
          onClick={() => setCalcOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang === "id" ? "Kalkulator Pengenceran M1V1 dan pH" : "M1V1 Dilution and pH Calculator"}
            className="ui21-calc-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ui21-calc-head">
              <div>
                <span className="ledger-index">INSTRUMEN STOIKIOMETRI</span>
                <h3>{lang === "id" ? "Kalkulator Pengenceran (M₁V₁ = M₂V₂) & pH" : "Dilution (M₁V₁ = M₂V₂) & pH Calculator"}</h3>
              </div>
              <button
                type="button"
                className="mobile-drawer-close"
                onClick={() => setCalcOpen(false)}
                aria-label={lang === "id" ? "Tutup kalkulator" : "Close calculator"}
              >
                ✕
              </button>
            </div>

            <div className="ui21-calc-grid">
              <div className="ui21-calc-box">
                <span className="label">01 / RUMUS PENGENCERAN (M₁ · V₁ = M₂ · V₂)</span>
                <label className="ui21-calc-field">
                  <span>Konsentrasi Awal M₁ (M)</span>
                  <input
                    type="number"
                    step="0.05"
                    min="0.01"
                    value={m1}
                    onChange={(e) => setM1(Math.max(0, Number(e.target.value)))}
                  />
                </label>
                <label className="ui21-calc-field">
                  <span>Volume Awal V₁ (mL)</span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={v1}
                    onChange={(e) => setV1(Math.max(0, Number(e.target.value)))}
                  />
                </label>
                <label className="ui21-calc-field">
                  <span>Volume Akhir V₂ (mL)</span>
                  <input
                    type="number"
                    step="5"
                    min="1"
                    value={v2}
                    onChange={(e) => setV2(Math.max(1, Number(e.target.value)))}
                  />
                </label>
                <div className="ui21-calc-result">
                  <span>Konsentrasi Akhir (M₂):</span>
                  <strong className="mono">{m2.toFixed(4)} M</strong>
                </div>
              </div>

              <div className="ui21-calc-box">
                <span className="label">02 / KONVERSI KONSENTRASI [H⁺] KE pH</span>
                <label className="ui21-calc-field">
                  <span>Konsentrasi Ion [H⁺] (mol/L)</span>
                  <input
                    type="number"
                    step="0.0005"
                    min="0.0000001"
                    max="1"
                    value={hConc}
                    onChange={(e) => setHConc(Math.max(1e-14, Number(e.target.value)))}
                  />
                </label>
                <div className="ui21-calc-presets">
                  {[0.1, 0.01, 0.001, 0.0001, 0.00001].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className="keyword-chip"
                      onClick={() => setHConc(val)}
                    >
                      {val} M
                    </button>
                  ))}
                </div>
                <div className="ui21-calc-result">
                  <span>Estimasi Nilai pH (-log₁₀[H⁺]):</span>
                  <strong className="mono">pH {calcPh.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
