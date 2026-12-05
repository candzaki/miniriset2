"use client";

import { useEffect } from "react";
import { useUi } from "@/lib/store";

const TEXT_SELECTOR = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "p",
  "li",
  "blockquote",
  "figcaption",
  "dt",
  "dd",
  "summary",
  ".eyebrow",
  ".hero-lead",
  ".sec-lead",
  ".hero-stat",
  ".monograph-register",
].join(", ");

const SKIP_ANCESTOR_SELECTOR = [
  "button",
  "a",
  "nav",
  "svg",
  "canvas",
  "table",
  "form",
  ".lab3d-canvas-wrap",
  ".ui21-vplayer-overlay",
  ".no-elias-scroll",
  ".ui21-slide-up-root",
].join(", ");

const HEADING_TAGS = new Set(["H1", "H2", "H3", "H4", "H5"]);

/**
 * EliasTextScroll
 * Applies Elias author-hero style editorial scroll reveal to all text blocks
 * in the active section using a single IntersectionObserver + CSS GPU transforms.
 * Zero per-element scroll listeners — 60-120fps, print-safe, reduced-motion-safe.
 */
export function EliasTextScroll() {
  const activeSection = useUi((s) => s.section);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const sectionEl = document.getElementById(`section-${activeSection}`);
    if (!sectionEl) return;

    const observed = new WeakSet<Element>();
    let batchOrder = 0;
    let batchResetTimer = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const entering: HTMLElement[] = [];

        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            entering.push(el);
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.92) {
            // Reset only when scrolled completely below the viewport so
            // scrolling down again replays the editorial rise smoothly.
            el.setAttribute("data-elias-state", "hidden");
            el.style.removeProperty("--elias-delay");
          }
        }

        if (entering.length > 0) {
          // Sort top-to-bottom so stagger follows natural reading order
          entering.sort(
            (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top
          );

          for (const el of entering) {
            const delayMs = Math.min(batchOrder * 52, 310);
            batchOrder++;
            el.style.setProperty("--elias-delay", `${delayMs}ms`);
            el.setAttribute("data-elias-state", "visible");
          }

          window.clearTimeout(batchResetTimer);
          batchResetTimer = window.setTimeout(() => {
            batchOrder = 0;
          }, 140);
        }
      },
      {
        rootMargin: "0px 0px -4% 0px",
        threshold: 0.04,
      }
    );

    const registerTextNodes = () => {
      const nodes = sectionEl.querySelectorAll(TEXT_SELECTOR);
      nodes.forEach((node) => {
        if (observed.has(node)) return;
        const el = node as HTMLElement;

        // Skip nested interactive controls, SVG/Canvas, or elements already animated by SlideUpText
        if (el.closest(SKIP_ANCESTOR_SELECTOR)) return;
        if (el.querySelector(".ui21-slide-up-root")) return;
        if (!el.textContent || el.textContent.trim().length === 0) return;
        // Avoid double-wrapping nested text inside already tracked li/p
        if (el.parentElement?.closest("[data-elias-text]")) return;

        observed.add(el);
        const kind = HEADING_TAGS.has(el.tagName) ? "heading" : "body";
        el.setAttribute("data-elias-text", kind);
        el.setAttribute("data-elias-state", "hidden");
        observer.observe(el);
      });
    };

    // Reset existing elements on tab switch so the section enters with fresh editorial rhythm
    sectionEl.querySelectorAll<HTMLElement>("[data-elias-text]").forEach((el) => {
      el.setAttribute("data-elias-state", "hidden");
      el.style.removeProperty("--elias-delay");
    });

    registerTextNodes();

    // Watch for sub-tabs / dynamic content changes inside the active section
    let mutTimer = 0;
    const mutationObserver = new MutationObserver(() => {
      window.clearTimeout(mutTimer);
      mutTimer = window.setTimeout(registerTextNodes, 40);
    });

    mutationObserver.observe(sectionEl, {
      childList: true,
      subtree: true,
    });

    return () => {
      window.clearTimeout(batchResetTimer);
      window.clearTimeout(mutTimer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [activeSection]);

  return null;
}
