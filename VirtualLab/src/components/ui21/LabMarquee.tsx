import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface GreenPrinciple {
  num: string;
  titleId: string;
  titleEn: string;
  appId: string;
  appEn: string;
}

const PRINCIPLES: GreenPrinciple[] = [
  { num: "01", titleId: "Pencegahan Limbah", titleEn: "Waste Prevention", appId: "Skala mikro 2 g simplisia meminimalkan volume residu.", appEn: "2 g microscale minimizes residue volume." },
  { num: "02", titleId: "Ekonomi Atom", titleEn: "Atom Economy", appId: "Oksidasi langsung brazilin menjadi brazilein tanpa reagen tambahan.", appEn: "Direct oxidation of brazilin to brazilein without auxiliary reagents." },
  { num: "03", titleId: "Sintesis Lebih Aman", titleEn: "Less Hazardous Synthesis", appId: "Bebas logam berat mordan beracun (Cr/Cu).", appEn: "Free of toxic heavy-metal mordants (Cr/Cu)." },
  { num: "04", titleId: "Desain Bahan Kimia Aman", titleEn: "Designing Safer Chemicals", appId: "Pigmen homoisoflavonoid alami bersifat biokompatibel.", appEn: "Natural homoisoflavonoid pigment is biocompatible." },
  { num: "05", titleId: "Pelarut & Media Aman", titleEn: "Safer Solvents & Auxiliaries", appId: "Menggunakan akuades (H₂O) & bio-etanol 50%.", appEn: "Uses distilled water (H₂O) & 50% bio-ethanol." },
  { num: "06", titleId: "Efisiensi Energi", titleEn: "Design for Energy Efficiency", appId: "Suhu optimum 60–70 °C selama 30 menit (tanpa refluks mendidih lama).", appEn: "Optimum 60–70 °C for 30 min (no prolonged boiling reflux)." },
  { num: "07", titleId: "Bahan Baku Terbarukan", titleEn: "Renewable Feedstocks", appId: "Teras kayu secang (Caesalpinia sappan L.) hasil budidaya lokal.", appEn: "Locally cultivated sappanwood (Caesalpinia sappan L.) heartwood." },
  { num: "08", titleId: "Kurangi Derivatisasi", titleEn: "Reduce Derivatives", appId: "Ekstraksi padat-cair langsung tanpa gugus pelindung.", appEn: "Direct solid-liquid extraction without blocking groups." },
  { num: "09", titleId: "Katalisis", titleEn: "Catalysis", appId: "Oksidasi terfasilitasi oksigen terlarut dan energi termal terukur.", appEn: "Oxidation facilitated by dissolved oxygen and controlled thermal energy." },
  { num: "10", titleId: "Desain untuk Degradasi", titleEn: "Design for Degradation", appId: "Ampas kayu dan pigmen alami mudah terurai secara hayati.", appEn: "Spent wood and natural pigment are readily biodegradable." },
  { num: "11", titleId: "Analisis Real-Time", titleEn: "Real-Time Analysis", appId: "Pemantauan langsung UV-Vis 540 nm dan kolorimetri CIE L*a*b*.", appEn: "Direct UV-Vis 540 nm and CIE L*a*b* colorimetric monitoring." },
  { num: "12", titleId: "Kimia Secara Inheren Aman", titleEn: "Inherently Safer Chemistry", appId: "Pemanasan penangas air tertutup mencegah risiko nyala uap.", appEn: "Closed water-bath heating prevents vapor ignition hazards." },
];

/**
 * LabMarquee: Adapted per R-19 (zero endless autonomous loop) into an
 * interactive 12 Principles of Green Chemistry index rail with user selection.
 */
export function LabMarquee() {
  const { lang } = useI18n();
  const [selected, setSelected] = useState(0);
  const current = PRINCIPLES[selected];

  return (
    <section
      className="ui21-principles-strip print:hidden"
      aria-label={lang === "id" ? "12 Prinsip Green Chemistry" : "12 Principles of Green Chemistry"}
    >
      <div className="ui21-principles-head">
        <span className="ledger-index">
          12 PRINSIP GREEN CHEMISTRY (ANASTAS & WARNER)
        </span>
        <span className="mono ui21-principles-active">
          #{current.num} {lang === "id" ? current.titleId : current.titleEn}:{" "}
          <strong>{lang === "id" ? current.appId : current.appEn}</strong>
        </span>
      </div>

      <div className="ui21-principles-rail" role="tablist">
        {PRINCIPLES.map((p, idx) => (
          <button
            key={p.num}
            type="button"
            role="tab"
            aria-selected={idx === selected}
            className={cn("ui21-principle-chip", idx === selected && "active")}
            onClick={() => setSelected(idx)}
          >
            <span className="mono">#{p.num}</span>
            <span>{lang === "id" ? p.titleId : p.titleEn}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
