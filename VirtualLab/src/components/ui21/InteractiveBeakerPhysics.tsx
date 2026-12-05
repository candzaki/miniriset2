import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

export interface InteractiveBeakerPhysicsProps {
  /** Current temperature in °C (40–80). */
  temperature: number;
  /** Current extraction phase or active indicator state. */
  active: boolean;
  /** Hex color of the liquid. */
  liquidColor: string;
  /** Fill percentage (0 to 100). */
  fillPercent: number;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
}

/**
 * InteractiveBeakerPhysics: Canvas fluid meniscus wave, 150 rpm magnetic
 * stir-bar rotation, and thermal convection bubbles inside the reaction beaker.
 */
export function InteractiveBeakerPhysics({
  temperature,
  active,
  liquidColor,
  fillPercent,
}: InteractiveBeakerPhysicsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduce = useReducedMotion();
  const propsRef = useRef({ temperature, active, liquidColor, fillPercent });
  propsRef.current = { temperature, active, liquidColor, fillPercent };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 148;
    const h = 176;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bubbles: Bubble[] = Array.from({ length: 18 }, (_, i) => ({
      x: 20 + ((i * 37) % (w - 40)),
      y: h - 14 - ((i * 19) % 90),
      r: 1.5 + (i % 3) * 1.1,
      vy: 0.45 + (i % 4) * 0.22,
      phase: i * 0.8,
    }));

    let raf = 0;

    const draw = (tSec: number) => {
      const { temperature: T, active: isAct, fillPercent: pct } = propsRef.current;
      ctx.clearRect(0, 0, w, h);
      if (pct <= 2) return;

      const liquidTop = h * (1 - pct / 100);
      const heatFactor = Math.max(0.2, (T - 35) / 45);
      const waveAmp = isAct ? 2.4 * heatFactor : 0.8;

      // 1. Meniscus surface wave
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y =
          liquidTop +
          Math.sin(x * 0.06 + tSec * 3.8) * waveAmp +
          Math.cos(x * 0.04 - tSec * 2.4) * (waveAmp * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(248, 250, 252, 0.48)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 2. Rising thermal convection bubbles
      const activeCount = Math.min(bubbles.length, Math.round(6 + heatFactor * 12));
      ctx.fillStyle = "rgba(248, 250, 252, 0.38)";
      for (let i = 0; i < activeCount; i++) {
        const b = bubbles[i];
        if (!reduce) {
          b.y -= b.vy * heatFactor * (isAct ? 1.65 : 0.55);
          if (b.y <= liquidTop + 4) {
            b.y = h - 14;
            b.x = 18 + ((b.x + 29) % (w - 36));
          }
        }
        const bx = b.x + Math.sin(tSec * 2.5 + b.phase) * 2.2;
        if (b.y > liquidTop + 4) {
          ctx.beginPath();
          ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Magnetic PTFE Stir Bar (150 rpm = 2.5 rev/sec) at bottom of beaker
      const stirWidth = reduce ? 26 : 8 + Math.abs(Math.cos(tSec * Math.PI * 2.5)) * 22;
      ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
      ctx.beginPath();
      ctx.roundRect((w - stirWidth) / 2, h - 10, stirWidth, 5, 2.5);
      ctx.fill();

      // 4. Thermal vapor wisps above meniscus when T >= 55°C
      if (T >= 55 && liquidTop > 22) {
        ctx.strokeStyle = `rgba(248, 250, 252, ${0.12 + heatFactor * 0.14})`;
        ctx.lineWidth = 1.2;
        for (let v = 0; v < 3; v++) {
          const vx = 38 + v * 34;
          const vyBase = liquidTop - 6;
          ctx.beginPath();
          ctx.moveTo(vx, vyBase);
          ctx.quadraticCurveTo(
            vx + Math.sin(tSec * 2 + v) * 6,
            vyBase - 14,
            vx - Math.cos(tSec * 1.7 + v) * 5,
            vyBase - 28,
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    if (reduce) {
      draw(1.0);
    } else {
      const t0 = performance.now();
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (document.hidden) return;
        draw((now - t0) / 1000);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  return (
    <canvas
      ref={canvasRef}
      width={148}
      height={176}
      aria-hidden="true"
      className="ui21-beaker-physics-canvas"
    />
  );
}
