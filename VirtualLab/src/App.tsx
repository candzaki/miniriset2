import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { AnimatedGradient } from "@/components/ui/animated-gradient";
import { EliasTextScroll } from "@/components/ui/elias-text-scroll";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Section } from "@/components/Section";
import { ToastRegion } from "@/components/ToastRegion";
import { LimelightNav } from "@/components/ui21/LimelightNav";
import { AnimatedGlowingSearchBar } from "@/components/ui21/AnimatedGlowingSearchBar";
import { MessageDock } from "@/components/ui21/MessageDock";
import { AnimatedAIChat } from "@/components/ui21/AnimatedAIChat";
import { useUi } from "@/lib/store";
import { BerandaSection } from "@/sections/beranda";
import { PreLabSection } from "@/sections/prelab";
import { TeoriSection } from "@/sections/teori";
import { LabSection } from "@/sections/lab";
import { IndikatorSection } from "@/sections/indikator";
import { VideoSection } from "@/sections/video";
import { DataSection } from "@/sections/data";
import { KuisSection } from "@/sections/kuis";
import { LkpdSection } from "@/sections/lkpd";

export default function App() {
  const tabShift = useUi((s) => s.tabShift);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);

  return (
    <>
      <a href="#main" className="skip-link">
        Lewati ke konten · Skip to content
      </a>
      <ScrollProgress />
      <EliasTextScroll />
      <AnimatedGradient
        variant="green"
        speed={0.45}
        opacity={0.92}
        className="app-animated-bg print:hidden"
      />
      <AppHeader />
      <LimelightNav onOpenSearch={() => setSearchOpen(true)} />

      <main
        className="app-main"
        id="main"
        style={{ "--tab-shift": `${tabShift}px` } as React.CSSProperties}
      >
        <Section id="beranda"><BerandaSection /></Section>
        <Section id="prelab"><PreLabSection /></Section>
        <Section id="teori"><TeoriSection /></Section>
        <Section id="lab"><LabSection /></Section>
        <Section id="indikator"><IndikatorSection /></Section>
        <Section id="video"><VideoSection /></Section>
        <Section id="data"><DataSection /></Section>
        <Section id="kuis"><KuisSection /></Section>
        <Section id="lkpd"><LkpdSection /></Section>
      </main>

      <AppFooter />
      <MessageDock
        onOpenSearch={() => setSearchOpen(true)}
        onToggleAiChat={() => setAiChatOpen((v) => !v)}
        aiChatOpen={aiChatOpen}
      />
      <AnimatedGlowingSearchBar
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
      <AnimatedAIChat
        open={aiChatOpen}
        onOpenChange={setAiChatOpen}
      />
      <ToastRegion />
    </>
  );
}
