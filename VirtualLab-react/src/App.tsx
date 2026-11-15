import { AppHeader } from "@/components/AppHeader";
import { AppNav } from "@/components/AppNav";
import { AppFooter } from "@/components/AppFooter";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SectionHead } from "@/components/SectionHead";
import { Section } from "@/components/Section";
import { ToastRegion } from "@/components/ToastRegion";
import { EYEBROW_KEY } from "@/lib/nav-labels";
import { useUi } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

/* Placeholder sementara (M2): membuktikan shell, tema, bahasa, dan
   mounting section. Isi tiap modul menyusul di M3-M6. */
function Placeholder({
  id,
  titleKey,
  leadKey,
}: {
  id: keyof typeof EYEBROW_KEY;
  titleKey: string;
  leadKey: string;
}) {
  const { t } = useI18n();
  const eyebrow = EYEBROW_KEY[id];
  return eyebrow ? (
    <SectionHead eyebrow={eyebrow} title={titleKey} lead={leadKey} />
  ) : (
    <h2 className="section-title">{t(titleKey)}</h2>
  );
}

export default function App() {
  const tabShift = useUi((s) => s.tabShift);
  const { t } = useI18n();

  return (
    <>
      <a href="#main" className="skip-link">
        Lewati ke konten · Skip to content
      </a>
      <ScrollProgress />
      <AppHeader />
      <AppNav />

      <main
        className="app-main"
        id="main"
        style={{ "--tab-shift": `${tabShift}px` } as React.CSSProperties}
      >
        <Section id="beranda">
          <div className="hero">
            <div className="hero-content">
              <span className="hero-kicker">{t("home.kicker")}</span>
              <h2 className="hero-title">{t("home.heroTitle")}</h2>
              <p className="hero-lead">{t("home.heroLead")}</p>
            </div>
          </div>
        </Section>

        <Section id="teori">
          <Placeholder id="teori" titleKey="theory.title" leadKey="theory.lead" />
        </Section>
        <Section id="lab">
          <Placeholder id="lab" titleKey="lab.title" leadKey="lab.lead" />
        </Section>
        <Section id="indikator">
          <Placeholder id="indikator" titleKey="ind.title" leadKey="ind.lead" />
        </Section>
        <Section id="video">
          <Placeholder id="video" titleKey="vid.title" leadKey="vid.lead" />
        </Section>
        <Section id="data">
          <Placeholder id="data" titleKey="data.title" leadKey="data.lead" />
        </Section>
        <Section id="kuis">
          <Placeholder id="kuis" titleKey="quiz.title" leadKey="quiz.lead" />
        </Section>
        <Section id="lkpd">
          <Placeholder id="lkpd" titleKey="lkpd.title" leadKey="lkpd.lead" />
        </Section>
      </main>

      <AppFooter />
      <ToastRegion />
    </>
  );
}
