/* =========================================================
   store.ts — State aplikasi (menggantikan 4 CustomEvent vanilla)
   ========================================================= */
import { create } from "zustand";
import { translate } from "@/lib/i18n";
import { compute } from "@/lib/model";
import type { LabResult } from "@/lib/model";
import type { Lang } from "@/lib/model";
import type { SectionName } from "@/lib/nav-icons";
import { prefersReducedMotion, scrollToTop } from "@/lib/scroll";
import { NAV_ORDER } from "@/lib/nav-icons";

export const DATA_KEY = "vl-secang-data";
export const THEME_KEY = "vl-secang-theme";
export const LANG_KEY = "vl-secang-lang";

/* Nama section dipaksa sama dengan id DOM vanilla (#section-beranda …)
   karena aturan cetak mengunci #section-lkpd dan CSS mengunci .active. */
export type SectionId = SectionName;
export type PrelabTab = "prosedur" | "k3lh" | "limbah";

/* ---------- Tema, bahasa, dan navigasi ---------- */
interface UiState {
  theme: "light" | "dark";
  lang: Lang;
  section: SectionId;
  prelabTab: PrelabTab;
  /** Section yang sedang keluar (animasi sectionOut), atau null. */
  leaving: SectionId | null;
  /** Pergeseran arah slide, diturunkan dari indeks tab — seperti vanilla. */
  tabShift: number;
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setPrelabTab: (tab: PrelabTab) => void;
  goToPrelab: (tab: PrelabTab) => void;
  goTo: (next: SectionId) => void;
}

function readTheme(): "light" | "dark" {
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

function readLang(): Lang {
  return localStorage.getItem(LANG_KEY) === "en" ? "en" : "id";
}

function readInitialSection(): SectionId {
  if (typeof window === "undefined") return "beranda";
  const tab = new URLSearchParams(window.location.search).get("tab") as SectionId | null;
  if (tab && NAV_ORDER.includes(tab)) return tab;
  return "beranda";
}

/** Timer perpindahan section; satu, di cakupan modul — persis seperti vanilla. */
let navTimer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<UiState>()((set, get) => ({
  theme: readTheme(),
  lang: readLang(),
  section: readInitialSection(),
  prelabTab: "prosedur",
  leaving: null,
  // 0, bukan 22: vanilla tidak pernah men-set --tab-shift sebelum navigasi pertama,
  // dan keyframe sectionIn memakai var(--tab-shift, 0px). Nilai awal 22 membuat hero
  // masuk dengan translate 22px → Chrome mobile memperluas layout viewport (shrink-to-fit).
  tabShift: 0,

  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),

  setLang: (lang) => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "id");
    set({ lang });
  },
  toggleLang: () => get().setLang(get().lang === "id" ? "en" : "id"),
  setPrelabTab: (tab) => set({ prelabTab: tab }),
  goToPrelab: (tab) => {
    set({ prelabTab: tab });
    get().goTo("prelab");
  },

  goTo: (next) => {
    const current = get().section;
    const fromIndex = NAV_ORDER.indexOf(current);
    const toIndex = NAV_ORDER.indexOf(next);
    const shift = (toIndex < fromIndex ? -1 : 1) * 22;

    /* Setiap panggilan membatalkan animasi yang sedang berjalan, SEBELUM
       bercabang — sama seperti urutan di js/main.js:760-761. Tanpa ini, klik
       kedua dalam 180 ms meninggalkan section ber-kelas .leaving (animasinya
       tidak pernah dirampungkan) dan timer lama tetap membawa pembaca ke
       section yang baru saja ia tinggalkan. */
    clearTimeout(navTimer);
    if (get().leaving) set({ leaving: null });

    /* Section yang sama: vanilla tidak punya jalur cepat. Tautan peta situs
       hidup di footer, di luar .section, jadi tetap bisa diklik saat pembaca
       sudah berada di section tujuan — goToSection lalu hanya menggulung ke
       atas (js/main.js:783). Memendekkannya jadi "kalau sama, diam" membuat
       React tidak melakukan apa-apa di tempat vanilla bergerak. */
    if (next === current) {
      set({ tabShift: shift });
      scrollToTop();
      return;
    }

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

/* ---------- Mesin run tab Lab (js/simulation.js) ----------
   Status disimpan sebagai kunci + kelas, BUKAN teks jadi. Versi vanilla menulis
   textContent lalu menimpanya lagi lewat kamus setiap ganti bahasa, sehingga
   setelah satu run berhenti bahasa, baris status kembali berbunyi "Atur
   parameter, lalu klik…" padahal hasilnya masih tampil di bawahnya. Di sini
   teksnya selalu turunan dari state, jadi kalimat status tidak pernah
   membohongi panel di bawahnya — satu-satunya penyimpangan perilaku yang
   disengaja dari oracle, dan sengaja dicatat. */
export type LabPhase = "idle" | "running" | "done";

export interface LabStatus {
  key: string;
  cls: string;
  map: Record<string, string | number>;
}

interface RunState {
  temp: number;
  solvent: string;
  ratio: string;
  phase: LabPhase;
  /** Hasil run terakhir (vanilla: lastResult). null = belum pernah dijalankan. */
  result: LabResult | null;
  /** Hasil sebelum run terakhir, pembanding baris delta (vanilla: prevResult). */
  prev: LabResult | null;
  /** Kelas .fresh pada panel hasil + spektrum, 1600ms setelah run selesai. */
  fresh: boolean;
  /** Nomor run; memaksa angka berjalan ulang walau nilainya sama persis
      (vanilla memanggil countUp tiap klik Jalankan, bukan tiap perubahan
      nilai), dan dinaikkan saat run SELESAI — bukan saat mulai. */
  runId: number;
  /** Suhu yang diminta saat tombol ditekan — dipakai label beaker dan baris
      status selama 900ms berjalan. Slider masih boleh digeser di tengah jalan,
      tapi angka yang sedang diproses tidak boleh ikut bergeser (di vanilla
      hal ini terjadi gratis karena T ditangkap oleh closure setTimeout). */
  runTemp: number;
  status: LabStatus;
  canSave: boolean;
  setTemp: (temp: number) => void;
  setSolvent: (solvent: string) => void;
  setRatio: (ratio: string) => void;
  run: () => void;
  save: () => void;
  reset: () => void;
}

const IDLE_STATUS: LabStatus = { key: "lab.statusIdle", cls: "", map: {} };
const RUN_MS = 900;
const FRESH_MS = 1600;
let runTimer: ReturnType<typeof setTimeout> | undefined;
let settleTimer: ReturnType<typeof setTimeout> | undefined;

export const useLabRun = create<RunState>()((set, get) => ({
  temp: 60,
  solvent: "water",
  ratio: "1:15",
  phase: "idle",
  result: null,
  prev: null,
  fresh: false,
  runId: 0,
  runTemp: 60,
  status: IDLE_STATUS,
  canSave: false,

  setTemp: (temp) => set({ temp }),
  setSolvent: (solvent) => set({ solvent }),
  setRatio: (ratio) => set({ ratio }),

  run: () => {
    const { temp, solvent, ratio, result } = get();
    clearTimeout(runTimer);
    clearTimeout(settleTimer);
    set({
      phase: "running", fresh: false, canSave: false, runTemp: temp,
      status: { key: "lab.statusRunning", cls: "running", map: { T: temp } }
    });

    runTimer = setTimeout(() => {
      const next = compute(temp, solvent, ratio);
      set({
        phase: "done",
        result: next,
        prev: result,
        fresh: true,
        canSave: true,
        runId: get().runId + 1,
        status: { key: "lab.statusDone", cls: "done", map: { T: temp } },
      });
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => set({ fresh: false }), FRESH_MS);
    }, RUN_MS);
  },

  /* Dedupe dan toast persis seperti save() di js/simulation.js:231-244 —
     baris kembar ditolak, dan store catatan yang memberi tahu lewat
     subscription-nya sendiri (menggantikan CustomEvent datachange). */
  save: () => {
    const { result } = get();
    if (!result) return;
    if (useLabData.getState().add(result)) {
      set({ canSave: false, status: { key: "lab.statusSaved", cls: "done", map: { T: result.temp } } });
      showToast(tlab("toast.saved"));
    } else {
      set({ status: { key: "lab.statusDup", cls: "done", map: { T: result.temp } } });
      showToast(tlab("toast.duplicate"), "warn");
    }
  },

  reset: () => {
    clearTimeout(runTimer);
    clearTimeout(settleTimer);
    set({
      phase: "idle", result: null, prev: null, fresh: false, canSave: false,
      status: IDLE_STATUS
    });
  },
}));

/** Toast butuh teks pada saat dipanggil, seperti Toast.show(t(...)) di vanilla. */
function tlab(key: string): string {
  return translate(useUi.getState().lang, key);
}

/* ---------- Catatan percobaan ---------- */
interface DataState {
  rows: LabResult[];
  /** Baris yang baru saja disimpan dari tab Lab → tabel Data menandai .row-in.
      Vanilla membawanya lewat detail event datachange; di sini lewat state. */
  flash: string | null;
  add: (result: LabResult) => boolean;
  remove: (index: number) => void;
  clear: () => void;
  loadDemo: (rows: LabResult[]) => void;
}

/* Kunci baris sama dengan kunci dedupe vanilla: (temp, solvent, ratio). */
export const rowKey = (r: LabResult) => `${r.temp}|${r.solvent}|${r.ratio}`;

/* Dedupe dan urutan sama persis dengan LabStore vanilla:
   kunci unik (temp, solvent, ratio), sorter suhu lalu pelarut. */
function isDuplicate(rows: LabResult[], r: LabResult): boolean {
  return rows.some((d) => d.temp === r.temp && d.solvent === r.solvent && d.ratio === r.ratio);
}

/* Perbandingan (suhu, lalu pelarut) TANPA pembanding rasio: dua baris bersuhu
   dan berpelaarut sama tetapi berasio berbeda memberi +1 untuk kedua arah,
   jadi ini bukan tatanan total dan hasil akhirnya bergantung urutan penyisipan.
   Karena itu di bawah ini push dan sort selalu berpasangan, persis seperti
   LabStore.add() vanilla — menata ulang sekali di akhir TIDAK setara. */
function cmpRows(a: LabResult, b: LabResult): number {
  return a.temp - b.temp || (a.solvent < b.solvent ? -1 : 1);
}

const FLASH_MS = 1400;
let flashTimer: ReturnType<typeof setTimeout> | undefined;

/* Bentuk di localStorage tetap array polos, sama seperti LabStore vanilla.
   Sengaja tidak memakai middleware persist zustand: ia selalu membungkus
   nilai jadi amplop {state, version}, dan catatan yang sudah ditulis versi
   vanilla (atau yang nanti dibaca ulang oleh halaman lama) adalah array. */
const initialRows = normalize(localStorage.getItem(DATA_KEY));

export const useLabData = create<DataState>()((set, get) => ({
  rows: initialRows,
  flash: null,
  add: (result) => {
    if (isDuplicate(get().rows, result)) return false;
    const rows = [...get().rows, result];
    rows.sort(cmpRows);
    clearTimeout(flashTimer);
    set({ rows, flash: rowKey(result) });
    flashTimer = setTimeout(() => set({ flash: null }), FLASH_MS);
    return true;
  },
  remove: (index) => {
    const rows = get().rows.slice();
    rows.splice(index, 1);
    set({ rows });
  },
  clear: () => set({ rows: [] }),
  /* Data demo DISATUKAN dengan catatan yang sudah ada, bukan menggantikannya:
     vanilla memanggil LabStore.add() per baris, sehingga baris yang bentrok
     kuncinya dilewati dan baris milik guru yang tidak ada di demo tetap
     bertahan. "rows: demo" akan menghapus catatan guru diam-diam. */
  loadDemo: (demo) => {
    const rows = get().rows.slice();
    for (const r of demo) {
      if (isDuplicate(rows, r)) continue;
      rows.push(r);
      rows.sort(cmpRows);
    }
    set({ rows });
  },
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
/* Kelas toast vanilla: "toast" + (kind ? " toast-" + kind : ""). "success" dipakai
   tombol Isi LKPD, "warn" untuk hapus/duplikat/kosongkan. */
export type ToastKind = "" | "warn" | "success";

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  /** true = kelas .show dilepas, elemen masih ada selama 280ms animasi keluar. */
  hiding: boolean;
}

interface ToastState {
  items: ToastItem[];
  show: (message: string, kind?: ToastKind) => void;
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

export const showToast = (message: string, kind: ToastKind = "") =>
  useToasts.getState().show(message, kind);
