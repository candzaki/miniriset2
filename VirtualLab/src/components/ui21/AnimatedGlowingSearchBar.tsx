import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useUi } from "@/lib/store";
import type { SectionName } from "@/lib/nav-icons";

export interface SearchCatalogItem {
  id: string;
  category: "Reagen & Senyawa" | "Alat Gelas & Instrumen" | "K3LH & MSDS" | "Modul Praktikum";
  title: string;
  code: string;
  summary: string;
  section: SectionName;
  anchorId?: string;
}

const CATALOG: SearchCatalogItem[] = [
  {
    id: "reag-brazilein",
    category: "Reagen & Senyawa",
    title: "Brazilein (Kromofor Kuinoid Kayu Secang)",
    code: "C₁₆H₁₂O₅ · λmax 540 nm",
    summary: "Pigmen merah hasil oksidasi brazilin; peka terhadap suhu >70 °C dan perubahan pH.",
    section: "teori",
    anchorId: "theory-pigmen",
  },
  {
    id: "reag-brazilin",
    category: "Reagen & Senyawa",
    title: "Brazilin (Prekursor Homoisoflavonoid)",
    code: "C₁₆H₁₄O₅ · λmax 285 nm",
    summary: "Senyawa utama teras kayu secang yang hampir tak berwarna dan bersifat termolabil.",
    section: "teori",
    anchorId: "theory-pigmen",
  },
  {
    id: "reag-etanol",
    category: "Reagen & Senyawa",
    title: "Bio-etanol 50% (Green Co-Solvent)",
    code: "C₂H₅OH 50% · GHS02",
    summary: "Pelarut semipolar ramah lingkungan; wajib dipanaskan melalui penangas air tanpa api terbuka.",
    section: "lab",
  },
  {
    id: "reag-akuades",
    category: "Reagen & Senyawa",
    title: "Akuades (Air Suling Polar)",
    code: "H₂O · pH 7.0",
    summary: "Pelarut hijau utama untuk ekstraksi padat-cair kayu secang pada rasio 1:10 hingga 1:20.",
    section: "lab",
  },
  {
    id: "inst-uvvis",
    category: "Alat Gelas & Instrumen",
    title: "Spektrofotometer UV-Vis & Kuvet Kuarsa",
    code: "l = 1.0 cm · 400–700 nm",
    summary: "Mengukur absorbansi A = -log10(I/I0) pada puncak serapan 540 nm.",
    section: "lab",
  },
  {
    id: "inst-buret",
    category: "Alat Gelas & Instrumen",
    title: "Buret Kelas A 50 mL & Labu Erlenmeyer",
    code: "Toleransi ±0.05 mL",
    summary: "Instrumen titrasi netralisasi limbah asam-basa sebelum pembuangan akhir.",
    section: "beranda",
    anchorId: "k3lh-apparatus-section",
  },
  {
    id: "msds-ghs02",
    category: "K3LH & MSDS",
    title: "GHS02 Cairan Mudah Menyala (Bio-etanol)",
    code: "H225 · P210",
    summary: "Jauhkan dari percikan api; gunakan penangas air termostatik dan lemari asam.",
    section: "beranda",
    anchorId: "k3lh-msds-section",
  },
  {
    id: "msds-ghs05",
    category: "K3LH & MSDS",
    title: "GHS05 Korosif (Reagen Uji pH Asam/Basa Kuat)",
    code: "H314 · P280",
    summary: "Gunakan jas lab, kacamata pelindung, dan sarung tangan nitril; netralkan ke pH 6–8.",
    section: "indikator",
  },
  {
    id: "mod-data",
    category: "Modul Praktikum",
    title: "Tabel Data Pengamatan & Kurva K/S",
    code: "MOD-06 · CSV",
    summary: "Analisis komparatif CIE L*a*b*, Kubelka-Munk K/S, dan rekomendasi suhu optimum.",
    section: "data",
  },
  {
    id: "mod-lkpd",
    category: "Modul Praktikum",
    title: "Lembar Kerja Peserta Didik (LKPD Siap Cetak)",
    code: "MOD-08 · A4 PDF",
    summary: "Lembar kerja terintegrasi data praktikum yang siap dicetak ke PDF.",
    section: "lkpd",
  },
];

export interface AnimatedGlowingSearchBarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnimatedGlowingSearchBar({
  open,
  onOpenChange,
}: AnimatedGlowingSearchBarProps) {
  const { lang } = useI18n();
  const goTo = useUi((s) => s.goTo);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG;
    return CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSelect = (item: SearchCatalogItem) => {
    onOpenChange(false);
    goTo(item.section);
    if (item.anchorId) {
      setTimeout(() => {
        document.getElementById(item.anchorId!)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 280);
    }
  };

  if (!open) return null;

  return (
    <div
      className="ui21-cmd-backdrop print:hidden"
      onClick={() => onOpenChange(false)}
    >
      <div
        id="ui21-command-modal"
        role="dialog"
        aria-modal="true"
        aria-label={lang === "id" ? "Pencarian Cepat Reagen, Alat Gelas, dan MSDS" : "Quick Search Reagents, Glassware, and MSDS"}
        className="ui21-cmd-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui21-cmd-input-row">
          <svg className="ui21-cmd-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="ui21-cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "id"
                ? "Ketik nama reagen (brazilein, etanol), alat gelas (buret, kuvet), atau kode GHS..."
                : "Type reagent (brazilein, ethanol), glassware (burette, cuvette), or GHS code..."
            }
          />
          <button
            type="button"
            className="ui21-cmd-esc mono"
            onClick={() => onOpenChange(false)}
          >
            ESC
          </button>
        </div>

        <div className="ui21-cmd-results" role="listbox">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                className="ui21-cmd-item"
                onClick={() => handleSelect(item)}
              >
                <div className="ui21-cmd-item-top">
                  <span className="ui21-cmd-cat">{item.category}</span>
                  <span className="ui21-cmd-code mono">{item.code}</span>
                </div>
                <strong className="ui21-cmd-title">{item.title}</strong>
                <p className="ui21-cmd-desc">{item.summary}</p>
              </button>
            ))
          ) : (
            <div className="ui21-cmd-empty" role="status">
              <strong>
                {lang === "id"
                  ? `Tidak ditemukan entri untuk "${query}"`
                  : `No entries found for "${query}"`}
              </strong>
              <p>
                {lang === "id"
                  ? "Coba kata kunci: brazilein, etanol, buret, GHS02, atau UV-Vis."
                  : "Try keywords: brazilein, ethanol, burette, GHS02, or UV-Vis."}
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setQuery("")}
              >
                {lang === "id" ? "Reset Pencarian" : "Reset Search"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
