import { useRef } from "react";
import { flushSync } from "react-dom";
import { useUi, useLabData } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/hooks";
import { SunMoonThemeToggle } from "@/components/ui/sun-moon-theme-toggle";
import { HuggoBadge } from "@/components/ui/huggo-tape-template";
import {
  withDipSwap,
  withViewTransition,
} from "@/lib/view-transition";

export function AppHeader() {
  const { t, lang } = useI18n();
  const theme = useUi((s) => s.theme);
  const goTo = useUi((s) => s.goTo);
  const setTheme = useUi((s) => s.setTheme);
  const setLang = useUi((s) => s.setLang);
  const savedCount = useLabData((s) => s.rows.length);
  const reduce = useReducedMotion();
  const langBtn = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);

  const onLang = () => {
    if (busy.current) return;
    const next = lang === "id" ? "en" : "id";
    if (reduce) {
      setLang(next);
      return;
    }
    busy.current = true;
    withViewTransition(
      "lang-transition",
      () => flushSync(() => setLang(next)),
      () => withDipSwap(() => setLang(next)),
    ).finally(() => {
      busy.current = false;
    });
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <button
            type="button"
            className="brand-sticker-btn"
            onClick={() => goTo("beranda")}
            aria-label={lang === "id" ? "Ke Beranda Virtual Lab Secang" : "Go to Secang Virtual Lab Home"}
          >
            <HuggoBadge size={52} brand="SECANG" />
          </button>
          <div className="brand-text">
            <div className="brand-meta-row">
              <span className="brand-kicker">{t("app.kicker")}</span>
              <span className="brand-spec-code" aria-hidden="true">C₁₆H₁₂O₅ · λ 540 nm</span>
              <span className="brand-roll-chip" aria-hidden="true">
                <span className="brand-roll-mini">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" fill="#c9f227" stroke="#3b1d0a" strokeWidth="2" />
                    <circle cx="10" cy="10" r="3" fill="#fffaf0" stroke="#3b1d0a" strokeWidth="1.5" />
                  </svg>
                </span>
                <span>SECANG LAB</span>
              </span>
            </div>
            <h1>{t("app.title")}</h1>
            <p className="subtitle">{t("app.subtitle")}</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="header-telemetry-pill"
            onClick={() => goTo("data")}
            title={lang === "id" ? "Buka tabel data pengamatan" : "Open observation data table"}
          >
            <span className="telemetry-key">{lang === "id" ? "LOG DATA" : "DATA LOG"}</span>
            <strong className="telemetry-val">{savedCount}</strong>
          </button>

          <SunMoonThemeToggle
            theme={theme}
            onThemeChange={(next) => setTheme(next)}
            storageKey="vl-secang-theme"
            size={42}
            duration={700}
            sky={true}
            title={t("ui.themeToggle")}
            aria-label={t("ui.themeToggle")}
          />

          <button
            ref={langBtn}
            type="button"
            className="icon-btn lang-toggle"
            aria-label={t("ui.langToggle")}
            title={t("ui.langToggle")}
            onClick={onLang}
          >
            <span className={"lang-id" + (lang === "id" ? " active" : "")}>ID</span>
            <span className="lang-divider">/</span>
            <span className={"lang-en" + (lang === "en" ? " active" : "")}>EN</span>
          </button>
        </div>
      </div>
    </header>
  );
}
