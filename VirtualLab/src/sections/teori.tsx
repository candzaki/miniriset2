/* Kerangka dari index.html vanilla (scripts/html-to-jsx.mjs); keempat wadah
   kosong di sini diisi dari CONTENT, memetakan renderTheory() (js/main.js:55),
   renderTheoryToc() (:131), renderTheoryGlossary() (:188), renderTheoryRefs()
   (:227). Markup sumber tetap beku — yang ditambah tangan hanya isinya.

   Kartu teori tidak punya state: teksnya turunan CONTENT + bahasa aktif,
   sehingga ganti bahasa otomatis menerjemahkan ulang (vanilla harus memanggil
   renderTheory() lagi lewat langchange). Satu-satunya state adalah tombol TOC
   mana yang aktif, dan itu hasil pengamat yang sama persis. */
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/scroll";

export function TeoriSection() {
  const { t, tl } = useI18n();
  const [active, setActive] = useState<string | null>(null);

  /* Pengamat yang sama dengan initTheoryToc(): rootMargin -28%/-58% berarti
     kartu dianggap "aktif" hanya saat berada di pita baca tengah layar. */
  useEffect(() => {
    const cards = document.querySelectorAll('.theory-card[id^="theory-"]');
    if (!("IntersectionObserver" in window) || !cards.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) setActive(en.target.id);
      }),
      { rootMargin: "-28% 0px -58% 0px", threshold: 0 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const lompat = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    setActive(id);
  };

  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.theory")}
        </span>
        <h2 className="section-title">
          {t("theory.title")}
        </h2>
        <p className="section-lead">
          {t("theory.lead")}
        </p>
      </div>
      <div className="theory-layout">
        <aside id="theory-toc" className="theory-toc" aria-label={t("theory.tocAria")}>
          <h4>{t("theory.tocTitle")}</h4>
          <ol>
            {CONTENT.theory.map((sec, i) => {
              const id = "theory-" + sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    className={cn("toc-btn", active === id && "active")}
                    data-target={id}
                    onClick={() => lompat(id)}
                  >
                    <span className="toc-num">{String(i + 1).padStart(2, "0")}</span>
                    <span>{tl(sec.title)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
        <div className="theory-main">
          <div id="theory-container" className="theory-list">
            {CONTENT.theory.map((sec) => (
              <div key={sec.id} className="theory-card" id={"theory-" + sec.id}>
                <h3>
                  <span className="theory-ico" aria-hidden="true">
                    <Icon name={sec.icon} />
                  </span>
                  <span>{tl(sec.title)}</span>
                </h3>
                {sec.blocks.map((block, bi) => {
                  if (block.type === "p") return <p key={bi}>{tl(block)}</p>;
                  if (block.type === "chem") return <div key={bi} className="chem">{tl(block)}</div>;
                  if (block.type === "list") {
                    return (
                      <ul key={bi}>
                        {block.items.map((it, ii) => <li key={ii}>{tl(it)}</li>)}
                      </ul>
                    );
                  }
                  if (block.type === "triple") {
                    /* Urutan kotak tetap makro → submikro → simbolik, seperti
                       loop di vanilla; ketiganya ditulis eksplisit supaya
                       TypeScript tidak perlu men-index gabungan blok. */
                    return (
                      <div key={bi} className="triple-rep">
                        <div className="rep-box macro">
                          <h5>{tl(block.macro.title)}</h5>
                          <p>{tl(block.macro.body)}</p>
                        </div>
                        <div className="rep-box submicro">
                          <h5>{tl(block.submicro.title)}</h5>
                          <p>{tl(block.submicro.body)}</p>
                        </div>
                        <div className="rep-box symbolic">
                          <h5>{tl(block.symbolic.title)}</h5>
                          <p>{tl(block.symbolic.body)}</p>
                        </div>
                      </div>
                    );
                  }
                  if (block.type === "image") {
                    return (
                      <figure key={bi} className="figure">
                        <img src={block.src} alt={tl(block.alt)} loading="lazy" />
                        <figcaption>{tl(block.caption)}</figcaption>
                      </figure>
                    );
                  }
                  return null;
                })}
              </div>
            ))}
          </div>
          <section id="theory-glossary" className="theory-extra panel">
            <h3>{t("theory.glossaryTitle")}</h3>
            <p className="extra-hint">{t("theory.glossaryHint")}</p>
            <div className="glossary">
              {/* Indeks sebagai key, bukan istilahnya: kunci berganti bahasa
                  akan me-remount <details> dan menutup paksa entri yang baru
                  dibuka pembaca. Oracle vanilla menutupnya — rebuild penuh pada
                  langchange (js/main.js:188) juga membuang anchor gulir, sehingga
                  posisi baca melompat ±25px. Keduanya penyimpangan yang
                  disengaja dan dicatat sebagai CATATAN di compare-teori.cjs. */}
              {CONTENT.glossary.map((item, i) => (
                <details key={i} className="gloss-item">
                  <summary>
                    <span>{tl(item.term)}</span>
                    <span className="gloss-chev" aria-hidden="true">+</span>
                  </summary>
                  <p>{tl(item.def)}</p>
                </details>
              ))}
            </div>
          </section>
          <section id="theory-refs" className="theory-extra panel">
            <h3>{t("theory.refsTitle")}</h3>
            <ol className="ref-list">
              {CONTENT.theoryRefs.map((ref, i) => <li key={i}>{tl(ref)}</li>)}
            </ol>
            <p className="extra-hint">{t("theory.refsNote")}</p>
          </section>
        </div>
      </div>
    </>
  );
}
