/* =========================================================
   csv.ts — Port exportCSV() js/main.js:582-613.

   Byte-for-byte penting: file hasil dipakai guru di Excel/Sheets, dan
   pemisah + BOM menentukan apakah "1:15" dan angka desimal dibaca benar.
   Maka dipertahankan apa adanya: BOM \\uFEFF, baris CRLF, dan quoting
   cell() yang juga menganggap ";" perlu di-quote (Excel id-ID).
   ========================================================= */
import { tl, translate } from "@/lib/i18n";
import type { LabResult, Lang } from "@/lib/model";

const HEADERS = ["tbl.temp", "tbl.solvent", "tbl.ratio", "tbl.A", "tbl.lamda", "tbl.L", "tbl.a", "tbl.b", "tbl.KS", "tbl.yield", "tbl.color"];

function cell(v: unknown): string {
  const s = String(v);
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function csvText(rows: LabResult[], lang: Lang): string {
  const lines = [HEADERS.map((k) => cell(translate(lang, k))).join(",")];
  rows.forEach((r) => {
    lines.push(
      [
        r.temp, tl(lang, r.solventShort), r.ratio, r.A.toFixed(3), r.lamdaMax,
        r.L.toFixed(1), r.a.toFixed(1), r.b.toFixed(1), r.KS.toFixed(2), r.yield.toFixed(1), r.color,
      ].map(cell).join(","),
    );
  });
  return "\uFEFF" + lines.join("\r\n");
}

/** Nama berkas memakai tanggal UTC, sama seperti vanilla (toISOString). */
export function csvName(d: Date = new Date()): string {
  return "vl-secang-data-" + d.toISOString().slice(0, 10) + ".csv";
}

export function downloadCSV(rows: LabResult[], lang: Lang): void {
  if (!rows.length) return;
  const blob = new Blob([csvText(rows, lang)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = csvName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}
