import { NAV_ORDER } from "@/lib/nav-icons";
import { NAV_LABEL_KEY } from "@/lib/nav-labels";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { scrollToTop } from "@/lib/scroll";
import { Icon } from "@/components/Icon";

export function AppFooter() {
  const { t } = useI18n();
  const goTo = useUi((s) => s.goTo);

  return (
    <footer className="app-footer">
      <div className="footer-inner footer-grid">
        <div className="footer-brand">
          <span className="footer-mark" aria-hidden="true">
            <Icon name="flask" />
          </span>
          <p>{t("footer.line1")}</p>
          <p className="footer-note">{t("footer.line2")}</p>
        </div>

        <nav className="footer-nav" aria-label={t("ui.mainNav")}>
          <h4>{t("footer.sitemap")}</h4>
          <ul>
            {NAV_ORDER.map((id) => (
              <li key={id}>
                <button className="footer-link" type="button" onClick={() => goTo(id)}>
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
    </footer>
  );
}
