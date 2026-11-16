import { AppHeader } from "@/components/AppHeader";
import { AppNav } from "@/components/AppNav";
import { AppFooter } from "@/components/AppFooter";
import { BackgroundFX } from "@/components/BackgroundFX";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Section } from "@/components/Section";
import { ToastRegion } from "@/components/ToastRegion";
import { useUi } from "@/lib/store";
import { BerandaSection } from "@/sections/beranda";
import { TeoriSection } from "@/sections/teori";
import { LabSection } from "@/sections/lab";
import { IndikatorSection } from "@/sections/indikator";
import { VideoSection } from "@/sections/video";
import { DataSection } from "@/sections/data";
import { KuisSection } from "@/sections/kuis";
import { LkpdSection } from "@/sections/lkpd";

export default function App() {
  const tabShift = useUi((s) => s.tabShift);

  return (
    <>
      <a href="#main" className="skip-link">
        Lewati ke konten · Skip to content
      </a>
      <ScrollProgress />
      <BackgroundFX />
      <AppHeader />
      <AppNav />

      <main
        className="app-main"
        id="main"
        style={{ "--tab-shift": `${tabShift}px` } as React.CSSProperties}
      >
        <Section id="beranda"><BerandaSection /></Section>
        <Section id="teori"><TeoriSection /></Section>
        <Section id="lab"><LabSection /></Section>
        <Section id="indikator"><IndikatorSection /></Section>
        <Section id="video"><VideoSection /></Section>
        <Section id="data"><DataSection /></Section>
        <Section id="kuis"><KuisSection /></Section>
        <Section id="lkpd"><LkpdSection /></Section>
      </main>

      <AppFooter />
      <ToastRegion />
    </>
  );
}
