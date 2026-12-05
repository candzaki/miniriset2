import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface ApparatusItem {
  id: string;
  code: string;
  nameId: string;
  nameEn: string;
  capacity: string;
  tolerance: string;
  material: string;
  roleId: string;
  roleEn: string;
  calibrationNoteId: string;
  calibrationNoteEn: string;
  svgPath: string;
}

const APPARATUS: ApparatusItem[] = [
  {
    id: "spektro",
    code: "INST-01 · OPTIK UV-VIS",
    nameId: "Spektrofotometer UV-Vis & Kuvet Kuarsa",
    nameEn: "UV-Vis Spectrophotometer & Quartz Cuvette",
    capacity: "Panjang jejak optik l = 1,00 cm",
    tolerance: "Akurasi λ ±0,5 nm · A ±0,002",
    material: "Kuarsa / Kaca Optik Borosilikat",
    roleId: "Mengukur spektrum serapan ekstrak kayu secang pada rentang 400–700 nm (puncak brazilein ≈ 540 nm).",
    roleEn: "Measures absorption spectra of sappanwood extract across 400–700 nm (brazilein peak ≈ 540 nm).",
    calibrationNoteId: "Wajib dilakukan blanking (zeroing) menggunakan pelarut murni (akuades atau bio-etanol 50%) sebelum membaca sampel.",
    calibrationNoteEn: "Requires blanking (zeroing) with pure solvent (distilled water or 50% bio-ethanol) prior to sample reading.",
    svgPath: "M4 6h16v12H4z M8 10h2v4H8z M13 9l4 3-4 3z",
  },
  {
    id: "waterbath",
    code: "INST-02 · TERMOSTATIK",
    nameId: "Penangas Air Termostatik & Pengaduk 150 rpm",
    nameEn: "Thermostatic Water Bath & 150 rpm Stirrer",
    capacity: "Rentang Suhu 40–80 °C",
    tolerance: "Stabilitas ±0,5 °C · ±2 rpm",
    material: "Baja Nirkarat 316L & Sensor PT100",
    roleId: "Menjaga suhu ekstraksi konstan (40, 50, 60, 70, 80 °C) selama 30 menit tanpa risiko api terbuka pada pelarut etanol.",
    roleEn: "Maintains constant extraction temperatures (40–80 °C) for 30 min without open-flame ignition risks.",
    calibrationNoteId: "Pastikan permukaan air penangas sejajar atau sedikit di atas tinggi cairan di dalam gelas kimia ekstraksi.",
    calibrationNoteEn: "Ensure water bath level matches or slightly exceeds the liquid height inside the extraction beaker.",
    svgPath: "M3 10h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8z M7 6v4 M12 4v6 M17 6v4",
  },
  {
    id: "buret",
    code: "INST-03 · VOLUMETRIK KELAS A",
    nameId: "Buret Kelas A 50 mL dengan Keran PTFE",
    nameEn: "Class A 50 mL Burette with PTFE Stopcock",
    capacity: "50,00 mL (Subdivisi 0,10 mL)",
    tolerance: "±0,05 mL (ISO 385 Kelas A)",
    material: "Borosilikat 3.3 (TD 20 °C)",
    roleId: "Meneteskan titran standar (NaOH / HCl 0,1 M) secara presisi pada simulasi netralisasi limbah dan uji kurva pH.",
    roleEn: "Delivers standard titrant (0.1 M NaOH / HCl) with precision during waste neutralization and pH curve assays.",
    calibrationNoteId: "Baca titik terendah meniskus cekung sejajar mata untuk menghindari kesalahan paralaks.",
    calibrationNoteEn: "Read the bottom of the concave meniscus at eye level to prevent parallax error.",
    svgPath: "M10 2h4v16l-2 4-2-4V2z M8 15h8",
  },
  {
    id: "erlenmeyer",
    code: "INST-04 · BEJANA REAKSI",
    nameId: "Labu Erlenmeyer & Gelas Kimia 250 mL",
    nameEn: "250 mL Erlenmeyer Flask & Beaker",
    capacity: "250 mL (Skala Perkiraan)",
    tolerance: "±5% (Bukan Alat Ukur Presisi)",
    material: "Borosilikat 3.3 Tahan Kejut Termal",
    roleId: "Wadah maserasi/ekstraksi serutan kayu secang 40 mesh dan penampung titrat saat netralisasi asam-basa.",
    roleEn: "Vessel for 40-mesh sappanwood extraction and titrand container during acid-base neutralization.",
    calibrationNoteId: "Gunakan gelas ukur atau pipet volume untuk mengukur volume pelarut; skala pada dinding labu hanya indikatif.",
    calibrationNoteEn: "Use a graduated cylinder or volumetric pipette to measure solvent volume; flask wall markings are approximate.",
    svgPath: "M9 3h6 M10 3v5l-5 10a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8V3",
  },
];

export function CircularGallery() {
  const { lang } = useI18n();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tiltAngle, setTiltAngle] = useState(0);

  const active = APPARATUS[selectedIdx];

  return (
    <div id="k3lh-apparatus-section" className="ui21-gallery-wrap">
      <div className="ui21-cardstack-head">
        <div>
          <span className="ledger-index">INSPEKTOR ALAT GELAS & KALIBRASI</span>
          <h3>
            {lang === "id"
              ? "Galeri Spesifikasi Instrumen & Toleransi Volumetrik"
              : "Instrument Specification & Volumetric Tolerance Gallery"}
          </h3>
        </div>
        <div className="ui21-tilt-control">
          <label htmlFor="ui21-tilt-slider" className="mono">
            {lang === "id" ? "Sudut Inspeksi:" : "Inspection Angle:"} {tiltAngle}°
          </label>
          <input
            id="ui21-tilt-slider"
            type="range"
            min="-12"
            max="12"
            step="1"
            value={tiltAngle}
            onChange={(e) => setTiltAngle(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="ui21-gallery-grid">
        {/* Orbital Selector Rail */}
        <div className="ui21-gallery-rail" role="tablist" aria-label="Laboratory Apparatus">
          {APPARATUS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIdx}
              className={cn("ui21-gallery-item", idx === selectedIdx && "active")}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className="ui21-gallery-code mono">{item.code}</span>
              <strong>{lang === "id" ? item.nameId : item.nameEn}</strong>
              <small className="mono">{item.tolerance}</small>
            </button>
          ))}
        </div>

        {/* 3D Tilt Inspection Stage */}
        <div
          className="ui21-gallery-stage"
          style={{
            transform: `perspective(900px) rotateY(${tiltAngle}deg)`,
          }}
        >
          <div className="ui21-stage-schematic">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="ui21-schematic-svg"
            >
              <path d={active.svgPath} />
            </svg>
            <div className="ui21-schematic-specs">
              <span className="mono">{active.code}</span>
              <h4>{lang === "id" ? active.nameId : active.nameEn}</h4>
            </div>
          </div>

          <dl className="ui21-calib-ledger">
            <div>
              <dt>{lang === "id" ? "Kapasitas / Rentang" : "Capacity / Range"}</dt>
              <dd className="mono">{active.capacity}</dd>
            </div>
            <div>
              <dt>{lang === "id" ? "Toleransi Kalibrasi" : "Calibration Tolerance"}</dt>
              <dd className="mono">{active.tolerance}</dd>
            </div>
            <div>
              <dt>{lang === "id" ? "Material Konstruksi" : "Construction Material"}</dt>
              <dd className="mono">{active.material}</dd>
            </div>
          </dl>

          <div className="ui21-calib-notes">
            <p>
              <strong>{lang === "id" ? "Fungsi Praktikum: " : "Practicum Role: "}</strong>
              {lang === "id" ? active.roleId : active.roleEn}
            </p>
            <p className="ui21-calib-warn">
              <strong>{lang === "id" ? "Protokol Kalibrasi: " : "Calibration Protocol: "}</strong>
              {lang === "id" ? active.calibrationNoteId : active.calibrationNoteEn}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
