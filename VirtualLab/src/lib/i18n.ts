/* =========================================================
   i18n.ts — Akses kamus. Same keys as js/i18n.js (218 per bahasa).
   Fungsi intinya murni (lang eksplisit), hook-nya cuma pembungkus
   agar komponen ikut ter-render quando bahasa berganti.
   ========================================================= */
import { DICT } from "./dict";
import { useUi } from "./store";
import type { Lang, L10n } from "./model";

export type FillMap = Record<string, string | number>;

export function translate(lang: Lang, key: string): string {
  const dict = DICT[lang] || DICT.id;
  const value = dict[key];
  if (value == null) return key;
  return Array.isArray(value) ? value.join(", ") : value;
}

/** Nilai array untuk kunci yang dipakai [data-i18n-list]. */
export function translateList(lang: Lang, key: string): string[] {
  const dict = DICT[lang] || DICT.id;
  const value = dict[key];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") return [value];
  return [];
}

/** Pilih string sesuai bahasa aktif dari pasangan {id, en}. */
export function tl(lang: Lang, obj: L10n | string | null | undefined): string {
  if (obj == null) return "";
  if (typeof obj === "string") return obj;
  const v = obj[lang] != null ? obj[lang] : obj.id;
  return v != null ? v : "";
}

/** tl() untuk pasangan bernilai array, mis. header tabel LKPD {id:[…], en:[…]}. */
export function tlArr(lang: Lang, obj: { id: readonly string[]; en?: readonly string[] }): string[] {
  return (obj[lang] != null ? obj[lang] : obj.id) as string[];
}

/** Isi placeholder {token} dengan nilai dari map. */
export function fill(str: string, map: FillMap = {}): string {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (map[k] != null ? String(map[k]) : m));
}

export interface I18n {
  lang: Lang;
  /** Terjemahkan kunci kamus; token {x} diisi dari map kedua. */
  t: (key: string, map?: FillMap) => string;
  /** Ambil array dari pasangan {id,en} yang isinya array. */
  tlArr: (obj: { id: readonly string[]; en?: readonly string[] }) => string[];
  /** Ambil nilai array kamus. */
  tList: (key: string) => string[];
  /** Pilih dari pasangan {id, en}. */
  tl: (obj: L10n | string | null | undefined) => string;
  fill: typeof fill;
}

export function useI18n(): I18n {
  const lang = useUi((s) => s.lang);
  return {
    lang,
    t: (key, map) => fill(translate(lang, key), map),
    tList: (key) => translateList(lang, key),
    tl: (obj) => tl(lang, obj),
    tlArr: (obj) => tlArr(lang, obj),
    fill,
  };
}

/** Jumlah kunci per bahasa — dipakai tes kelengkapan i18n. */
export function dictKeyCount(lang: Lang): number {
  return Object.keys(DICT[lang] || {}).length;
}
