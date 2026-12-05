"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SlideUpTextProps {
  /** Text string to animate word-by-word or character-by-character. */
  text: string;
  /** Split mode: "words" (default) or "chars". */
  mode?: "words" | "chars";
  /** Stagger delay between units in seconds. */
  stagger?: number;
  /** Animation duration per unit in seconds. */
  duration?: number;
  /** Initial delay before starting in seconds. */
  delay?: number;
  /** Trigger only once when entering viewport. */
  once?: boolean;
  /** Enable kinetic scatter/shatter while actively scrolling (default true). */
  shatterOnScroll?: boolean;
  className?: string;
}

/* =========================================================
   SINGLE SHARED GPU-COMPOSITED SCROLL VELOCITY TRACKER
   Writes one normalized CSS var (--sv in [-1..1]) on <html>
   in a single RAF loop — zero per-character JS work on scroll!
   ========================================================= */
let subscribers = 0;
let rafId = 0;
let lastY = 0;
let lastT = 0;
let targetSv = 0;
let currentSv = 0;

function stepVelocity() {
  // Smooth spring-like decay back to 0 when scrolling stops
  currentSv += (targetSv - currentSv) * 0.22;
  targetSv *= 0.78;

  if (Math.abs(currentSv) < 0.002 && Math.abs(targetSv) < 0.002) {
    currentSv = 0;
    targetSv = 0;
    document.documentElement.style.setProperty("--sv", "0");
    rafId = 0;
    return;
  }

  document.documentElement.style.setProperty("--sv", currentSv.toFixed(4));
  rafId = requestAnimationFrame(stepVelocity);
}

function onWindowScroll() {
  const now = performance.now();
  const y = window.scrollY || 0;
  const dt = Math.max(8, now - lastT);
  const vel = ((y - lastY) / dt) * 1000; // px/sec
  lastY = y;
  lastT = now;

  // Clamp normalized velocity to [-1, 1]
  targetSv = Math.max(-1, Math.min(1, vel / 1800));

  if (!rafId) {
    rafId = requestAnimationFrame(stepVelocity);
  }
}

function subscribeScrollShatter() {
  if (subscribers === 0 && typeof window !== "undefined") {
    lastY = window.scrollY || 0;
    lastT = performance.now();
    document.documentElement.style.setProperty("--sv", "0");
    window.addEventListener("scroll", onWindowScroll, { passive: true });
  }
  subscribers++;
  return () => {
    subscribers--;
    if (subscribers <= 0 && typeof window !== "undefined") {
      subscribers = 0;
      window.removeEventListener("scroll", onWindowScroll);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      document.documentElement.style.setProperty("--sv", "0");
    }
  };
}

/** Deterministic organic scatter vector per index so every glyph shatters uniquely. */
function scatterStyle(idx: number): React.CSSProperties {
  const s1 = Math.sin(idx * 12.9898 + 1.37) * 43758.5453;
  const s2 = Math.sin(idx * 78.233 + 2.91) * 43758.5453;
  const s3 = Math.sin(idx * 39.425 + 4.13) * 43758.5453;
  const r1 = (s1 - Math.floor(s1)) * 2 - 1;
  const r2 = (s2 - Math.floor(s2)) * 2 - 1;
  const r3 = (s3 - Math.floor(s3)) * 2 - 1;
  return {
    "--dx": `${(r1 * 24).toFixed(1)}px`,
    "--dy": `${(r2 * 20).toFixed(1)}px`,
    "--rot": `${(r3 * 18).toFixed(1)}deg`,
  } as React.CSSProperties;
}

/**
 * SlideUpText
 * High-performance 60–120fps scroll-velocity shatter + baseline reveal.
 * Uses pure GPU-composited CSS translate3d driven by a single shared --sv var.
 */
export function SlideUpText({
  text,
  mode = "words",
  stagger,
  duration = 0.68,
  delay = 0,
  once = true,
  shatterOnScroll = true,
  className,
}: SlideUpTextProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once, margin: "-4% 0px" });
  const reduce = useReducedMotion();

  React.useEffect(() => {
    if (reduce || !shatterOnScroll) return;
    return subscribeScrollShatter();
  }, [reduce, shatterOnScroll]);

  if (reduce) {
    return <span className={className}>{text}</span>;
  }

  const effectiveStagger = stagger ?? (mode === "chars" ? 0.018 : 0.042);

  if (mode === "chars") {
    const words = text.split(" ");
    let charIndex = 0;

    return (
      <span
        ref={ref}
        className={cn("ui21-slide-up-root elias-headline-root", className)}
        aria-label={text}
      >
        {words.map((word, wIdx) => (
          <span
            key={`${wIdx}-${word}`}
            className="elias-word-mask"
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
            aria-hidden="true"
          >
            {Array.from(word).map((ch, cIdx) => {
              const idx = charIndex++;
              return (
                <span
                  key={`${wIdx}-${cIdx}`}
                  className={shatterOnScroll ? "shatter-glyph" : undefined}
                  style={shatterOnScroll ? scatterStyle(idx) : { display: "inline-block" }}
                >
                  <motion.span
                    className="ui21-slide-up-unit"
                    initial={{ y: "105%", opacity: 0 }}
                    animate={inView ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                    transition={{
                      duration,
                      delay: delay + idx * effectiveStagger,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {ch}
                  </motion.span>
                </span>
              );
            })}
            {wIdx < words.length - 1 ? "\u00A0" : null}
          </span>
        ))}
      </span>
    );
  }

  const words = text.split(" ");

  return (
    <span
      ref={ref}
      className={cn("ui21-slide-up-root elias-headline-root", className)}
      aria-label={text}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <span className="elias-word-mask" aria-hidden="true">
            <span
              className={shatterOnScroll ? "shatter-glyph" : undefined}
              style={shatterOnScroll ? scatterStyle(idx) : { display: "inline-block" }}
            >
              <motion.span
                className="ui21-slide-up-unit"
                initial={{ y: "105%", opacity: 0 }}
                animate={inView ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                transition={{
                  duration,
                  delay: delay + idx * effectiveStagger,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
          </span>
          {idx < words.length - 1 ? "\u00A0" : null}
        </React.Fragment>
      ))}
    </span>
  );
}
