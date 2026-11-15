/* =========================================================
   store.ts — State aplikasi (menggantikan 4 CustomEvent vanilla)
   ========================================================= */
import { create } from "zustand";
import type { LabResult } from "@/lib/model";
import type { Lang } from "@/lib/model";
import type { SectionName } from "@/lib/nav-icons";
import { prefersReducedMotion } from "@/lib/scroll";
import { NAV_ORDER } from "@/lib/nav-icons";

export const DATA_KEY = "vl-secang-data";
export const THEME_KEY = "vl-secang-theme";
export const LANG_KEY = "vl-secang-lang";

/* Nama section dipaksa sama dengan id DOM vanilla (#section-beranda …)
   karena aturan cetak mengunci #section-lkpd dan CSS mengunci .active. */
export type SectionId = SectionName;

/* ---------- Tema, bahasa, dan navigasi ---------- */
interface UiState {
  theme: "light" | "dark";
  lang: Lang;
  section: SectionId;
  /** Section yang sedang keluar (animasi sectionOut), atau null. */
  leaving: SectionId | null;
  /** Pergeseran arah slide, diturunkan dari indeks tab — seperti vanilla. */
  tabShift: number;
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  goTo: (next: SectionId) => void;
}

function readTheme(): "light" | "dark" {
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

function readLang(): Lang {
  return localStorage.getItem(LANG_KEY) === "en" ? "en" : "id";
}

/** Timer perpindahan section; satu, di cakupan modul — persis seperti vanilla. */
let navTimer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<UiState>()((set, get) => ({
  theme: readTheme(),
  lang: readLang(),
  section: "beranda",
  leaving: null,
  // 0, bukan 22: vanilla tidak pernah men-set --tab-shift sebelum navigasi pertama,
  // dan keyframe sectionIn memakai var(--tab-shift, 0px). Nilai awal 22 membuat hero
  // masuk dengan translate 22px → Chrome mobile memperluas layout viewport (shrink-to-fit).
  tabShift: 0,

  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),

  setLang: (lang) => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "id");
    set({ lang });
  },
  toggleLang: () => get().setLang(get().lang === "id" ? "en" : "id"),

  goTo: (next) => {
    const current = get().section;
    if (next === current) return;

    const fromIndex = NAV_ORDER.indexOf(current);
    const toIndex = NAV_ORDER.indexOf(next);
    const shift = (toIndex < fromIndex ? -1 : 1) * 22;
    clearTimeout(navTimer);

    if (prefersReducedMotion()) {
      set({ section: next, leaving: null, tabShift: shift });
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    set({ leaving: current, tabShift: shift });
    navTimer = setTimeout(() => {
      set({ section: next, leaving: null });
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 180);
  },
}));

/* ---------- Hasil run terakhir di tab Lab ----------
   null = belum pernah dijalankan; vanilla tidak menggambar apa pun pada
   #spectrum-canvas sebelum run pertama, jadi "kosong" harus dibedakan dari
   "sudah ada hasil", bukan diwakili angka nol. Status mesin (idle/running/
   done) sengaja tidak masuk state: ia hidup dan mati dalam satu timer di
   lib/simulation.ts, sama seperti var status lokal di js/simulation.js. */
interface RunState {
  result: LabResult | null;
  setResult: (result: LabResult | null) => void;
}

export const useLabRun = create<RunState>()((set) => ({
  result: null,
  setResult: (result) => set({ result }),
}));

/* ---------- Catatan percobaan ---------- */
interface DataState {
  rows: LabResult[];
  add: (result: LabResult) => boolean;
  remove: (index: number) => void;
  clear: () => void;
  loadDemo: (rows: LabResult[]) => void;
}

/* Dedupe dan urutan sama persis dengan LabStore vanilla:
   kunci unik (temp, solvent, ratio), sorter suhu lalu pelarut. */
function isDuplicate(rows: LabResult[], r: LabResult): boolean {
  return rows.some((d) => d.temp === r.temp && d.solvent === r.solvent && d.ratio === r.ratio);
}

function sortRows(rows: LabResult[]): LabResult[] {
  return rows.slice().sort((a, b) => a.temp - b.temp || (a.solvent < b.solvent ? -1 : 1));
}

/* Bentuk di localStorage tetap array polos, sama seperti LabStore vanilla.
   Sengaja tidak memakai middleware persist zustand: ia selalu membungkus
   nilai jadi amplop {state, version}, dan catatan yang sudah ditulis versi
   vanilla (atau yang nanti dibaca ulang oleh halaman lama) adalah array. */
const initialRows = normalize(localStorage.getItem(DATA_KEY));

export const useLabData = create<DataState>()((set, get) => ({
  rows: initialRows,
  add: (result) => {
    if (isDuplicate(get().rows, result)) return false;
    set({ rows: sortRows([...get().rows, result]) });
    return true;
  },
  remove: (index) => {
    const rows = get().rows.slice();
    rows.splice(index, 1);
    set({ rows });
  },
  clear: () => set({ rows: [] }),
  loadDemo: (demo) => set({ rows: sortRows(demo) }),
}));

useLabData.subscribe((s) => {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(s.rows));
  } catch {
    /* kuota penuh: catatan tetap ada di memori sesi ini */
  }
});

/* Baris lama boleh memuat pasangan {id,en} atau string polos; keduanya
   dipertahankan apa adanya ke memori dan ditulis kembali apa adanya. */
function normalize(raw: unknown): LabResult[] {
  const list = typeof raw === "string" ? safeParse(raw) : raw;
  if (!Array.isArray(list)) return [];
  return list.filter((r): r is LabResult => r != null && typeof r === "object" && "temp" in r);
}

function safeParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/* ---------- Notifikasi ---------- */
export interface ToastItem {
  id: number;
  message: string;
  kind: "" | "warn";
  /** true = kelas .show dilepas, elemen masih ada selama 280ms animasi keluar. */
  hiding: boolean;
}

interface ToastState {
  items: ToastItem[];
  show: (message: string, kind?: "" | "warn") => void;
  hide: (id: number) => void;
  dismiss: (id: number) => void;
}

const MAX_TOASTS = 3;
const TOAST_DURATION = 3200;
export const TOAST_EXIT = 280;

export const useToasts = create<ToastState>()((set, get) => ({
  items: [],
  show: (message, kind = "") => {
    const id = Date.now() + Math.random();
    /* Antrian maksimal 3, yang paling lama dibuang — seperti vanilla. */
    const kept = [...get().items, { id, message, kind, hiding: false }].slice(-MAX_TOASTS);
    set({ items: kept });
    setTimeout(() => get().hide(id), TOAST_DURATION);
  },
  hide: (id) =>
    set({ items: get().items.map((t) => (t.id === id ? { ...t, hiding: true } : t)) }),
  dismiss: (id) => set({ items: get().items.filter((t) => t.id !== id) }),
}));

export const showToast = (message: string, kind: "" | "warn" = "") =>
  useToasts.getState().show(message, kind);
