import { useUi } from "@/lib/store";

/* Ramp warna seri suhu; versi gelap lebih terang karena cokelat tua lenyap
   di latar gelap. Disalin dari main.js:8-16 — satu sumber kebenaran. */
export const TEMP_COLORS = {
  light: { 40: "#e8b04b", 50: "#e8853b", 60: "#d95f3b", 70: "#b83a2a", 80: "#6e3a1e" },
  dark: { 40: "#e8b04b", 50: "#ef9440", 60: "#e8703f", 70: "#e04b35", 80: "#d63a2a" },
} as const;

export type TempColorKey = keyof typeof TEMP_COLORS.light;

/** Tema dibaca dari argumen, bukan dari DOM: komponen React sudah punya slice theme. */
export function tempColor(temp: number, theme: "light" | "dark"): string {
  const ramp = theme === "dark" ? TEMP_COLORS.dark : TEMP_COLORS.light;
  return ramp[temp as TempColorKey] || ramp[70];
}

export function useTempColor(): (temp: number) => string {
  const theme = useUi((s) => s.theme);
  return (temp: number) => tempColor(temp, theme);
}
