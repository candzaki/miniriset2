"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PixelTrailProps extends React.ComponentProps<"div"> {
  /** Pixel grid cell size in CSS pixels. */
  pixelSize?: number;
  /** Trail fade duration in milliseconds. */
  fadeDuration?: number;
  /** Delay before fade begins in milliseconds. */
  delay?: number;
  /** Palette of colors cycled across illuminated trail pixels. */
  colors?: string[];
}

interface TrailCell {
  key: string;
  gx: number;
  gy: number;
  born: number;
  color: string;
}

/**
 * PixelTrail (21st.dev @jatin-yadav05/components/pixel-trail)
 * Interactive cursor pixel-trail overlay that illuminates discrete grid cells
 * along pointer trajectories and decays smoothly.
 */
export function PixelTrail({
  pixelSize = 22,
  fadeDuration = 680,
  delay = 40,
  colors = ["#ffd51f", "#ff6fb0", "#ff7a1a", "#1f9e3c", "#c9f227"],
  className,
  children,
  ...rest
}: PixelTrailProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const cellsRef = React.useRef<Map<string, TrailCell>>(new Map());
  const colorIdxRef = React.useRef(0);

  const optsRef = React.useRef({ pixelSize, fadeDuration, delay, colors });
  optsRef.current = { pixelSize, fadeDuration, delay, colors };

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;

    const resize = () => {
      const r = host.getBoundingClientRect();
      width = r.width;
      height = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    const draw = () => {
      raf = 0;
      const now = performance.now();
      const { pixelSize: s, fadeDuration: fade, delay: hold } = optsRef.current;
      const totalLife = hold + fade;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;
      cellsRef.current.forEach((cell, key) => {
        const age = now - cell.born;
        if (age >= totalLife) {
          cellsRef.current.delete(key);
          return;
        }
        aliveCount++;
        const alpha =
          age <= hold ? 0.85 : Math.max(0, 0.85 * (1 - (age - hold) / Math.max(1, fade)));
        const x = cell.gx * s;
        const y = cell.gy * s;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = cell.color;
        ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
        ctx.strokeStyle = "#3b1d0a";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
        ctx.restore();
      });

      if (aliveCount > 0) {
        raf = requestAnimationFrame(draw);
      }
    };

    const spawnAt = (clientX: number, clientY: number) => {
      if (reduce.matches) return;
      const r = host.getBoundingClientRect();
      const lx = clientX - r.left;
      const ly = clientY - r.top;
      if (lx < 0 || ly < 0 || lx > r.width || ly > r.height) return;

      const s = optsRef.current.pixelSize;
      const gx = Math.floor(lx / s);
      const gy = Math.floor(ly / s);
      const key = `${gx}:${gy}`;
      const palette = optsRef.current.colors;
      const color = palette[colorIdxRef.current % palette.length] || "#ffd51f";
      colorIdxRef.current++;

      cellsRef.current.set(key, {
        key,
        gx,
        gy,
        born: performance.now(),
        color,
      });

      if (!raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      spawnAt(e.clientX, e.clientY);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={cn("ui21-pixel-trail-host", className)}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="ui21-pixel-trail-canvas print:hidden"
      />
      <div className="ui21-pixel-trail-content">{children}</div>
    </div>
  );
}
