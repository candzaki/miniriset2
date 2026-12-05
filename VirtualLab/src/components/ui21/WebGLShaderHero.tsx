import { useEffect, useRef } from "react";
import { PixelTrail } from "@/components/ui/pixel-trail";
import { cn } from "@/lib/utils";

export interface WebGLShaderHeroProps extends React.ComponentProps<"div"> {
  /** Active reaction temperature (°C) to modulate wave velocity. */
  temperature?: number;
  /** Primary hex color from the chemical model. */
  accentHex?: string;
}

/**
 * WebGLShaderHero: HTML5 Canvas molecular reaction field that models thermal
 * convection and chromophore diffusion without reducing text contrast.
 */
export function WebGLShaderHero({
  temperature = 70,
  accentHex = "#10B981",
  className,
  children,
  ...rest
}: WebGLShaderHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tempRef = useRef(temperature);
  const colorRef = useRef(accentHex);
  tempRef.current = temperature;
  colorRef.current = accentHex;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;

    const parseHex = (hex: string): [number, number, number] => {
      const clean = hex.replace("#", "").trim();
      const full =
        clean.length === 3
          ? clean
              .split("")
              .map((c) => c + c)
              .join("")
          : clean;
      const num = parseInt(full.slice(0, 6), 16) || 0x10b981;
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = Math.max(1, parent.clientWidth);
      h = Math.max(1, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderFrame = (tSec: number) => {
      ctx.clearRect(0, 0, w, h);
      const [r, g, b] = parseHex(colorRef.current);
      const speedFactor = 0.4 + ((tempRef.current - 40) / 40) * 0.8;

      for (let i = 0; i < 3; i++) {
        const cx = w * (0.62 + 0.16 * Math.cos(tSec * 0.35 * speedFactor + i * 2.1));
        const cy = h * (0.48 + 0.18 * Math.sin(tSec * 0.28 * speedFactor + i * 1.7));
        const rad = Math.max(w, h) * (0.28 + i * 0.06);
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.11)`);
        grad.addColorStop(0.55, `rgba(6, 182, 212, 0.05)`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(canvas);

    if (reduce.matches) {
      renderFrame(2.4);
    } else {
      const t0 = performance.now();
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        renderFrame((now - t0) / 1000);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={cn("ui21-shader-hero", className)} {...rest}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="ui21-shader-canvas"
      />
      <PixelTrail
        pixelSize={24}
        fadeDuration={640}
        delay={30}
        colors={[accentHex, "#ffd51f", "#ff6fb0", "#ff7a1a", "#c9f227"]}
      >
        {children}
      </PixelTrail>
    </div>
  );
}
