import { useRef } from "react";
import { flushSync } from "react-dom";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/hooks";
import { Icon } from "@/components/Icon";
import {
  setThemeOrigin,
  withDipSwap,
  withViewTransition,
} from "@/lib/view-transition";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M19 8h10M21 8v9.5L13.6 33a4.5 4.5 0 0 0 4 6.6h12.8a4.5 4.5 0 0 0 4-6.6L27 17.5V8"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d="M16.6 30.5h14.8" stroke="currentColor" strokeWidth={2} />
        <circle cx={21} cy={35} r={2} fill="currentColor" opacity={0.7} />
        <circle cx={27.5} cy={37.5} r={1.4} fill="currentColor" opacity={0.55} />
      </svg>
    </span>
  );
}

export function AppHeader() {
  const { t } = useI18n();
  const theme = useUi((s) => s.theme);
  const lang = useUi((s) => s.lang);
  const setTheme = useUi((s) => s.setTheme);
  const setLang = useUi((s) => s.setLang);
  const reduce = useReducedMotion();
  const themeBtn = useRef<HTMLButtonElement>(null);
  const langBtn = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);

  const onTheme = () => {
    if (busy.current || !themeBtn.current) return;
    const next = theme === "dark" ? "light" : "dark";
    if (reduce) {
      setTheme(next);
      return;
    }
    busy.current = true;
    setThemeOrigin(themeBtn.current);
    // Tema baru menyapu sebagai lingkaran dari tombol tema.
    withViewTransition("theme-transition", () => {
      // flushSync: DOM harus berubah di dalam snapshot, bukan setelahnya.
      flushSync(() => setTheme(next));
    }).finally(() => {
      busy.current = false;
    });
  };

  const onLang = () => {
    if (busy.current) return;
    const next = lang === "id" ? "en" : "id";
    if (reduce) {
      setLang(next);
      return;
    }
    busy.current = true;
    // Snapshot lama tetap terlihat selama DOM ditukar → tanpa kedip.
    // Browser tanpa View Transitions: redup lembut, tukar di tengah, pulih.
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
          <BrandMark />
          <div className="brand-text">
            <span className="brand-kicker">{t("app.kicker")}</span>
            <h1>{t("app.title")}</h1>
            <p className="subtitle">{t("app.subtitle")}</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            ref={themeBtn}
            type="button"
            className="icon-btn"
            aria-label={t("ui.themeToggle")}
            title={t("ui.themeToggle")}
            onClick={onTheme}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} className="theme-ico" />
          </button>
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
