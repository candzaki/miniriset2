import { useEffect, useRef } from "react";
import { NAV_ICONS, NAV_ORDER, type SectionName } from "@/lib/nav-icons";
import { NAV_LABEL_KEY } from "@/lib/nav-labels";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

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

export function AppNav() {
  const navRef = useRef<HTMLElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const section = useUi((s) => s.section);
  const leaving = useUi((s) => s.leaving);
  const goTo = useUi((s) => s.goTo);
  const { t, lang } = useI18n();

  /* Indikator digeser oleh pengukuran, bukan CSS — sama seperti vanilla,
     karena label berubah lebar saat bahasa berganti dan nav bisa di-scroll. */
  useEffect(() => {
    const nav = navRef.current;
    const ind = indRef.current;
    if (!nav || !ind) return;

    const place = () => {
      const btn = nav.querySelector<HTMLElement>(".nav-btn.active");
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

  /* Tab aktif dibawa ke pandangan saat layout sempit. */
  useEffect(() => {
    const btn = navRef.current?.querySelector<HTMLElement>(".nav-btn.active");
    btn?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [section]);

  return (
    <nav
      ref={navRef}
      className="app-nav"
      id="app-nav"
      aria-label={t("ui.mainNav")}
      role="tablist"
    >
      <span className="nav-indicator" ref={indRef} aria-hidden="true" />
      {NAV_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={section === id}
          aria-controls={`section-${id}`}
          className={"nav-btn" + (section === id ? " active" : "")}
          onClick={() => goTo(id)}
        >
          <NavGlyph name={id} />
          <span>{t(NAV_LABEL_KEY[id])}</span>
        </button>
      ))}
    </nav>
  );
}
