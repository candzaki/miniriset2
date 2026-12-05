import { useEffect, useRef, useState } from "react";
import { NAV_ICONS, NAV_ORDER, type SectionName } from "@/lib/nav-icons";
import { NAV_LABEL_KEY } from "@/lib/nav-labels";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function NavGlyph({ name }: { name: SectionName }) {
  return (
    <svg
      className="nav-ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: NAV_ICONS[name] }}
    />
  );
}

const PRIMARY_MOBILE_TABS: SectionName[] = ["beranda", "teori", "lab", "data"];

export interface LimelightNavProps {
  onOpenSearch?: () => void;
}

export function LimelightNav({ onOpenSearch }: LimelightNavProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const drawerBtnRef = useRef<HTMLButtonElement>(null);
  const section = useUi((s) => s.section);
  const leaving = useUi((s) => s.leaving);
  const goTo = useUi((s) => s.goTo);
  const { t, lang } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const nav = navRef.current;
    const ind = indRef.current;
    if (!nav || !ind) return;

    const place = () => {
      const btn = nav.querySelector<HTMLElement>('.nav-btn[aria-selected="true"]');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      ind.style.left = r.left - n.left + nav.scrollLeft + "px";
      ind.style.top = r.top - n.top + "px";
      ind.style.width = r.width + "px";
      ind.style.height = r.height + "px";
    };

    const raf = requestAnimationFrame(place);
    const onResize = () => place();
    window.addEventListener("resize", onResize);
    nav.addEventListener("scroll", place, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      nav.removeEventListener("scroll", place);
    };
  }, [section, lang, leaving]);

  useEffect(() => {
    const btn = navRef.current?.querySelector<HTMLElement>('.nav-btn[aria-selected="true"]');
    btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [section]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        drawerBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const onTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % NAV_ORDER.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + NAV_ORDER.length) % NAV_ORDER.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = NAV_ORDER.length - 1;
    else return;

    e.preventDefault();
    const targetId = NAV_ORDER[nextIdx];
    goTo(targetId);
    const btn = document.getElementById(`tab-${targetId}`);
    btn?.focus();
  };

  const selectFromDrawer = (id: SectionName) => {
    goTo(id);
    setDrawerOpen(false);
  };

  return (
    <>
      <nav
        className="app-nav-shell print:hidden"
        aria-label={t("ui.mainNav")}
      >
        <div className="limelight-nav-bar">
          <div
            ref={navRef}
            className="app-nav"
            id="app-nav"
            role="tablist"
            aria-label={t("ui.mainNav")}
          >
            <span className="nav-indicator" ref={indRef} aria-hidden="true" />
            {NAV_ORDER.map((id, idx) => {
              const isSelected = section === id;
              const modNum = String(idx + 1).padStart(2, "0");
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  className={cn("nav-btn", isSelected && "active")}
                  onClick={() => goTo(id)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                >
                  <span className="nav-mod-idx" aria-hidden="true">{modNum}</span>
                  <NavGlyph name={id} />
                  <span className="nav-btn-label">{t(NAV_LABEL_KEY[id])}</span>
                </button>
              );
            })}
          </div>

          {onOpenSearch && (
            <button
              type="button"
              className="limelight-cmd-btn"
              onClick={onOpenSearch}
              aria-label={lang === "id" ? "Cari reagen, alat gelas, atau MSDS (Command K)" : "Search reagents, glassware, or MSDS (Command K)"}
            >
              <svg className="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="limelight-cmd-text">
                {lang === "id" ? "Cari Reagen / MSDS" : "Search Reagents / MSDS"}
              </span>
              <kbd className="limelight-kbd mono">⌘K</kbd>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Dock (<760px) */}
      <div className="mobile-dock print:hidden" role="navigation" aria-label={t("ui.mainNav")}>
        {PRIMARY_MOBILE_TABS.map((id) => {
          const isSelected = section === id;
          return (
            <button
              key={id}
              type="button"
              className={cn("mobile-dock-btn", isSelected && "active")}
              aria-current={isSelected ? "page" : undefined}
              onClick={() => {
                setDrawerOpen(false);
                goTo(id);
              }}
            >
              <NavGlyph name={id} />
              <span>{t(NAV_LABEL_KEY[id])}</span>
            </button>
          );
        })}
        <button
          ref={drawerBtnRef}
          type="button"
          className={cn(
            "mobile-dock-btn mobile-dock-more",
            (!PRIMARY_MOBILE_TABS.includes(section) || drawerOpen) && "active",
          )}
          aria-expanded={drawerOpen}
          aria-controls="mobile-module-drawer"
          onClick={() => setDrawerOpen((v) => !v)}
        >
          <svg className="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          <span>{lang === "id" ? `Semua (${NAV_ORDER.length})` : `All (${NAV_ORDER.length})`}</span>
        </button>
      </div>

      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop print:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            id="mobile-module-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "id" ? "Pilih Modul Laboratorium" : "Select Laboratory Module"}
            className="mobile-drawer-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer-head">
              <div>
                <span className="label">{lang === "id" ? "INDEKS MODUL" : "MODULE INDEX"}</span>
                <h3>{lang === "id" ? "Navigasi Virtual Lab" : "Virtual Lab Navigation"}</h3>
              </div>
              <button
                type="button"
                className="mobile-drawer-close"
                aria-label={lang === "id" ? "Tutup menu" : "Close menu"}
                onClick={() => setDrawerOpen(false)}
              >
                ✕
              </button>
            </div>
            <div className="mobile-drawer-grid">
              {NAV_ORDER.map((id, idx) => {
                const isSelected = section === id;
                const modNum = String(idx + 1).padStart(2, "0");
                return (
                  <button
                    key={id}
                    type="button"
                    className={cn("mobile-drawer-item", isSelected && "active")}
                    onClick={() => selectFromDrawer(id)}
                  >
                    <div className="mobile-drawer-item-top">
                      <span className="mobile-drawer-idx">MOD-{modNum}</span>
                      <NavGlyph name={id} />
                    </div>
                    <strong className="mobile-drawer-title">{t(NAV_LABEL_KEY[id])}</strong>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
