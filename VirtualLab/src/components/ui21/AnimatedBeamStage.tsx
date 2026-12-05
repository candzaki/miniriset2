import { motion, useReducedMotion } from "motion/react";

export interface AnimatedBeamStageProps {
  /** Color of the sample extract inside the optical path. */
  sampleColor: string;
  /** Percent transmittance (0–100). */
  transmittancePct: number | null;
  /** Whether an extraction/measurement is actively running or completed. */
  active: boolean;
}

/**
 * AnimatedBeamStage: 21st.dev / Magic UI animated SVG optical photon beam
 * visualizing Beer-Lambert attenuation (I0 -> Cuvette -> I) at 540 nm.
 */
export function AnimatedBeamStage({
  sampleColor,
  transmittancePct,
  active,
}: AnimatedBeamStageProps) {
  const reduce = useReducedMotion();
  const transmittedOpacity =
    transmittancePct !== null
      ? Math.max(0.22, Math.min(1, transmittancePct / 100))
      : 0.65;

  return (
    <div className="ui21-optical-beam-wrap" aria-hidden="true">
      <svg viewBox="0 0 320 116" className="ui21-optical-beam-svg">
        <defs>
          <linearGradient id="beam-incident-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="1" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Optical Bench Axis */}
        <line
          x1="28"
          y1="58"
          x2="292"
          y2="58"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="3 3"
        />

        {/* Source Monochromator 540 nm */}
        <rect x="8" y="34" width="44" height="48" rx="4" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="30" y="55" textAnchor="middle" fontSize="10" fill="var(--ink)" className="mono" fontWeight="600">
          I₀
        </text>
        <text x="30" y="70" textAnchor="middle" fontSize="8" fill="var(--muted)" className="mono">
          540nm
        </text>

        {/* Incident Photon Beam */}
        <line
          x1="52"
          y1="58"
          x2="132"
          y2="58"
          stroke="url(#beam-incident-grad)"
          strokeWidth="3.5"
        />
        {!reduce && (
          <motion.circle
            cx="52"
            cy="58"
            r="3.5"
            fill="#10B981"
            animate={{ cx: [54, 130] }}
            transition={{
              duration: active ? 0.75 : 1.5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        )}

        {/* Quartz Cuvette l = 1.0 cm */}
        <rect
          x="132"
          y="16"
          width="56"
          height="84"
          rx="4"
          fill="var(--surface)"
          stroke="var(--border-strong)"
          strokeWidth="1.8"
        />
        <rect
          x="135"
          y="32"
          width="50"
          height="65"
          rx="2"
          fill={sampleColor}
          fillOpacity={active ? 0.88 : 0.45}
        />
        <text x="160" y="28" textAnchor="middle" fontSize="8" fill="var(--muted)" className="mono">
          l=1.0cm
        </text>

        {/* Transmitted Photon Beam (attenuated by sample absorbance) */}
        <line
          x1="188"
          y1="58"
          x2="262"
          y2="58"
          stroke={sampleColor}
          strokeWidth="3"
          strokeOpacity={transmittedOpacity}
        />
        {!reduce && (
          <motion.circle
            cx="188"
            cy="58"
            r="3"
            fill="#38BDF8"
            style={{ opacity: transmittedOpacity }}
            animate={{ cx: [190, 260] }}
            transition={{
              duration: active ? 0.85 : 1.6,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        )}

        {/* Photodiode Detector */}
        <rect x="262" y="34" width="50" height="48" rx="4" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="287" y="54" textAnchor="middle" fontSize="10" fill="var(--ink)" className="mono" fontWeight="600">
          I
        </text>
        <text x="287" y="70" textAnchor="middle" fontSize="8" fill="var(--accent)" className="mono">
          {transmittancePct !== null ? `${transmittancePct.toFixed(1)}%T` : "--%T"}
        </text>
      </svg>
    </div>
  );
}
