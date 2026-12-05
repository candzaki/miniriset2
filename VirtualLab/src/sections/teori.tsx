import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { InteractiveComparisonSlider } from "@/components/ui21/InteractiveComparisonSlider";
import { StaggerReveal } from "@/components/ui21/StaggerReveal";
import { TextScrambleReveal } from "@/components/ui21/TextScrambleReveal";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/scroll";

export function TeoriSection() {
  const { t, tl, lang } = useI18n();
  const [active, setActive] = useState<string>("theory-" + CONTENT.theory[0].id);
  const [glossQuery, setGlossQuery] = useState("");
  const [expandAllGloss, setExpandAllGloss] = useState(false);

  useEffect(() => {
    const cards = document.querySelectorAll('.theory-card[id^="theory-"]');
    if (!("IntersectionObserver" in window) || !cards.length) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id);
        }),
      { rootMargin: "-25% 0px -58% 0px", threshold: 0 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const lompat = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    setActive(id);
  };

  const filteredGlossary = CONTENT.glossary.filter((item) => {
    if (!glossQuery.trim()) return true;
    const q = glossQuery.toLowerCase();
    return (
      tl(item.term).toLowerCase().includes(q) ||
      tl(item.def).toLowerCase().includes(q)
    );
  });

  const activeIdx = Math.max(
    0,
    CONTENT.theory.findIndex((s) => "theory-" + s.id === active),
  );

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.theory")}</span>
          <span className="section-meta-badge">
            <TextScrambleReveal
              text={`${String(activeIdx + 1).padStart(2, "0")} / ${String(CONTENT.theory.length).padStart(2, "0")} ${lang === "id" ? "TOPIK" : "TOPICS"}`}
            />
          </span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("theory.title")} />
        </h2>
        <p className="section-lead">{t("theory.lead")}</p>
      </div>

      {/* 21st.dev Interactive Chromophore Before/After Comparison Slider */}
      <InteractiveComparisonSlider />

      {/* Mobile/Tablet Horizontal Topic Jump Bar */}
      <div className="theory-mobile-jump" role="navigation" aria-label={t("theory.tocAria")}>
        {CONTENT.theory.map((sec, i) => {
          const id = "theory-" + sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              className={cn("theory-jump-chip", active === id && "active")}
              onClick={() => lompat(id)}
            >
              <span className="toc-num">{String(i + 1).padStart(2, "0")}</span>
              <span>{tl(sec.title)}</span>
            </button>
          );
        })}
      </div>

      <div className="theory-layout">
        <aside id="theory-toc" className="theory-toc" aria-label={t("theory.tocAria")}>
          <div className="toc-rail-head">
            <h4>{t("theory.tocTitle")}</h4>
            <span className="toc-progress-count">
              {activeIdx + 1}/{CONTENT.theory.length}
            </span>
          </div>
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
          <div className="toc-aux-links">
            <button type="button" className="toc-btn" onClick={() => lompat("theory-glossary")}>
              <span className="toc-num">GL</span>
              <span>{t("theory.glossaryTitle")}</span>
            </button>
            <button type="button" className="toc-btn" onClick={() => lompat("theory-refs")}>
              <span className="toc-num">RF</span>
              <span>{t("theory.refsTitle")}</span>
            </button>
          </div>
        </aside>

        <div className="theory-main">
          <div id="theory-container" className="theory-list">
            {CONTENT.theory.map((sec, idx) => (
              <StaggerReveal key={sec.id} delay={idx * 0.04}>
                <article className="theory-card" id={"theory-" + sec.id}>
                <div className="theory-card-kicker">
                  <span className="ledger-index">
                    {lang === "id" ? "TOPIK" : "TOPIC"} {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="theory-ico" aria-hidden="true">
                    <Icon name={sec.icon} />
                  </span>
                </div>
                <h3>
                  <span>{tl(sec.title)}</span>
                </h3>
                {sec.blocks.map((block, bi) => {
                  if (block.type === "p") return <p key={bi}>{tl(block)}</p>;
                  if (block.type === "chem") {
                    return (
                      <div key={bi} className="chem-block">
                        <div className="chem-block-head">
                          <span>{lang === "id" ? "PERSAMAAN REAKSI & SPEKTRUM" : "REACTION & SPECTRUM EQUATION"}</span>
                          <span>UV-Vis</span>
                        </div>
                        <div className="chem">{tl(block)}</div>
                      </div>
                    );
                  }
                  if (block.type === "list") {
                    return (
                      <ul key={bi} className="theory-spec-list">
                        {block.items.map((it, ii) => (
                          <li key={ii}>{tl(it)}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === "triple") {
                    return (
                      <div key={bi} className="triple-rep">
                        <div className="rep-box macro">
                          <span className="rep-level-tag">01 · OBSERVASI</span>
                          <h5>{tl(block.macro.title)}</h5>
                          <p>{tl(block.macro.body)}</p>
                        </div>
                        <div className="rep-box submicro">
                          <span className="rep-level-tag">02 · PARTIKEL</span>
                          <h5>{tl(block.submicro.title)}</h5>
                          <p>{tl(block.submicro.body)}</p>
                        </div>
                        <div className="rep-box symbolic">
                          <span className="rep-level-tag">03 · KUANTITATIF</span>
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
                </article>
              </StaggerReveal>
            ))}
          </div>

          {/* 21st.dev Interactive Glossary Accordion with Filter */}
          <section id="theory-glossary" className="theory-extra panel">
            <div className="glossary-toolbar">
              <div>
                <h3>{t("theory.glossaryTitle")}</h3>
                <p className="extra-hint">{t("theory.glossaryHint")}</p>
              </div>
              <div className="glossary-controls">
                <input
                  type="search"
                  className="glossary-search"
                  value={glossQuery}
                  onChange={(e) => setGlossQuery(e.target.value)}
                  placeholder={lang === "id" ? "Cari istilah kimia..." : "Search chemical terms..."}
                  aria-label={lang === "id" ? "Cari istilah glosarium" : "Search glossary terms"}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setExpandAllGloss((v) => !v)}
                >
                  {expandAllGloss
                    ? lang === "id" ? "Tutup Semua" : "Collapse All"
                    : lang === "id" ? "Buka Semua" : "Expand All"}
                </button>
              </div>
            </div>

            {filteredGlossary.length > 0 ? (
              <div className="glossary">
                {filteredGlossary.map((item, i) => (
                  <details
                    key={i}
                    className="gloss-item"
                    open={expandAllGloss || Boolean(glossQuery.trim())}
                  >
                    <summary>
                      <span>{tl(item.term)}</span>
                      <span className="gloss-chev" aria-hidden="true">+</span>
                    </summary>
                    <p>{tl(item.def)}</p>
                  </details>
                ))}
              </div>
            ) : (
              <div className="glossary-empty" role="status">
                <p>
                  {lang === "id"
                    ? `Tidak ada istilah glosarium yang cocok dengan "${glossQuery}".`
                    : `No glossary terms match "${glossQuery}".`}
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setGlossQuery("")}
                >
                  {lang === "id" ? "Reset Pencarian" : "Reset Search"}
                </button>
              </div>
            )}
          </section>

          <section id="theory-refs" className="theory-extra panel">
            <h3>{t("theory.refsTitle")}</h3>
            <ol className="ref-list">
              {CONTENT.theoryRefs.map((ref, i) => (
                <li key={i}>{tl(ref)}</li>
              ))}
            </ol>
            <p className="extra-hint">{t("theory.refsNote")}</p>
          </section>
        </div>
      </div>
    </>
  );
}
