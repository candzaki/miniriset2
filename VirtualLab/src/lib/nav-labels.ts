import type { SectionName } from "./nav-icons";

/** Kunci kamus untuk label tombol nav/nav kaki. */
export const NAV_LABEL_KEY: Record<SectionName, string> = {
  beranda: "nav.home",
  prelab: "nav.prelab",
  teori: "nav.theory",
  lab: "nav.lab",
  indikator: "nav.indikator",
  video: "nav.video",
  data: "nav.data",
  kuis: "nav.quiz",
  lkpd: "nav.lkpd",
};

/** Kunci kamus untuk eyebrow "Modul 0N …" tiap section. */
export const EYEBROW_KEY: Record<SectionName, string> = {
  beranda: "",
  prelab: "eyebrow.prelab",
  teori: "eyebrow.theory",
  lab: "eyebrow.lab",
  indikator: "eyebrow.ind",
  video: "eyebrow.video",
  data: "eyebrow.data",
  kuis: "eyebrow.quiz",
  lkpd: "eyebrow.lkpd",
};
