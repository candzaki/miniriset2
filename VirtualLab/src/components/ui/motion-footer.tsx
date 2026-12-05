"use client";

import { NAV_ORDER } from "@/lib/nav-icons";
import { NAV_LABEL_KEY } from "@/lib/nav-labels";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { scrollToTop } from "@/lib/scroll";
import { Icon } from "@/components/Icon";
import { HuggoBadge } from "@/components/ui/huggo-tape-template";

const FOOTER_WORD = ["S", "E", "C", "A", "N", "G"] as const;
const FOOTER_DUCT_ANGLES = [-10, 12, -7, 11, -13, 9];

export function MotionFooter() {
  const { t, lang } = useI18n();
  const goTo = useUi((s) => s.goTo);

  return (
    <footer className="app-footer ui21-motion-footer">
      <div className="footer-duct-seam print:hidden" aria-hidden="true" />

      <div className="ui21-mfooter-ticker print:hidden">
        <div className="ui21-mfooter-status-pill">
          <span className="ui21-mfooter-dot" aria-hidden="true" />
          <span className="mono">
            {lang === "id"
              ? "STATUS LAB: AKTIF · SPEKTROFOTOMETER UV-VIS 540 NM TERKALIBRASI"
              : "LAB STATUS: ONLINE · UV-VIS 540 NM SPECTROPHOTOMETER CALIBRATED"}
          </span>
        </div>
        <div className="ui21-mfooter-QuickActions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => goTo("lab")}
          >
            {lang === "id" ? "Buka Simulasi Lab" : "Launch Lab Simulation"}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => goTo("lkpd")}
          >
            {lang === "id" ? "Cetak LKPD" : "Print Worksheet"}
          </button>
        </div>
      </div>

      <div className="footer-inner">
        <div className="footer-colophon">
          <div className="footer-brand-block">
            <div className="footer-brand">
              <span className="footer-mark" aria-hidden="true">
                <HuggoBadge size={48} brand="SECANG" />
              </span>
              <div>
                <span className="label">
                  {lang === "id" ? "DOKUMENTASI LABORATORIUM" : "LABORATORY MONOGRAPH"}
                </span>
                <p className="footer-title">{t("footer.line1")}</p>
              </div>
            </div>
            <p className="footer-note">{t("footer.line2")}</p>
            <div className="footer-spec-strip">
              <span>Caesalpinia sappan L.</span>
              <span>CIE L*a*b*</span>
              <span>Kubelka-Munk K/S</span>
              <span>PubChem CID 6453902</span>
            </div>
          </div>

          <nav className="footer-nav" aria-label={t("ui.mainNav")}>
            <h4>{t("footer.sitemap")}</h4>
            <ul>
              {NAV_ORDER.map((id, idx) => (
                <li key={id}>
                  <button className="footer-link" type="button" onClick={() => goTo(id)}>
                    <span className="footer-link-idx">{String(idx + 1).padStart(2, "0")}</span>
                    <span>{t(NAV_LABEL_KEY[id])}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-meta">
            <h4>{t("footer.creditsTitle")}</h4>
            <p>{t("footer.license")}</p>
            <p className="footer-version">{t("footer.version")}</p>
            <button className="footer-top" type="button" onClick={scrollToTop}>
              <span>{t("footer.top")}</span>
              <Icon name="arrow-up" className="btn-ico" />
            </button>
          </div>
        </div>

        <div className="footer-wordmark-banner print:hidden" aria-hidden="true">
          {FOOTER_WORD.map((ch, idx) => (
            <span key={idx} className="footer-word-letter">
              <span className="footer-word-glyph">{ch}</span>
              <span
                className="footer-word-duct"
                style={{ transform: `translate(-50%, -50%) rotate(${FOOTER_DUCT_ANGLES[idx]}deg)` }}
              />
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
