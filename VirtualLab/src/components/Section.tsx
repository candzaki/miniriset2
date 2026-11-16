import type { ReactNode } from "react";
import { useUi } from "@/lib/store";
import type { SectionName } from "@/lib/nav-icons";
import { cn } from "@/lib/utils";

/** Semua section SELALU ter-mount — hanya kelas yang berganti.
    Ini bukan pilihan gaya: aturan cetak (lab.css, blok @media print)
    menyembunyikan .section dan memaksa #section-lkpd tampil. Kalau
    section non-aktif tidak ada di DOM, hasil cetak menjadi kosong. */
export function Section({ id, children }: { id: SectionName; children: ReactNode }) {
  const active = useUi((s) => s.section === id);
  const leaving = useUi((s) => s.leaving === id);

  return (
    <section
      id={"section-" + id}
      className={cn("section", active && "active", leaving && "leaving")}
    >
      {children}
    </section>
  );
}
