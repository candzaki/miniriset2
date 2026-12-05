"use client";

import { useEffect, useRef, useState } from "react";
import type * as ThreeNS from "three";
import { cn } from "@/lib/utils";

export interface HelixStoryBeat {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
  colorA: string;
  colorB: string;
  accent: string;
}

export interface HelixRibbonHeroProps {
  /** Loops the scroll story automatically until the user scrolls or selects a chapter. */
  autoPlay?: boolean;
  lang?: "id" | "en";
  stories?: HelixStoryBeat[];
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  className?: string;
}

const STORIES_ID: HelixStoryBeat[] = [
  {
    index: "01",
    eyebrow: "CAESALPINIA SAPPAN L. · EKSTRAKSI TERMAL",
    title: "Kayu Secang & Heliks Kromofor",
    subtitle:
      "Serutan kayu secang melepaskan brazilin pada ekstraksi akuades 40–70 °C tanpa pelarut toksik, membentuk pita warna merah-ruby alami.",
    metricLabel: "Suhu Optimal",
    metricValue: "70 °C · 1:15 b/v",
    colorA: "#c9f227",
    colorB: "#ff6fb0",
    accent: "#ffd51f",
  },
  {
    index: "02",
    eyebrow: "OKSIDASI KONJUGASI · BRAZILIN → BRAZILEIN",
    title: "Transformasi Pita Molekul",
    subtitle:
      "Oksidasi gugus hidroksil memperpanjang sistem ikatan rangkap terkonjugasi, menggeser serapan ke spektrum tampak merah-magenta.",
    metricLabel: "Puncak Serapan",
    metricValue: "λ max = 540 nm",
    colorA: "#ff5c8a",
    colorB: "#c81d4e",
    accent: "#ffd51f",
  },
  {
    index: "03",
    eyebrow: "SPEKTROFOTOMETRI UV-VIS · HUKUM LAMBERT-BEER",
    title: "Presisi Absorbansi & CIE L*a*b*",
    subtitle:
      "Setiap kenaikan suhu ekstraksi meningkatkan absorbansi A₅₄₀ dan nilai kemerahan a* secara terukur pada kuvet 1 cm.",
    metricLabel: "Absorbansi Puncak",
    metricValue: "A = 1.42 · K/S ↑",
    colorA: "#ffd51f",
    colorB: "#e11d48",
    accent: "#c9f227",
  },
  {
    index: "04",
    eyebrow: "GREEN CHEMISTRY · INDIKATOR pH ALAMI",
    title: "Responsif dari Asam ke Basa",
    subtitle:
      "Brazilein berubah warna dari kuning cerah (pH 2), merah ruby (pH 7), hingga ungu-magenta pekat (pH 11) sebagai indikator ramah lingkungan.",
    metricLabel: "Rentang Warna",
    metricValue: "pH 1 — 13",
    colorA: "#c9f227",
    colorB: "#9333ea",
    accent: "#ff6fb0",
  },
];

const STORIES_EN: HelixStoryBeat[] = [
  {
    index: "01",
    eyebrow: "CAESALPINIA SAPPAN L. · THERMAL EXTRACTION",
    title: "Sappanwood & Chromophore Helix",
    subtitle:
      "Sappanwood shavings release brazilin in 40–70 °C aqueous extraction without toxic solvents, forming a vivid natural ruby-red ribbon.",
    metricLabel: "Optimal Temp",
    metricValue: "70 °C · 1:15 w/v",
    colorA: "#c9f227",
    colorB: "#ff6fb0",
    accent: "#ffd51f",
  },
  {
    index: "02",
    eyebrow: "CONJUGATED OXIDATION · BRAZILIN → BRAZILEIN",
    title: "Molecular Ribbon Shift",
    subtitle:
      "Oxidation extends the conjugated double-bond chromophore, shifting visible light absorption toward intense crimson-magenta.",
    metricLabel: "Peak Absorption",
    metricValue: "λ max = 540 nm",
    colorA: "#ff5c8a",
    colorB: "#c81d4e",
    accent: "#ffd51f",
  },
  {
    index: "03",
    eyebrow: "UV-VIS SPECTROPHOTOMETRY · BEER-LAMBERT LAW",
    title: "Absorbance & CIE L*a*b* Precision",
    subtitle:
      "Rising extraction temperature increases 540 nm absorbance and a* redness predictably across a 1 cm quartz cuvette.",
    metricLabel: "Peak Absorbance",
    metricValue: "A = 1.42 · K/S ↑",
    colorA: "#ffd51f",
    colorB: "#e11d48",
    accent: "#c9f227",
  },
  {
    index: "04",
    eyebrow: "GREEN CHEMISTRY · NATURAL pH INDICATOR",
    title: "Responsive from Acid to Base",
    subtitle:
      "Brazilein transitions from bright yellow (pH 2), ruby red (pH 7), to deep violet-magenta (pH 11) as an eco-friendly pH indicator.",
    metricLabel: "Color Spectrum",
    metricValue: "pH 1 — 13",
    colorA: "#c9f227",
    colorB: "#9333ea",
    accent: "#ff6fb0",
  },
];

function buildHelixRibbonGeometry(
  THREE: typeof ThreeNS,
  segmentsU = 190,
  segmentsV = 10
) {
  const geom = new THREE.BufferGeometry();
  const vertexCount = (segmentsU + 1) * (segmentsV + 1);
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;
    for (let j = 0; j <= segmentsV; j++) {
      const v = j / segmentsV;
      const idx = i * (segmentsV + 1) + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const a = i * (segmentsV + 1) + j;
      const b = (i + 1) * (segmentsV + 1) + j;
      const c = (i + 1) * (segmentsV + 1) + (j + 1);
      const d = i * (segmentsV + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geom.setIndex(indices);
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return { geom, segmentsU, segmentsV };
}

function updateHelixRibbonVertices(
  THREE: typeof ThreeNS,
  geom: ThreeNS.BufferGeometry,
  segmentsU: number,
  segmentsV: number,
  time: number,
  progress: number,
  cA: ThreeNS.Color,
  cB: ThreeNS.Color,
  cAccent: ThreeNS.Color,
  phaseOffset = 0,
  ribbonHalfWidth = 0.54,
  radiusMul = 1
) {
  const posAttr = geom.getAttribute("position") as ThreeNS.BufferAttribute;
  const colAttr = geom.getAttribute("color") as ThreeNS.BufferAttribute;
  const pos = posAttr.array as Float32Array;
  const col = colAttr.array as Float32Array;

  const tmpColor = new THREE.Color();
  const turns = 2.65 + Math.sin(progress * Math.PI) * 0.65;
  const radiusBase = (1.62 + Math.cos(progress * Math.PI * 2) * 0.22) * radiusMul;
  const spanX = 9.5;

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;
    const uCentered = u - 0.5;
    const angle =
      u * Math.PI * 2 * turns + time * 0.55 + progress * Math.PI * 2.4 + phaseOffset;

    const taper = Math.sin(u * Math.PI);
    const widthScale = 0.3 + 0.7 * Math.pow(taper, 0.55);
    const r = radiusBase * (0.72 + 0.34 * taper);

    const cx = uCentered * spanX;
    const cy = Math.sin(angle) * r * 0.72 + Math.sin(u * 6.0 - time * 0.9 + phaseOffset) * 0.13;
    const cz = Math.cos(angle) * r;

    const twist = angle * 1.15 + u * Math.PI * 1.5 + progress * 2.2;
    const ny = Math.cos(twist);
    const nz = -Math.sin(twist);
    const nx = Math.sin(twist * 0.5) * 0.22;

    if (u < 0.5) {
      tmpColor.lerpColors(cA, cB, u * 2);
    } else {
      tmpColor.lerpColors(cB, cAccent, (u - 0.5) * 2);
    }

    for (let j = 0; j <= segmentsV; j++) {
      const v = j / segmentsV - 0.5;
      const idx = i * (segmentsV + 1) + j;
      const w = v * ribbonHalfWidth * 2 * widthScale;
      const camber = (0.25 - v * v) * 0.22;

      pos[idx * 3] = cx + nx * w;
      pos[idx * 3 + 1] = cy + ny * w + camber * Math.sin(angle);
      pos[idx * 3 + 2] = cz + nz * w + camber * Math.cos(angle);

      const edgeBoost = 1 + Math.abs(v) * 0.34;
      col[idx * 3] = Math.min(1, tmpColor.r * edgeBoost);
      col[idx * 3 + 1] = Math.min(1, tmpColor.g * edgeBoost);
      col[idx * 3 + 2] = Math.min(1, tmpColor.b * edgeBoost);
    }
  }

  posAttr.needsUpdate = true;
  colAttr.needsUpdate = true;
  geom.computeVertexNormals();
}

export function HelixRibbonHero({
  autoPlay = true,
  lang = "id",
  stories,
  onPrimaryAction,
  primaryActionLabel,
  className,
}: HelixRibbonHeroProps) {
  const activeStories = stories ?? (lang === "en" ? STORIES_EN : STORIES_ID);
  const ctaLabel =
    primaryActionLabel ?? (lang === "en" ? "Enter 3D Lab" : "Masuk Lab 3D");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [activeBeat, setActiveBeat] = useState(0);
  const [progressUi, setProgressUi] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);

  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoPlayRef = useRef(autoPlay);
  const visibleRef = useRef(true);
  const pointerRef = useRef({ x: 0, y: 0 });
  const manualTargetRef = useRef<number | null>(null);

  useEffect(() => {
    autoPlayRef.current = isAutoPlaying;
  }, [isAutoPlaying]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.72);
      const scrolled = -rect.top;

      if (scrolled > 18 && scrolled < scrollable + 120) {
        if (autoPlayRef.current) {
          autoPlayRef.current = false;
          setIsAutoPlaying(false);
        }
        manualTargetRef.current = null;
        targetProgressRef.current = Math.max(0, Math.min(1, scrolled / scrollable));
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Dynamically load Three.js so it shares the code-split vendor-three chunk cleanly
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    import("three").then((THREE) => {
      if (disposed || !host) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        40,
        Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
        0.1,
        60
      );
      camera.position.set(0, 0.25, 7.2);

      let renderer: ThreeNS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.88);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.3);
      keyLight.position.set(5, 6, 7);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xc9f227, 1.9);
      rimLight.position.set(-6, -3, 4);
      scene.add(rimLight);

      const pinkLight = new THREE.PointLight(0xff6fb0, 2.5, 22);
      pinkLight.position.set(2.5, -2.2, 4.2);
      scene.add(pinkLight);

      // Strand 1: Primary sculptural clearcoat helical ribbon
      const primary = buildHelixRibbonGeometry(THREE, 190, 10);
      const ribbonMat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.22,
        metalness: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide,
      });
      const ribbonMesh = new THREE.Mesh(primary.geom, ribbonMat);

      // Strand 2: Counter-phase translucent iridescent ribbon (Double Helix!)
      const secondary = buildHelixRibbonGeometry(THREE, 150, 8);
      const secondaryMat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.28,
        metalness: 0.15,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.56,
        side: THREE.DoubleSide,
      });
      const secondaryMesh = new THREE.Mesh(secondary.geom, secondaryMat);

      // Fine scientific wireframe overlay on primary strand
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      });
      const wireMesh = new THREE.Mesh(primary.geom, wireMat);
      wireMesh.scale.set(1.014, 1.014, 1.014);

      // Floating chromophore micro-sparks
      const sparkCount = 96;
      const sparkPos = new Float32Array(sparkCount * 3);
      for (let i = 0; i < sparkCount; i++) {
        const t = (i / sparkCount) * Math.PI * 6;
        const r = 1.35 + (i % 7) * 0.28;
        sparkPos[i * 3] = i / sparkCount * 9.6 - 4.8;
        sparkPos[i * 3 + 1] = Math.sin(t) * r * 0.85;
        sparkPos[i * 3 + 2] = Math.cos(t) * r;
      }
      const sparkGeom = new THREE.BufferGeometry();
      sparkGeom.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
      const sparkMat = new THREE.PointsMaterial({
        color: 0xc9f227,
        size: 0.068,
        transparent: true,
        opacity: 0.74,
      });
      const sparks = new THREE.Points(sparkGeom, sparkMat);

      const ribbonGroup = new THREE.Group();
      ribbonGroup.add(ribbonMesh, secondaryMesh, wireMesh, sparks);
      scene.add(ribbonGroup);

      const ro = new ResizeObserver(() => {
        if (!host) return;
        const w = Math.max(1, host.clientWidth);
        const h = Math.max(1, host.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      ro.observe(host);

      const io = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? false;
        },
        { threshold: 0.02 }
      );
      io.observe(host);

      const cA = new THREE.Color();
      const cB = new THREE.Color();
      const cAcc = new THREE.Color();
      const nextA = new THREE.Color();
      const nextB = new THREE.Color();
      const nextAcc = new THREE.Color();

      let rafId = 0;
      let lastTime = performance.now();
      let elapsed = 0;
      let lastBeatIdx = -1;
      let lastUiTick = 0;

      const animate = (now: number) => {
        rafId = requestAnimationFrame(animate);
        if (!visibleRef.current) {
          lastTime = now;
          return;
        }

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += reducedMotion ? dt * 0.15 : dt;

        if (manualTargetRef.current !== null) {
          targetProgressRef.current = manualTargetRef.current;
        } else if (autoPlayRef.current && !reducedMotion) {
          targetProgressRef.current = (targetProgressRef.current + dt * 0.062) % 1;
        }

        const diff = targetProgressRef.current - progressRef.current;
        if (autoPlayRef.current && diff < -0.5) {
          progressRef.current = targetProgressRef.current;
        } else {
          progressRef.current += diff * Math.min(1, dt * 6.5);
        }

        const p = progressRef.current;
        const count = activeStories.length;
        const scaled = p * count;
        const beatIdx = Math.min(count - 1, Math.floor(scaled));
        const nextIdx = (beatIdx + 1) % count;
        const localT = scaled - Math.floor(scaled);

        cA.set(activeStories[beatIdx].colorA);
        cB.set(activeStories[beatIdx].colorB);
        cAcc.set(activeStories[beatIdx].accent);
        nextA.set(activeStories[nextIdx].colorA);
        nextB.set(activeStories[nextIdx].colorB);
        nextAcc.set(activeStories[nextIdx].accent);

        const blend = Math.max(0, (localT - 0.65) / 0.35);
        cA.lerp(nextA, blend);
        cB.lerp(nextB, blend);
        cAcc.lerp(nextAcc, blend);

        updateHelixRibbonVertices(
          THREE,
          primary.geom,
          primary.segmentsU,
          primary.segmentsV,
          elapsed,
          p,
          cA,
          cB,
          cAcc,
          0,
          0.54,
          1
        );

        updateHelixRibbonVertices(
          THREE,
          secondary.geom,
          secondary.segmentsU,
          secondary.segmentsV,
          elapsed * 0.92,
          p,
          cAcc,
          cA,
          cB,
          Math.PI,
          0.26,
          0.86
        );

        const targetRotY = pointerRef.current.x * 0.24 + Math.sin(p * Math.PI * 2) * 0.18;
        const targetRotX = -pointerRef.current.y * 0.18 + Math.cos(p * Math.PI) * 0.14;
        ribbonGroup.rotation.y += (targetRotY - ribbonGroup.rotation.y) * 0.08;
        ribbonGroup.rotation.x += (targetRotX - ribbonGroup.rotation.x) * 0.08;
        ribbonGroup.rotation.z = -0.14 + Math.sin(elapsed * 0.35) * 0.05;

        sparks.rotation.x = elapsed * 0.12;
        sparkMat.color.copy(cAcc);
        pinkLight.color.copy(cB);

        renderer.render(scene, camera);

        if (beatIdx !== lastBeatIdx) {
          lastBeatIdx = beatIdx;
          setActiveBeat(beatIdx);
        }
        if (now - lastUiTick > 66) {
          lastUiTick = now;
          setProgressUi(p);
        }
      };

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        io.disconnect();
        primary.geom.dispose();
        secondary.geom.dispose();
        ribbonMat.dispose();
        secondaryMat.dispose();
        wireMat.dispose();
        sparkGeom.dispose();
        sparkMat.dispose();
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, [activeStories]);

  const beat = activeStories[activeBeat] ?? activeStories[0];

  const handleSelectBeat = (idx: number) => {
    const safeIdx = ((idx % activeStories.length) + activeStories.length) % activeStories.length;
    setIsAutoPlaying(false);
    autoPlayRef.current = false;
    const p = (safeIdx + 0.15) / activeStories.length;
    manualTargetRef.current = p;
    targetProgressRef.current = p;
    setActiveBeat(safeIdx);
  };

  return (
    <section
      ref={containerRef}
      className={cn("helix-hero-shell", className)}
      aria-label="Helix Ribbon Interactive Story Hero"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
    >
      <div className="helix-hero-sticky">
        <div ref={canvasHostRef} className="helix-hero-canvas" aria-hidden="true" />
        <div className="helix-hero-vignette" aria-hidden="true" />

        <div className="helix-hero-topbar">
          <div className="helix-hero-badge">
            <span className="helix-dot-pulse" style={{ background: beat.colorA }} />
            <span>{beat.eyebrow}</span>
          </div>

          <button
            type="button"
            className="helix-autoplay-btn"
            onClick={() => {
              const next = !isAutoPlaying;
              setIsAutoPlaying(next);
              autoPlayRef.current = next;
              if (next) manualTargetRef.current = null;
            }}
          >
            {isAutoPlaying ? "Auto Story · ON" : "Auto Story · PAUSED"}
          </button>
        </div>

        <div className="helix-hero-content" key={`${lang}-${beat.index}`}>
          <div className="helix-hero-copy">
            <span className="helix-beat-num">
              {beat.index} / 0{activeStories.length}
            </span>
            <h1 className="helix-beat-title">{beat.title}</h1>
            <p className="helix-beat-sub">{beat.subtitle}</p>
          </div>

          <div className="helix-hero-aside">
            <div className="helix-metric-card">
              <span className="helix-metric-k">{beat.metricLabel}</span>
              <strong className="helix-metric-v">{beat.metricValue}</strong>
            </div>

            {onPrimaryAction && (
              <button
                type="button"
                className="btn btn-primary helix-cta-btn"
                onClick={onPrimaryAction}
              >
                {ctaLabel}
              </button>
            )}
          </div>
        </div>

        <div className="helix-hero-footer">
          <div className="helix-rail-track" aria-hidden="true">
            <div
              className="helix-rail-fill"
              style={{
                transform: `scaleX(${Math.max(0.03, progressUi)})`,
                background: `linear-gradient(90deg, ${beat.colorA}, ${beat.colorB})`,
              }}
            />
          </div>

          <div
            className="helix-chapter-pills"
            role="tablist"
            aria-label="Story Chapters"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                handleSelectBeat(activeBeat + 1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                handleSelectBeat(activeBeat - 1);
              }
            }}
          >
            {activeStories.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                role="tab"
                aria-selected={idx === activeBeat}
                className={cn("helix-chapter-pill", idx === activeBeat && "is-active")}
                onClick={() => handleSelectBeat(idx)}
              >
                <span>{s.index}</span>
                <span className="helix-pill-label">
                  {s.title.split(" ").slice(0, 2).join(" ")}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HelixRibbonHero;
