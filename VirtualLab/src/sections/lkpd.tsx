/* Dihasilkan oleh scripts/html-to-jsx.mjs dari
   ../VirtualLab.vanilla-backup/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { LkpdSheet } from "@/components/LkpdSheet";
import { useI18n } from "@/lib/i18n";
import { showToast, useLabData } from "@/lib/store";

export function LkpdSection() {
  const { t } = useI18n();
  const rows = useLabData((s) => s.rows);

  /* Tombol "Isi" di vanilla memanggil fillLkpdTable(); di sini
     tabel sudah turunan store, jadi yang tersisa hanya umpan baliknya —
     termasuk pesan "belum ada data", yang tetap muncul walau tabelnya kosong. */
  const onFill = () =>
    showToast(rows.length ? t("lkpd.filled") : t("lkpd.fillEmpty"), rows.length ? "success" : "warn");
  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.lkpd")}
        </span>
        <h2 className="section-title">
          {t("lkpd.title")}
        </h2>
        <p className="section-lead">
          {t("lkpd.lead")}
        </p>
      </div>
      <div className="lkpd-wrap">
        <LkpdSheet />
        <div className="lkpd-actions">
          <button id="btn-fill-lkpd" className="btn btn-secondary" type="button" onClick={onFill}>
            <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 19h16"></path></svg>
            <span>
              {t("lkpd.fill")}
            </span>
          </button>
          <button id="btn-print-lkpd" className="btn btn-primary" type="button" onClick={() => window.print()}>
            <svg className="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><path d="M6 14h12v8H6z"></path></svg>
            <span>
              {t("lkpd.print")}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
