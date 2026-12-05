import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const GLYPHS = "Δλ∑°±0123456789CHO*";

export interface TextScrambleRevealProps {
  text: string;
  className?: string;
  durationMs?: number;
}

/**
 * TextScrambleReveal: 21st.dev scientific cipher text decoder that animates
 * character transitions using spectroscopic & chemical symbols when value changes.
 */
export function TextScrambleReveal({
  text,
  className,
  durationMs = 360,
}: TextScrambleRevealProps) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduce) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const chars = text.split("");

    const step = (now: number) => {
      const progress = Math.min(1, (now - t0) / durationMs);
      if (progress >= 1) {
        setDisplay(text);
        return;
      }
      const next = chars
        .map((ch, idx) => {
          if (ch === " " || ch === "·" || ch === "/") return ch;
          const threshold = (idx / Math.max(1, chars.length)) * 0.75;
          if (progress > threshold + 0.25) return ch;
          return GLYPHS[(idx + Math.floor(progress * 24)) % GLYPHS.length];
        })
        .join("");
      setDisplay(next);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, durationMs, reduce]);

  return <span className={className}>{display}</span>;
}
