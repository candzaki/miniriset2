import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { showToast } from "@/lib/store";
import { SpotlightCard } from "@/components/ui21/SpotlightCard";
import { SafetyToastsAndAlerts, type SafetyAlertItem } from "@/components/ui21/SafetyToastsAndAlerts";
import { cn } from "@/lib/utils";

type WasteBin = "organik" | "anorganik" | "b3";

interface WasteSample {
  id: string;
  nameId: string;
  nameEn: string;
  correctBin: WasteBin;
  reasonId: string;
  reasonEn: string;
}

const WASTE_SAMPLES: WasteSample[] = [
  {
    id: "ampas-secang",
    nameId: "Ampas Serutan Kayu Secang 40 Mesh",
    nameEn: "Spent 40-Mesh Sappanwood Shavings",
    correctBin: "organik",
    reasonId: "Biomassa lignoselulosa bebas logam berat; dapat dikomposkan menjadi pupuk organik.",
    reasonEn: "Heavy-metal-free lignocellulosic biomass; suitable for organic composting.",
  },
  {
    id: "filtrat-netral",
    nameId: "Filtrat Ekstrak Air Secang yang Telah Dinetralkan (pH 7,0)",
    nameEn: "Neutralized Aqueous Sappanwood Filtrate (pH 7.0)",
    correctBin: "anorganik",
    reasonId: "Larutan berair netral bebas pelarut halogen yang telah diencerkan sesuai baku mutu.",
    reasonEn: "Neutral aqueous solution free of halogenated solvents, diluted to safe discharge limits.",
  },
  {
    id: "sisa-pemutih",
    nameId: "Sisa Larutan Uji Pemutih Pekat (NaClO, pH 12,5)",
    nameEn: "Concentrated Bleach Assay Residue (NaClO, pH 12.5)",
    correctBin: "b3",
    reasonId: "Basa kuat dan oksidator reaktif; wajib ditampung di jeriken Limbah B3 Basa/Oksidator.",
    reasonEn: "Strong base and reactive oxidizer; must be collected in labeled Hazmat B3 Alkaline containers.",
  },
  {
    id: "kertas-saring",
    nameId: "Kertas Saring Selulosa Bekas Penyaringan Akuades",
    nameEn: "Cellulose Filter Paper from Aqueous Filtration",
    correctBin: "organik",
    reasonId: "Selulosa murni yang hanya terpapar ekstrak air kayu secang; masuk kategori limbah organik padat.",
    reasonEn: "Pure cellulose exposed only to aqueous sappanwood extract; classified as solid organic waste.",
  },
];

export function LabControlsAndCharts() {
  const { lang } = useI18n();

  // Safety interlock toggles
  const [apdOn, setApdOn] = useState(true);
  const [fumeHoodOn, setFumeHoodOn] = useState(true);
  const [stirrerOn, setStirrerOn] = useState(true);

  // Neutralization Titration state (25 mL of 0.10 M Acid titrated with NaOH)
  const [titrantVol, setTitrantVol] = useState(25);
  const [titrantMolarity, setTitrantMolarity] = useState(0.1);

  // Waste sorting state
  const [assignedBins, setAssignedBins] = useState<Record<string, WasteBin>>({
    "ampas-secang": "organik",
    "filtrat-netral": "anorganik",
  });

  // Compute titration pH (25 mL of 0.10 M monoprotic acid + V mL of M NaOH)
  const currentPh = useMemo(() => {
    const nAcid = 0.025 * 0.1; // 0.0025 mol
    const nBase = (titrantVol / 1000) * titrantMolarity;
    const totalVol = 0.025 + titrantVol / 1000;
    const diff = nAcid - nBase;
    if (Math.abs(diff) < 1e-5) return 7.0;
    if (diff > 0) {
      const h = diff / totalVol;
      return Math.max(1.0, Math.min(6.9, -Math.log10(h)));
    }
    const oh = -diff / totalVol;
    const poh = -Math.log10(oh);
    return Math.max(7.1, Math.min(13.2, 14 - poh));
  }, [titrantVol, titrantMolarity]);

  // Generate SVG polyline points for titration curve (0 to 50 mL)
  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let v = 0; v <= 50; v += 1) {
      const nAcid = 0.025 * 0.1;
      const nBase = (v / 1000) * titrantMolarity;
      const totalV = 0.025 + v / 1000;
      const d = nAcid - nBase;
      let phVal = 7.0;
      if (Math.abs(d) >= 1e-5) {
        if (d > 0) phVal = Math.max(1, Math.min(6.95, -Math.log10(d / totalV)));
        else phVal = Math.max(7.05, Math.min(13.2, 14 - -Math.log10(-d / totalV)));
      }
      const x = 44 + (v / 50) * 390;
      const y = 180 - ((phVal - 1) / 13) * 150;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [titrantMolarity]);

  const markerX = 44 + (titrantVol / 50) * 390;
  const markerY = 180 - ((currentPh - 1) / 13) * 150;
  const isNeutralSafe = currentPh >= 6.5 && currentPh <= 7.8;

  // Compute K3LH Readiness & Waste Classification scores
  const k3lhScore = (apdOn ? 45 : 0) + (fumeHoodOn ? 35 : 0) + (stirrerOn ? 20 : 0);
  const correctWasteCount = WASTE_SAMPLES.filter(
    (w) => assignedBins[w.id] === w.correctBin,
  ).length;

  // Build active safety alerts
  const alerts: SafetyAlertItem[] = [];
  if (!apdOn) {
    alerts.push({
      id: "no-apd",
      severity: "rose",
      code: "INTERLOCK K3LH · P280",
      message:
        lang === "id"
          ? "APD Lengkap belum aktif! Kenakan jas lab, kacamata pelindung, dan sarung tangan nitril sebelum menangani larutan asam/basa."
          : "Full PPE is inactive! Wear lab coat, safety goggles, and nitrile gloves before handling acid/base solutions.",
    });
  }
  if (!fumeHoodOn) {
    alerts.push({
      id: "no-hood",
      severity: "amber",
      code: "VENTILASI · GHS02",
      message:
        lang === "id"
          ? "Lemari Asam (Fume Hood) mati. Aktifkan ventilasi saat memanaskan ko-pelarut bio-etanol 50% pada suhu 60–80 °C."
          : "Fume Hood is off. Activate ventilation when heating 50% bio-ethanol co-solvent at 60–80 °C.",
    });
  }
  if (!isNeutralSafe) {
    alerts.push({
      id: "ph-out",
      severity: "amber",
      code: `LIMBAH pH ${currentPh.toFixed(1)}`,
      message:
        lang === "id"
          ? `Larutan limbah masih bersifat ${currentPh < 6.5 ? "asam" : "basa"} (pH ${currentPh.toFixed(2)}). Sesuaikan volume titran NaOH hingga mencapai zona aman pH 6,5–7,5.`
          : `Waste solution is still ${currentPh < 6.5 ? "acidic" : "basic"} (pH ${currentPh.toFixed(2)}). Adjust NaOH titrant volume to reach the safe pH 6.5–7.5 zone.`,
    });
  }

  const handleAssignBin = (sample: WasteSample, bin: WasteBin) => {
    setAssignedBins((prev) => ({ ...prev, [sample.id]: bin }));
    if (bin === sample.correctBin) {
      showToast(
        lang === "id"
          ? `Tepat: ${sample.nameId} masuk wadah ${bin.toUpperCase()}.`
          : `Correct: ${sample.nameEn} sorted into ${bin.toUpperCase()}.`,
        "success",
      );
    } else {
      showToast(
        lang === "id"
          ? `Kurang tepat: periksa sifat kimia ${sample.nameId}.`
          : `Incorrect bin: check chemical properties of ${sample.nameEn}.`,
        "warn",
      );
    }
  };

  return (
    <section id="k3lh-workbench" className="ui21-workbench-section">
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">
            {lang === "id"
              ? "SIMULATOR PRE-LAB · K3LH & MANAJEMEN LIMBAH"
              : "PRE-LAB SIMULATOR · SAFETY & WASTE MANAGEMENT"}
          </span>
          <span className="section-meta-badge mono">
            K3LH {k3lhScore}% · LIMBAH {correctWasteCount}/{WASTE_SAMPLES.length}
          </span>
        </div>
        <h3 className="section-title">
          {lang === "id"
            ? "Meja Kerja K3LH, Titrasi Netralisasi & Pemilah Limbah"
            : "Safety Interlocks, Neutralization Titration & Waste Sorter"}
        </h3>
        <p className="section-lead">
          {lang === "id"
            ? "Verifikasi alat pelindung diri (APD), simulasikan kurva titrasi netralisasi limbah asam-basa hingga pH aman (6,5–7,5), dan klasifikasikan residu praktikum."
            : "Verify personal protective equipment (PPE), simulate the acid-base waste neutralization curve to safe pH (6.5–7.5), and classify practicum residues."}
        </p>
      </div>

      {/* 3 Telemetry Spotlight Cards */}
      <div className="ui21-spotlight-grid">
        <SpotlightCard registerCode="METRIK 01 · KESIAPAN K3LH">
          <strong className="ui21-spot-val mono">{k3lhScore}%</strong>
          <span className="ui21-spot-label">
            {lang === "id" ? "Status Interlock APD & Ventilasi" : "PPE & Ventilation Interlock Status"}
          </span>
          <p className="ui21-spot-note">
            {k3lhScore === 100
              ? lang === "id" ? "Seluruh protokol keselamatan aktif." : "All safety interlocks active."
              : lang === "id" ? "Aktifkan seluruh sakelar APD di bawah." : "Enable all PPE switches below."}
          </p>
        </SpotlightCard>

        <SpotlightCard registerCode="METRIK 02 · NETRALISASI LIMBAH">
          <strong className="ui21-spot-val mono">pH {currentPh.toFixed(2)}</strong>
          <span className="ui21-spot-label">
            {isNeutralSafe
              ? lang === "id" ? "✓ Zona Aman Buangan (pH 6,5–7,5)" : "✓ Safe Discharge Zone (pH 6.5–7.5)"
              : lang === "id" ? "Perlu Penyesuaian Volume Titran" : "Requires Titrant Volume Adjustment"}
          </span>
          <p className="ui21-spot-note">
            25 mL Asam 0,10 M + {titrantVol} mL NaOH {titrantMolarity.toFixed(2)} M
          </p>
        </SpotlightCard>

        <SpotlightCard registerCode="METRIK 03 · KLASIFIKASI LIMBAH">
          <strong className="ui21-spot-val mono">
            {correctWasteCount} / {WASTE_SAMPLES.length}
          </strong>
          <span className="ui21-spot-label">
            {lang === "id" ? "Residu Terklasifikasi Tepat" : "Correctly Classified Residues"}
          </span>
          <p className="ui21-spot-note">
            {lang === "id" ? "Organik · Anorganik Netral · B3 Terlabel" : "Organic · Neutral Inorganic · Labeled Hazmat"}
          </p>
        </SpotlightCard>
      </div>

      <SafetyToastsAndAlerts alerts={alerts} />

      <div className="ui21-workbench-grid">
        {/* Left: Safety Interlock Toggles & Titration Controls */}
        <div className="panel ui21-wb-panel">
          <span className="ledger-index">01 · INTERLOCK KESELAMATAN & TITRASI</span>
          <h4>
            {lang === "id"
              ? "Kontrol APD & Simulator Netralisasi Limbah"
              : "PPE Controls & Waste Neutralization Simulator"}
          </h4>

          <div className="ui21-toggle-list" role="group" aria-label="Sakelar K3LH">
            <label className="ui21-toggle-row">
              <input
                type="checkbox"
                checked={apdOn}
                onChange={(e) => setApdOn(e.target.checked)}
              />
              <div>
                <strong>{lang === "id" ? "APD Lengkap (Jas Lab, Kacamata, Nitril)" : "Full PPE (Lab Coat, Goggles, Nitrile)"}</strong>
                <small>{lang === "id" ? "Wajib untuk seluruh tahapan ekstraksi & uji pH" : "Mandatory for all extraction & pH assay stages"}</small>
              </div>
            </label>

            <label className="ui21-toggle-row">
              <input
                type="checkbox"
                checked={fumeHoodOn}
                onChange={(e) => setFumeHoodOn(e.target.checked)}
              />
              <div>
                <strong>{lang === "id" ? "Lemari Asam / Ventilasi (Fume Hood)" : "Fume Hood Ventilation"}</strong>
                <small>{lang === "id" ? "Mencegah akumulasi uap bio-etanol pada 60–80 °C" : "Prevents bio-ethanol vapor buildup at 60–80 °C"}</small>
              </div>
            </label>

            <label className="ui21-toggle-row">
              <input
                type="checkbox"
                checked={stirrerOn}
                onChange={(e) => setStirrerOn(e.target.checked)}
              />
              <div>
                <strong>{lang === "id" ? "Pengaduk Magnetik Konstan (150 rpm)" : "Constant Magnetic Stirrer (150 rpm)"}</strong>
                <small>{lang === "id" ? "Menjaga homogenitas suhu dan laju difusi" : "Maintains thermal homogeneity and diffusion rate"}</small>
              </div>
            </label>
          </div>

          <div className="control-group">
            <div className="control-head">
              <label htmlFor="titrant-vol-slider">
                {lang === "id" ? "Volume Titran NaOH (mL)" : "NaOH Titrant Volume (mL)"}
              </label>
              <span className="control-badge mono">{titrantVol} mL</span>
            </div>
            <input
              id="titrant-vol-slider"
              type="range"
              min="0"
              max="50"
              step="1"
              value={titrantVol}
              onChange={(e) => setTitrantVol(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <div className="control-head">
              <label htmlFor="titrant-mol-slider">
                {lang === "id" ? "Molaritas Titran NaOH (M)" : "NaOH Titrant Molarity (M)"}
              </label>
              <span className="control-badge mono">{titrantMolarity.toFixed(2)} M</span>
            </div>
            <input
              id="titrant-mol-slider"
              type="range"
              min="0.05"
              max="0.20"
              step="0.05"
              value={titrantMolarity}
              onChange={(e) => setTitrantMolarity(Number(e.target.value))}
            />
          </div>

          {/* Live SVG Acid-Base Titration Curve */}
          <div className="ui21-titration-chart-box">
            <div className="ui21-titration-head">
              <span className="mono">KURVA TITRASI NETRALISASI (pH vs Volume NaOH)</span>
              <strong className="mono">pH {currentPh.toFixed(2)}</strong>
            </div>
            <svg
              viewBox="0 0 450 205"
              className="ui21-titration-svg"
              role="img"
              aria-label={`Kurva titrasi asam-basa pada volume ${titrantVol} mL dengan pH ${currentPh.toFixed(2)}`}
            >
              {/* Safe Neutral Zone Band (pH 6.5 - 7.5) */}
              <rect x="44" y="96" width="390" height="18" fill="rgba(16, 185, 129, 0.16)" />
              <line x1="44" y1="105" x2="434" y2="105" stroke="#10B981" strokeDasharray="4 4" strokeWidth="1" />
              {/* Axes */}
              <line x1="44" y1="20" x2="44" y2="180" stroke="currentColor" strokeOpacity="0.4" />
              <line x1="44" y1="180" x2="434" y2="180" stroke="currentColor" strokeOpacity="0.4" />
              <text x="12" y="34" fontSize="10" fill="currentColor" className="mono">pH 14</text>
              <text x="12" y="108" fontSize="10" fill="#10B981" className="mono">pH 7</text>
              <text x="12" y="180" fontSize="10" fill="currentColor" className="mono">pH 1</text>
              <text x="44" y="198" fontSize="10" fill="currentColor" className="mono">0 mL</text>
              <text x="224" y="198" fontSize="10" fill="currentColor" className="mono">25 mL</text>
              <text x="398" y="198" fontSize="10" fill="currentColor" className="mono">50 mL</text>
              {/* Titration Curve */}
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.2"
                points={curvePoints}
              />
              {/* Current Point Marker */}
              <circle
                cx={markerX}
                cy={markerY}
                r="5.5"
                fill={isNeutralSafe ? "#10B981" : "#F59E0B"}
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Right: Interactive Waste Classifier */}
        <div className="panel ui21-wb-panel">
          <span className="ledger-index">02 · PEMILAH LIMBAH LABORATORIUM</span>
          <h4>
            {lang === "id"
              ? "Simulasi Klasifikasi Residu Praktikum (Organik / Anorganik / B3)"
              : "Practicum Residue Classification Simulator (Organic / Inorganic / Hazmat)"}
          </h4>

          <div className="ui21-waste-list">
            {WASTE_SAMPLES.map((sample) => {
              const chosen = assignedBins[sample.id];
              const isCorrect = chosen === sample.correctBin;
              return (
                <div key={sample.id} className="ui21-waste-card">
                  <div className="ui21-waste-card-top">
                    <strong>{lang === "id" ? sample.nameId : sample.nameEn}</strong>
                    {chosen && (
                      <span
                        className={cn(
                          "ui21-waste-verdict mono",
                          isCorrect ? "ok" : "err",
                        )}
                      >
                        {isCorrect
                          ? lang === "id" ? "✓ TEPAT" : "✓ CORRECT"
                          : lang === "id" ? "✕ PERIKSA ULANG" : "✕ RECHECK"}
                      </span>
                    )}
                  </div>

                  <div className="ui21-waste-bins" role="group" aria-label={sample.nameId}>
                    {(["organik", "anorganik", "b3"] as WasteBin[]).map((bin) => (
                      <button
                        key={bin}
                        type="button"
                        className={cn(
                          "ui21-bin-btn mono",
                          chosen === bin && "selected",
                          chosen === bin && isCorrect && "correct",
                          chosen === bin && !isCorrect && "wrong",
                        )}
                        onClick={() => handleAssignBin(sample, bin)}
                      >
                        {bin === "organik"
                          ? "ORGANIK"
                          : bin === "anorganik"
                            ? "ANORGANIK NETRAL"
                            : "LIMBAH B3"}
                      </button>
                    ))}
                  </div>

                  {chosen && (
                    <p className="ui21-waste-reason">
                      {lang === "id" ? sample.reasonId : sample.reasonEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
