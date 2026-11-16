/* =========================================================
   hooks.ts — Pengganti matchMedia/RAM yang tersebar di effects.js,
   main.js, dan charts.js. Satu sumber untuk prefers-reduced-motion.
   ========================================================= */
import { useEffect, useRef, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Angka berjalan: kurva easing dan durasi sama dengan Effects.countUp. */
export function useCountUp(target: number, decimals = 0, duration = 800): string {
  const reduce = useReducedMotion();
  const [text, setText] = useState(() => target.toFixed(decimals));
  const frame = useRef(0);

  useEffect(() => {
    if (reduce) {
      setText(target.toFixed(decimals));
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setText((target * eased).toFixed(decimals));
      if (p < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [target, decimals, duration, reduce]);

  return text;
}

/** Elemen yang tumbuh sendiri saat di-mount (untuk indikator nav). */
export function useRaf(fn: () => void, deps: unknown[] = []) {
  const run = useRef(fn);
  run.current = fn;
  useEffect(() => {
    const id = requestAnimationFrame(() => run.current());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
