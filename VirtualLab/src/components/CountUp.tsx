import { useEffect, useRef, type ComponentProps } from "react";
import { prefersReducedMotion } from "@/lib/scroll";

/*
 * Angka berjalan, portalan dari Effects.countUp (js/effects.js). Teks ditulis
 * lewat textContent, bukan lewat children: React tidak boleh ikut memegang isi
 * elemen selama rAF masih berjalan, dan children juga tidak bisa dipakai karena
 * versi vanilla MENGINGIN angka lama tetap terbaca setelah Reset (resetStage
 * tidak menyentuh panel hasil yang sedang tersembunyi).
 *
 * `runId` naik tiap run selesai supaya run kedua dengan nilai identik tetap
 * beranimasi dari nol — sama seperti vanilla, yang memanggil countUp setiap
 * klik Jalankan tanpa memedulikan apakah hasilnya berubah.
 */
interface Props extends ComponentProps<"span"> {
  value: number | null;
  decimals?: number;
  runId?: number;
  durationMs?: number;
  initial?: string;
}

export function CountUp({
  value,
  decimals = 0,
  runId = 0,
  durationMs = 800,
  initial = "—",
  ...rest
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (value == null) {
      // Sebelum pernah ada run: tampilkan placeholder, bukan angka.
      if (!el.textContent) el.textContent = initial;
      return;
    }
    if (prefersReducedMotion()) {
      el.textContent = value.toFixed(decimals);
      return;
    }
    let raf = 0;
    let alive = true;
    const start = performance.now();
    const step = (now: number) => {
      if (!alive) return;
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (value * eased).toFixed(decimals);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    step(start);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [value, decimals, runId, durationMs, initial]);

  return <span ref={ref} {...rest} />;
}
