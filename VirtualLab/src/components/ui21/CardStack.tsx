import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface GhsCardData {
  id: string;
  ghsCode: string;
  signal: "BAHAYA / DANGER" | "PERINGATAN / WARNING";
  severity: "amber" | "rose" | "cyan" | "emerald";
  reagent: string;
  cas: string;
  titleId: string;
  titleEn: string;
  hCodes: string;
  pCodes: string;
  protocolId: string;
  protocolEn: string;
}

const GHS_CARDS: GhsCardData[] = [
  {
    id: "ghs02",
    ghsCode: "GHS02 · MUDAH MENYALA",
    signal: "PERINGATAN / WARNING",
    severity: "amber",
    reagent: "Bio-etanol 50% (C₂H₅OH · Aq)",
    cas: "CAS 64-17-5",
    titleId: "Cairan & Uap Mudah Menyala (Ko-Pelarut Ekstraksi)",
    titleEn: "Flammable Liquid & Vapor (Extraction Co-Solvent)",
    hCodes: "H225: Cairan dan uap sangat mudah menyala pada pemanasan terbuka.",
    pCodes: "P210, P233, P280: Jauhkan dari api terbuka; panaskan hanya di penangas air tertutup.",
    protocolId: "Gunakan penangas air termostatik (40–80 °C) di dalam lemari asam (fume hood) saat menggunakan bio-etanol 50%.",
    protocolEn: "Use a thermostatic water bath (40–80 °C) inside a fume hood when extracting with 50% bio-ethanol.",
  },
  {
    id: "ghs05",
    ghsCode: "GHS05 · KOROSIF",
    signal: "BAHAYA / DANGER",
    severity: "rose",
    reagent: "Larutan Uji pH Asam/Basa Kuat (HCl / NaOH / NaClO)",
    cas: "CAS 1310-73-2 / 7681-52-9",
    titleId: "Korosif pada Kulit, Mata & Logam (Uji Indikator pH)",
    titleEn: "Corrosive to Skin, Eyes & Metals (pH Indicator Assay)",
    hCodes: "H314: Menyebabkan luka bakar parah pada kulit dan kerusakan mata.",
    pCodes: "P280, P305+P351+P338: Wajib mengenakan kacamata pelindung dan sarung tangan nitril.",
    protocolId: "Jangan pernah menuangkan air ke dalam asam pekat (selalu tambahkan asam perlahan ke air) dan netralkan limbah ke pH 6–8.",
    protocolEn: "Never pour water into concentrated acid (always add acid slowly to water) and neutralize waste to pH 6–8.",
  },
  {
    id: "ghs07",
    ghsCode: "GHS07 · IRITAN TERMAL & DEBU",
    signal: "PERINGATAN / WARNING",
    severity: "amber",
    reagent: "Serbuk Simplisia Kayu Secang 40 Mesh & Uap Ekstrak",
    cas: "EC 232-512-1 (Brazilein)",
    titleId: "Debu Halus Simplisia 40 Mesh & Paparan Uap Panas",
    titleEn: "Fine 40-Mesh Plant Dust & Hot Vapor Exposure",
    hCodes: "H315, H319, H335: Debu serutan halus dapat mengiritasi saluran napas dan mata.",
    pCodes: "P261, P280: Gunakan masker partikulat saat menimbang serbuk 40 mesh dan penjepit tahan panas.",
    protocolId: "Timbang simplisia di ruang tenang tanpa hembusan angin dan gunakan penjepit saat mengangkat gelas kimia 70–80 °C.",
    protocolEn: "Weigh plant powder in a draft-free area and use heat-resistant tongs when handling 70–80 °C beakers.",
  },
  {
    id: "ghs09",
    ghsCode: "GHS09 · KEKERUHAN AKUATIK",
    signal: "PERINGATAN / WARNING",
    severity: "emerald",
    reagent: "Filtrat Pekat Ekstrak Secang & Ampas Biomassa",
    cas: "COD / Warna Tinggi",
    titleId: "Pengelolaan Filtrat Pewarna Pekat & Biomassa Bekas",
    titleEn: "Concentrated Dye Filtrate & Spent Biomass Management",
    hCodes: "Limbah pewarna pekat yang dibuang langsung menghalangi penetrasi cahaya di perairan.",
    pCodes: "P273, P501: Pisahkan ampas kayu untuk kompos organik; encerkan dan netralkan filtrat cair.",
    protocolId: "Saring ampas kayu secang ke wadah Biomassa Organik, lalu netralkan sisa larutan uji pH sebelum pembuangan.",
    protocolEn: "Filter spent sappanwood shavings into the Organic Biomass bin, then neutralize pH test solutions before disposal.",
  },
];

export function CardStack() {
  const { lang } = useI18n();
  const [activeIdx, setActiveIdx] = useState(0);

  const nextCard = () => setActiveIdx((i) => (i + 1) % GHS_CARDS.length);
  const prevCard = () =>
    setActiveIdx((i) => (i - 1 + GHS_CARDS.length) % GHS_CARDS.length);

  const current = GHS_CARDS[activeIdx];

  return (
    <div id="k3lh-msds-section" className="ui21-cardstack-wrap">
      <div className="ui21-cardstack-head">
        <div>
          <span className="ledger-index">K3LH & MSDS · GHS HAZARD STACK</span>
          <h3>
            {lang === "id"
              ? "Lembar Data Keselamatan (MSDS) & Piktogram GHS"
              : "Material Safety Data Sheets (MSDS) & GHS Pictograms"}
          </h3>
        </div>
        <div className="ui21-cardstack-controls">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={prevCard}
            aria-label={lang === "id" ? "Kartu MSDS sebelumnya" : "Previous MSDS card"}
          >
            ← {lang === "id" ? "Sebelumnya" : "Prev"}
          </button>
          <span className="ui21-stack-counter mono">
            0{activeIdx + 1} / 0{GHS_CARDS.length}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={nextCard}
            aria-label={lang === "id" ? "Kartu MSDS berikutnya" : "Next MSDS card"}
          >
            {lang === "id" ? "Berikutnya" : "Next"} →
          </button>
        </div>
      </div>

      {/* Selector Tabs for all 4 GHS sheets */}
      <div className="ui21-ghs-pills" role="tablist" aria-label="GHS Sheets">
        {GHS_CARDS.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIdx}
            className={cn("ui21-ghs-pill", idx === activeIdx && "active")}
            onClick={() => setActiveIdx(idx)}
          >
            <span className="mono">{c.id.toUpperCase()}</span>
            <span>{c.reagent.split("(")[0].trim()}</span>
          </button>
        ))}
      </div>

      {/* Stacked Card Deck */}
      <article
        className={cn("ui21-msds-card", `severity-${current.severity}`)}
        aria-live="polite"
      >
        <div className="ui21-msds-top">
          <div className="ui21-ghs-diamond" aria-hidden="true">
            <span className="mono">{current.id.toUpperCase()}</span>
          </div>
          <div className="ui21-msds-meta">
            <div className="ui21-msds-badges">
              <span className="ui21-msds-code mono">{current.ghsCode}</span>
              <span className="ui21-msds-cas mono">{current.cas}</span>
              <span className="ui21-msds-signal mono">{current.signal}</span>
            </div>
            <h4>{lang === "id" ? current.titleId : current.titleEn}</h4>
            <p className="ui21-msds-reagent">{current.reagent}</p>
          </div>
        </div>

        <div className="ui21-msds-grid">
          <div className="ui21-msds-cell">
            <span className="label">PERNYATAAN BAHAYA (H-STATEMENTS)</span>
            <p className="mono">{current.hCodes}</p>
          </div>
          <div className="ui21-msds-cell">
            <span className="label">TINDAKAN PENCEGAHAN (P-STATEMENTS)</span>
            <p className="mono">{current.pCodes}</p>
          </div>
        </div>

        <div className="ui21-msds-protocol">
          <span className="label">PROTOKOL K3LH LABORATORIUM</span>
          <p>{lang === "id" ? current.protocolId : current.protocolEn}</p>
        </div>
      </article>
    </div>
  );
}
