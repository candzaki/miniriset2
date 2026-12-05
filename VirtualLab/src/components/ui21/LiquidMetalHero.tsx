import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface LiquidMetalHeroProps {
  /** Active temperature (°C) controlling molecular oscillation. */
  temperature: number;
  /** Hex color of the current extract / chromophore state. */
  extractColor: string;
  /** Absorbance reading at 540 nm. */
  absorbance: number;
  /** Callback when user clicks the orb to step to the next temperature. */
  onCycleTemp?: () => void;
  className?: string;
}

/**
 * LiquidMetalHero: Iridescent liquid-metal reaction sphere visualizing
 * chromophore excitation and thermal energy state.
 */
export function LiquidMetalHero({
  temperature,
  extractColor,
  absorbance,
  onCycleTemp,
  className,
}: LiquidMetalHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ temperature, extractColor, absorbance });
  stateRef.current = { temperature, extractColor, absorbance };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const size = 148;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawOrb = (t: number) => {
      const { temperature: T, extractColor: col, absorbance: A } = stateRef.current;
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const baseR = 52;
      const freq = 1 + (T - 40) / 25;

      ctx.save();
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const wave =
          Math.sin(theta * 4 + t * 2.2 * freq) * 2.6 +
          Math.cos(theta * 3 - t * 1.7 * freq) * 1.8;
        const r = baseR + (reduce.matches ? 0 : wave);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(
        cx - 16,
        cy - 18,
        6,
        cx,
        cy,
        baseR + 8,
      );
      grad.addColorStop(0, "#F8FAFC");
      grad.addColorStop(0.28, col);
      grad.addColorStop(0.68, "#06B6D4");
      grad.addColorStop(1, "#0F172A");

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(248, 250, 252, 0.36)";
      ctx.stroke();

      // Specular ring proportional to absorbance
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * Math.min(0.86, 0.4 + A * 0.35), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 185, 129, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    if (reduce.matches) {
      drawOrb(1.0);
    } else {
      const t0 = performance.now();
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (document.hidden) return;
        drawOrb((now - t0) / 1000);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={cn("ui21-liquid-orb-card", className)}>
      <button
        type="button"
        className="ui21-liquid-orb-btn"
        onClick={onCycleTemp}
        title={` Siklus Suhu Uji (${temperature} °C · A = ${absorbance.toFixed(3)}) `}
        aria-label={`Siklus suhu uji reaksi kimia, saat ini ${temperature} derajat Celsius`}
      >
        <canvas
          ref={canvasRef}
          width={148}
          height={148}
          aria-hidden="true"
          className="ui21-liquid-orb-canvas"
        />
        <span className="ui21-orb-telemetry">
          <strong className="mono">{temperature} °C</strong>
          <small className="mono">A = {absorbance.toFixed(3)}</small>
        </span>
      </button>
    </div>
  );
}
