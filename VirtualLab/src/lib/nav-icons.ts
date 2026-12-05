/* =========================================================
   Otomatis dihasilkan dari index.html (svg.nav-ico) — jangan disunting di sini;
   ubah sumber vanilla lalu jalankan ulang scripts/extract-data.cjs.
   Markup SVG per tombol navigasi, urut sesuai order tab.
   ========================================================= */

export const NAV_ORDER = ["beranda", "prelab", "teori", "lab", "indikator", "video", "data", "kuis", "lkpd"] as const;
export type SectionName = (typeof NAV_ORDER)[number];

export const NAV_ICONS: Record<SectionName, string> = {
  "beranda": "<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V21h14V9.5\"/>",
  "prelab": "<path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/>",
  "teori": "<path d=\"M4 19.5A2.5 2.5 0 0 1 6.5 17H20\"/><path d=\"M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z\"/>",
  "lab": "<path d=\"M9 3h6\"/><path d=\"M10 3v6.5L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 9.5V3\"/><path d=\"M7.5 15h9\"/>",
  "indikator": "<path d=\"M12 3s6 6.3 6 11a6 6 0 0 1-12 0c0-4.7 6-11 6-11z\"/><path d=\"M9.5 15.5a2.5 2.5 0 0 0 2.5 2.5\"/>",
  "video": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m10 8.5 5 3.5-5 3.5z\"/>",
  "data": "<path d=\"M4 20V10\"/><path d=\"M10 20V4\"/><path d=\"M16 20v-7\"/><path d=\"M2 20h20\"/>",
  "kuis": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.1 1-1.1 1.8\"/><path d=\"M12 17h.01\"/>",
  "lkpd": "<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/><path d=\"M8 13h8\"/><path d=\"M8 17h5\"/>",
};
