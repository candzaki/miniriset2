import type { ReactNode } from "react";
import { useUi } from "@/lib/store";
import type { SectionName } from "@/lib/nav-icons";
import { FloatingLayerDeck } from "@/components/ui21/FloatingLayerDeck";
import { cn } from "@/lib/utils";

const SECTION_CODES: Record<SectionName, string> = {
  beranda: "01 // BERANDA & RINGKASAN",
  prelab: "02 // PRE-LAB, K3LH & ALAT",
  teori: "03 // DASAR TEORI & KROMOFOR",
  lab: "04 // SIMULASI EKSTRAKSI UV-VIS",
  indikator: "05 // INDIKATOR pH ALAMI",
  video: "06 // VIDEO & MOLEKUL 3D",
  data: "07 // DATA & GRAFIK ANALISIS",
  kuis: "08 // KUIS EVALUASI",
  lkpd: "09 // E-LKM & LKPD INTERAKTIF",
};

/** Semua section SELALU ter-mount — hanya kelas yang berganti.
    Ini bukan pilihan gaya: aturan cetak (lab.css, blok @media print)
    menyembunyikan .section dan memaksa #section-lkpd tampil. */
export function Section({ id, children }: { id: SectionName; children: ReactNode }) {
  const active = useUi((s) => s.section === id);
  const leaving = useUi((s) => s.leaving === id);

  return (
    <section
      id={"section-" + id}
      className={cn("section", active && "active", leaving && "leaving")}
    >
      <FloatingLayerDeck sectionCode={SECTION_CODES[id]}>
        {children}
      </FloatingLayerDeck>
    </section>
  );
}
