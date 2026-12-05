'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SlideUpText } from '@/components/ui/slide-up-text';

export interface ParallaxComponentProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  compact?: boolean;
}

export function ParallaxComponent({
  title = 'KAYU SECANG',
  subtitle = 'Ekstraksi Pewarna Alami · UV-Vis 540 nm · Green Chemistry',
  eyebrow = 'VIRTUAL LAB ETNOSAINS',
  compact = true,
}: ParallaxComponentProps) {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = parallaxRef.current;
    if (!root) return;

    const triggerElement = root.querySelector<HTMLElement>('[data-parallax-layers]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (triggerElement && !reduceMotion) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            fastScrollEnd: true,
          },
        });

        const layers = [
          { layer: '1', yPercent: 24 },
          { layer: '2', yPercent: 14 },
          { layer: '3', yPercent: 8 },
          { layer: '4', yPercent: 4 },
        ];

        layers.forEach((layerObj, idx) => {
          tl.to(
            triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
            {
              yPercent: layerObj.yPercent,
              force3D: true,
              ease: 'none',
            },
            idx === 0 ? undefined : '<',
          );
        });
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div className={compact ? 'parallax parallax--compact' : 'parallax'} ref={parallaxRef}>
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow" />
          <div data-parallax-layers className="parallax__layers">
            {/* Layer 1: Bespoke Secang Extraction Chemistry Studio Backdrop */}
            <img
              src="/assets/parallax/secang-hero-bg.jpg"
              loading="eager"
              width={1280}
              height={720}
              data-parallax-layer="1"
              alt="Laboratorium ekstraksi pewarna alami kayu secang dengan labu Erlenmeyer ekstrak brazilein merah delima"
              className="parallax__layer-img"
            />

            {/* Layer 2: Scientific UV-Vis 540 nm Absorption Curve & Brazilein Hex Lattice */}
            <svg
              data-parallax-layer="2"
              className="parallax__layer-svg"
              viewBox="0 0 1200 500"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="secang-spec-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffd51f" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#ff6fb0" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#c9f227" stopOpacity="0.12" />
                </linearGradient>
                <linearGradient id="secang-spec-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ff6fb0" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0d1612" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Subtle laboratory coordinate grid */}
              <g stroke="rgba(255,250,240,0.08)" strokeWidth="1">
                <line x1="0" y1="125" x2="1200" y2="125" />
                <line x1="0" y1="250" x2="1200" y2="250" />
                <line x1="0" y1="375" x2="1200" y2="375" />
                <line x1="240" y1="0" x2="240" y2="500" />
                <line x1="480" y1="0" x2="480" y2="500" />
                <line x1="720" y1="0" x2="720" y2="500" />
                <line x1="960" y1="0" x2="960" y2="500" />
              </g>
              {/* UV-Vis 540 nm Gaussian-like absorbance curve */}
              <path
                d="M 0 420 C 180 415, 310 390, 440 310 C 520 250, 560 155, 600 140 C 640 155, 680 260, 770 335 C 880 405, 1020 418, 1200 420 L 1200 500 L 0 500 Z"
                fill="url(#secang-spec-fill)"
              />
              <path
                d="M 0 420 C 180 415, 310 390, 440 310 C 520 250, 560 155, 600 140 C 640 155, 680 260, 770 335 C 880 405, 1020 418, 1200 420"
                fill="none"
                stroke="url(#secang-spec-grad)"
                strokeWidth="2.5"
              />
              {/* Brazilein aromatic rings silhouette accents */}
              <g fill="none" stroke="rgba(201,242,39,0.22)" strokeWidth="1.5">
                <polygon points="150,95 180,112 180,147 150,164 120,147 120,112" />
                <polygon points="210,112 240,129 240,164 210,181 180,164 180,129" />
                <polygon points="1030,90 1060,107 1060,142 1030,159 1000,142 1000,107" />
                <polygon points="970,107 1000,124 1000,159 970,176 940,159 940,124" />
              </g>
            </svg>

            {/* Layer 3: Crisp Neo-Grotesk Title (per-char) & Subtitle (per-word) on Scroll */}
            <div data-parallax-layer="3" className="parallax__layer-title">
              <span className="parallax__eyebrow">{eyebrow}</span>
              <h2 className="parallax__title">
                <SlideUpText text={title} mode="chars" stagger={0.022} duration={0.34} />
              </h2>
              <p className="parallax__subtitle">
                <SlideUpText text={subtitle} mode="words" stagger={0.022} duration={0.32} delay={0.1} />
              </p>
              <div className="parallax__chips" aria-hidden="true">
                <span>C₁₆H₁₂O₅ · Brazilein</span>
                <span>λmaks 540 nm</span>
                <span>40 – 80 °C</span>
              </div>
            </div>

            {/* Layer 4: Subtle Foreground Crimson-Botanical Depth Glow */}
            <div data-parallax-layer="4" className="parallax__layer-glow" aria-hidden="true" />
          </div>
          <div className="parallax__fade" />
        </div>
      </section>
    </div>
  );
}
