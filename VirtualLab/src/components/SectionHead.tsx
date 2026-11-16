import { useI18n } from "@/lib/i18n";

/** Pola kepala section yang sama di semua modul (eyebrow · judul · lead). */
export function SectionHead({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead: string;
}) {
  const { t } = useI18n();
  return (
    <div className="section-head">
      <span className="eyebrow">{t(eyebrow)}</span>
      <h2 className="section-title">{t(title)}</h2>
      <p className="section-lead">{t(lead)}</p>
    </div>
  );
}
