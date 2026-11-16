import { useEffect, useRef, type ComponentProps } from "react";
import { useUi } from "@/lib/store";

/*
 * Pembungkus canvas untuk grafik imperatif (lib/charts.ts). Cara gambar tidak
 * diubah sedikit pun: draw() tetap memanggil Charts.lineChart / multiSpectrum.
 *
 * Atribut host (id, class, width, height, aria-hidden) diteruskan dari markup
 * sumber oleh komponen lubang di sections/dynamic/charts.tsx — kelas TIDAK
 * ditambahi default "chart-canvas" di sini, karena #hero-spectrum memakai
 * "hero-spec-canvas"; menebak kelas dari pembungkus membuat React dan oracle
 * berbeda rupa secara diam-diam.
 *
 * Redraw dipicu tiga hal:
 *  - identitas `draw` berubah → data/parameter berubah (pemanggil membungkus
 *    draw dengan useCallback yang bergantung pada barisnya);
 *  - `theme` → charts membaca --grid/--axis/--chart-text/--surface-solid dari
 *    getComputedStyle(:root), jadi token tema baru wajib digambar ulang;
 *  - ResizeObserver → section tak aktif memakai display:none sehingga
 *    clientWidth 0 (vanilla menyiasati ini dengan onDataChange() saat masuk
 *    tab Data, js/main.js:777); transisi 0 → lebar asli harus memicu redraw,
 *    bukan biarkan kurva menggambar di lebar fallback.
 */
export interface ChartCanvasProps extends Omit<ComponentProps<"canvas">, "ref"> {
  draw: (canvas: HTMLCanvasElement) => void;
  /** Alternatif teks untuk pembaca layar; canvas tidak punya teks lain.
      Dilewatkan lewat props supaya judul <h4> di sebelahnya yang jadi sumber. */
  label?: string;
}

export function ChartCanvas({ draw, label, ...rest }: ChartCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useUi((s) => s.theme);
  const lang = useUi((s) => s.lang);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const render = () => draw(canvas);
    render();
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(render);
    });
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [draw, theme, lang]);

  return (
    <canvas
      {...rest}
      ref={ref}
      role={label ? "img" : rest.role}
      aria-label={label ?? rest["aria-label"]}
    />
  );
}
