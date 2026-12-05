# DESIGN.md — VirtualLab Ekstraksi Kayu Secang (Huggo Tape Tactile System × 21st.dev)

## 1. Visual Direction & Dials
- **Archetype**: Tactile Craft Collage & Interactive Scientific Monograph (`/Downloads/huggo-tape-template` + `21st.dev`)
- **Dials**: `ENERGY 3 / RHYTHM 3 / MOTION 3`
- **Core Concept**: Every laboratory module floats as a physical paper-and-tape workbench deck pinned with peelable masking/washi tape strips, 3D multi-faceted tape rolls (`Roll3D`), die-cut scallop stickers (`HuggoBadge`, `Daisy`), and interactive GSAP ScrollTrigger storyboards.

## 2. Color & Atmospheric Polarity
- **Light Mode (Default — Huggo Tape Daylight Studio)**:
  - Canvas: `--bg: #c9f227` (`--ht-lime`), `--bg-2: #b8e319`, Header `--header-bg: #1f9e3c` (`--ht-grass`)
  - Paper Surfaces: `--surface: #fffaf0` (`--ht-paper`), `--surface-2: #fff2c2`, `--surface-3: #ffd4b8`
  - Ink & Hard Borders: `--ink: #3b1d0a` (`--ht-cocoa`, 14.78:1 on `#fffaf0`), `--body: #0d4f20` (`--ht-ink`, 9.36:1 on `#fffaf0`, 7.52:1 on `#c9f227`), `--border-strong: #3b1d0a`
  - Tactile Accents: `--ht-yellow: #ffd51f`, `--ht-pink: #ff6fb0`, `--ht-orange: #ff7a1a`, `--ht-peach: #ffc6a0`
- **Dark Mode (Huggo Botanical Night Studio)**:
  - Canvas: `--bg: #08220f`, `--surface: #11331a`, `--ink: #fffaf0`, `--body: #e7f9a8`, `--border-strong: #c9f227`
- **Chart Invariant**: `--grid`, `--axis`, `--chart-text`, and `--surface-solid` remain strict hex/`rgba()` values so `src/lib/charts.ts` (`toRgb()`) renders canvas plots without errors.

## 3. Typography & Scannable Hierarchy
- **Display & UI (`--font-display`, `--font-body`)**: `'Bricolage Grotesque'` (800 weight uppercase pill buttons, tight display headings).
- **Condensed Impact (`--font-cond`)**: `'Anton'` (giant kinetic headlines, tape print strips, and duct-taped footer wordmark).
- **Handwritten Lab Notes (`--font-hand`)**: `'Caveat'` (sticky-note to-do lists, margin annotations, peel hints).
- **Monospace Telemetry (`--font-mono`)**: `'IBM Plex Mono'` with `font-variant-numeric: tabular-nums` for `540 nm`, `CIE L*a*b*`, `K/S`, and pH readouts.

## 4. Layout, Spatial Architecture & Functional Flows
- **Header (`AppHeader.tsx`)**: Die-cut rotating `<HuggoBadge brand="SECANG" />`, mini `<RollFace>` chip, pink/yellow `.ht-bag`-styled `LOG DATA` counter pill, `SunMoonThemeToggle`, and `ID/EN` pill toggle.
- **Navigation (`LimelightNav.tsx`)**: Styled after `.ht-nav-links` with a cream paper pill bar, `2.5px solid #3b1d0a` border, `0 4px 0 #3b1d0a` hard shadow, yellow sliding indicator pill, and `⌘K` search trigger.
- **Section Decks (`FloatingLayerDeck.tsx`)**: All 8 sections remain mounted in DOM (`F-A` print invariant) and are wrapped in a 3D spring-tilted paper deck with a torn masking-tape top seam (`.deck-top-seam-tape`), peelable corner tapes (`masking` & `washi`), a floating `<Daisy>` sticker, and a `<RollFace>` horizon bar.
- **Interactive GSAP Storyboard (`HuggoTapeTemplate` in `beranda.tsx`)**: Full 3D 32-facet tape roll unrolling on scroll, drag-to-tape hero canvas, peelable collage cards, velocity-reactive wavy tape marquee, sticky masking-tape paint reveal, and 4 interactive reagent kit cards (`onSelectProduct`).
- **Footer (`AppFooter.tsx`)**: Peach `.ht-foot` canvas with a torn duct-tape top seam, 8-module sitemap, and a giant condensed `SECANG` wordmark crossed with duct-tape strips.
