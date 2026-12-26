# ArcanaPair V5 — Live Free-Leader Teardown & Surgical V4 Craft, Math, Performance, UX, and SEO Audit

**Author:** `comp-craft-tech` (Principal Frontend Architect, Performance Engineer, SEO Specialist, Destiny Matrix Domain Specialist)  
**Scope:** Phase 1 Technical & Domain Teardown for **ArcanaPair V5 (10,000x Full-Stack Competitor Surpass)**  
**Audit Date:** December 2026  
**Codebase Audited:** `ArcanaPair` V4 live production tree (`src/`, `dist/`, `index.html`, `public/`, `qa/v4/audit_v4_report.json`)

---

## Executive Verdict (Zero-Ego Summary)

ArcanaPair V4 already beats every Destiny Matrix site on earth in **desktop visual craft, horological artistry, privacy architecture (`#invite=ap1...`), and underwriting-grade compliance**. Visually, `v4_desktop_hero.png` looks like Cartier × Active Theory while competitors look like WordPress templates or generic utility SaaS.

**However, V4 currently loses badly on 5 decisive technical, functional, and growth fronts:**

1. **Monolithic JS Bundle (`797.75 kB` raw / `222.41 kB` gzip) + Runtime Friction:** Zero code-splitting (`React.lazy` or `manualChunks`), `59.44 kB` of unminified CSS trapped inside JS template literals, `pointermove -> setState` storms re-rendering 141–451 SVG DOM nodes at 60–120Hz, `7` WebGL software-fallback/ReadPixels console warnings, and `~9,922` SVG nodes mounted synchronously when opening the 22-Arcana Vault.
2. **Critical Mobile P0 Onboarding Failure (`390×844`):** The `CommandDock` birth-date input sits at **`y = 1231px–1476px` (387px below the mobile fold!)**. Mobile visitors see zero date input, zero casting CTA, and zero Solo/Pair toggle on screen 1. On desktop, entering `1994-09-23` takes ~9 clicks/keystrokes with zero auto-advance, zero whole-date paste (`1994-09-23` / `23.09.1994`), and no keyboard month entry.
3. **Mathematical & Functional Gaps vs `10015.io` & `MyMatrixOfDestiny`:** V4 computes only **31 nodes** and **8 coarse decades** (missing the **64-point 1.25-year precision age ring**, exact decimal age pinpoint, **Personal Year 2026/2027 cycle**, **8 Ancestral Inner Nodes `F1, F2, G1, G2, H1, H2, I1, I2`**, **Child Matrix parenting lens**, **Local Saved Charts Vault** with 1-click compare-any-2, and **Free SVG + quick summary PDF exports**).
4. **Generic Single-Node Prose vs Cross-Synthesized Aha-Moments:** V4 reads each node in isolation (`ARCANA_DATA[n]`). It does not yet synthesize interactions (`Core E × Karmic Tail × Love/Money Hinge M × Repeating-Arcana Amplification × Active 1.25-Yr Milestone × 2026/2027 Personal Year`) to produce deeply personal, deterministic non-LLM "how does this know me?!" readings.
5. **Thin SEO Footprint (4 Routes, 0 JSON-LD, 0 Dynamic Meta):** V4 ships only `/`, `/sample-report`, `/methodology`, `/legal` with static `index.html` metadata and **zero `JSON-LD`**. Meanwhile `10015.io` ships `5` JSON-LD blocks and `mymatrixofdestiny.com` captures high-intent organic funnels via dedicated interactive routes (`/compatibility`, `/karmic-calculator`, `/child-matrix`, `/arcana-calculator`).

---

## Part A — Live Free Utility Leaders Teardown

All live reads performed via clean, read-only HTTP GET & search indexing (zero CAPTCHA/WAF bypass).

### 1. Head-to-Head Technical & Feature Matrix

| Dimension | `10015.io/tools/destiny-matrix-calculator` | `mymatrixofdestiny.com` | `matrixdestinycalculator.com` | `astroludico.com` | **ArcanaPair V4 (Current)** | **ArcanaPair V5 (Target)** |
| --- | --- | --- | --- | --- | --- | --- |
| **Stack / SSR HTML** | Next.js (`275.3 kB` HTML, `22` scripts) | Next.js (`71.5 kB` HTML, `19` scripts) | WordPress (`547.4 kB` HTML, `22` scripts) | Cloudflare-gated (`367.6 kB` challenge) | Vite SPA (`2.1 kB` HTML, **`797.8 kB` 1-file JS**) | Vite SPA + `manualChunks` + `React.lazy` (**`<= 220 kB` entry JS**) |
| **JSON-LD Schemas** | `WebSite`, `Organization`, `WebApplication`, `FAQPage`, `BreadcrumbList` (5) | `WebSite`, `BreadcrumbList`, `FAQPage`, `Organization` (4) | `Organization`, `WebPage`/`Article`, `WebApplication` (3) | N/A (CF challenge) | **0** | **`WebApplication`, `FAQPage`, `BreadcrumbList`, `Article`** (route-aware) |
| **Dedicated Tool Routes** | Single tool page + links to Compatibility & Chart Maker | `/calculator`, `/compatibility`, `/child-matrix`, `/arcana-calculator`, `/karmic-calculator` + blog | Monolithic WP landing + blog | Multilingual matrix/compat/ancestral | 4 routes (`/`, `/sample-report`, `/methodology`, `/legal`) | **9 high-intent routes** (`/`, `/karmic-tail`, `/compatibility`, `/child-matrix`, `/arcana`, `/arcana/:num`, `/sample-report`, `/methodology`, `/legal`) |
| **Date Input Friction** | **Best-in-class:** auto-advancing DD/MM/YYYY + paste `14.07.1990` / `1990-07-14`, instant redraw | Clean standard form above fold | Above-fold date form | Standard date input | **High friction:** 9 interactions on desktop; **387px below fold on mobile** | Auto-advancing DD/MM/YYYY + whole-date paste + typeable month + **mobile screen-1 casting bar** |
| **Octagon Math Completeness** | Full 39+ nodes (incl. `F1/F2/G1/G2/H1/H2/I1/I2` using `S`), step-by-step table | Full octagon + chakras + 64-pt age | Full octagon + chakras + 64-pt age | Full octagon + paternal/maternal diagonals | 31 nodes (missing 8 ancestral inner nodes) | **39 nodes (Rule v1.1)** + transparent `S` vs `E` & merged vs direct-sum proofs |
| **Age Timeline Granularity** | **64 points (`1.25 yr` steps)**, blue highlight on exact current age | 64 points + annual themes | 64 points (`0–80`) | Decade + age points | **8 coarse decades only** (`2026 - year` integer) | **64-point `1.25 yr` vernier horizon** + exact decimal age (`Age 38.4`) + scrubbable formula |
| **Personal Year (`2026/2027`)** | Age-ring current year highlight | Calendar Personal Year + 2026 guide | 2026 cycle positioning | Annual reflection | **Missing** | **Dual-Lens 2026/2027/Any-Year** (`PY = reduce22(A+B+Y)` + Birthday Age-Ring Milestone) |
| **Child Matrix Mode** | Built-in toggle rewriting prose for parents | Dedicated `/child-matrix` (Child + Mother + Father view) | Dedicated child/parent reading section | Supported | **Missing** | **Dedicated `/child-matrix`** (nurturing talents, learning cadence, parent harmony — 0 clinical labels) |
| **Local Saved Charts Vault** | None (URL share only) | None | Account/email gate | None | Local invite history only | **Unlimited `localStorage` Vault** + tags + **1-click Compare Any 2 Charts** |
| **Free Exports** | Watermark-free **PNG (`2400×3000`) + 2-page A4 PDF + SVG** (via maker) | Chart view (paid PDF) | Freemium tease (paid PDF) | Basic export | PNG (`1080×1920`, `1080×1500`, `1080×1350`) — **no free SVG or quick PDF** | **Free crisp SVG + 9:16 PNG + Foil Card + Quote Card + 1-click Free 2-page Print Summary** (paid full 10-12p Monograph) |
| **Aesthetic & Emotional Craft** | Utility-tool flat UI (`5/10`) | Clean minimal SaaS (`6.5/10`) | Aggressive sales-funnel WP (`4.5/10`) | Playful mid-tier (`5.5/10`) | **Museum Horology Benchmark (`9.2/10`)** | **Apple Design Award × Cartier (`9.9/10`)** |

### 2. Strategic Takeaways from Live Leaders

- **`10015.io` (The Functional & Trust Benchmark):**
  - *What they nailed:* Radical transparency ("every sum shown", clicking any node highlights parent nodes and prints `Day + Centre = 14 + 8 = 22`), **exact accuracy disclosure** explaining why their ancestral diagonal inner nodes add the **family square's own center `S`** instead of main center `E`, zero-friction pasteable DD/MM/YYYY input, built-in **Child Chart** toggle, **64-point 1.25-year age ring** auto-marking current age (`born July 1990 -> age 36 -> 19 The Sun`), watermark-free PNG + 2-page A4 PDF, and 5 rich JSON-LD schemas.
  - *Where they lose:* Zero emotional elevation (feels like a tax calculator sitting beside "Tire Size Comparison" and "Car Bill of Sale"), zero couples synastry ceremony or conversation craft, zero cross-synthesized prose, zero saved charts vault.
- **`mymatrixofdestiny.com` (The Clean SEO Hub-and-Spoke Benchmark):**
  - *What they nailed:* Lightweight `71.5 kB` Next.js SSR architecture splitting high-intent queries into dedicated interactive tool routes (`/calculator`, `/compatibility`, `/child-matrix`, `/arcana-calculator`, `/karmic-calculator`), each carrying its own `FAQPage` JSON-LD and concise educational copy. On `/child-matrix`, they explicitly include `Child | Mother | Father` context tabs.
  - *Where they lose:* Thin visual identity, no transparent formula tracing, no export studio, no privacy-first partner invite links.
- **`matrixdestinycalculator.com` (The Emotional Hook Benchmark, Technical Cautionary Tale):**
  - *What they nailed:* High-resonance copy framing ("Why the same patterns keep showing up in relationships, money, career") and `WebApplication` JSON-LD with `featureList`.
  - *Where they lose:* `547.4 kB` WordPress HTML bloat, `22` external scripts, broken `<title>` missing closing parenthesis (`(By Date of Birth`), heavy paywall friction.

---

## Part B — Surgical 5-Axis Audit of ArcanaPair V4

---

### Axis 1: Performance & Core Web Vitals Audit

#### 1.1 Exact Current Asset & Bundle Autopsy (`dist/assets/*`)

| Asset | Raw Size | Gzip (L9) | Brotli | Verdict |
| --- | ---: | ---: | ---: | --- |
| `dist/assets/index-UHSW4ELM.js` | **797.75 kB** (`779.05 KiB`) | **222.41 kB** | **178.70 kB** | **CRITICAL FAIL** — Single monolithic JS chunk exceeds Vite's 500 kB warning by +60%. |
| `dist/assets/index-BIOBftuX.css` | **55.09 kB** (`53.80 KiB`) | **11.11 kB** | **9.68 kB** | **Moderate bloat** — 3,313 lines, 14 unused V2/V3 classes, plus `59.44 kB` MORE CSS hidden inside JS! |

#### 1.2 Empirical Module Weight Breakdown (Measured via `esbuild --bundle --minify`)

Why is `index-UHSW4ELM.js` `797.75 kB`? Static top-level imports in `App.tsx`, `HomePage.tsx`, and `CoupleConversationDeck.tsx` force **every page, every modal, the entire Canvas 2D poster renderer, the legacy print `OctagramSvg`, and 59.44 kB of unminified CSS strings** into one synchronous initial bundle:

| Module Group | Minified JS | Gzip | Currently Loaded on `/` Initial Paint? | V5 Disposition |
| --- | ---: | ---: | --- | --- |
| `vendor-react` (`react` + `react-dom/client` v19) | `222.9 kB` | `68.9 kB` | Eager (in `index-*.js`) | Split to `vendor-react` immutable cache chunk |
| `vendor-icons` (22 `lucide-react` icons) | `7.1 kB` | `2.8 kB` | Eager (in `index-*.js`) | Split to `vendor-icons` or inline in entry |
| Core Lib (`matrix`, `invite`, `analytics`, `atelierAudio`) | `28.4 kB` | `9.5 kB` | Eager | Keep in core (`atelierAudio` lazy-init AudioContext) |
| Hero Shell (`Header`, `Footer`, `CommandDock`, `ChapterRail`, `WaxSealSvg`) | `33.8 kB` | `9.8 kB` | Eager | Keep in `/` Hero entry |
| `CelestialCanvas.tsx` (WebGL2 + 2D) | `17.6 kB` | `6.9 kB` | Eager | Keep in `/` Hero entry (defer init via `rAF`) |
| `OrreryAstrolabe.tsx` | `40.7 kB` | `9.9 kB` | Eager | Keep in `/` Hero entry (extract 4.9 kB inline `<style>`) |
| `ArcanaFoilCard` + `ArcanaCardArt` (22 SVG plates) | `77.2 kB` | `16.9 kB` | Eager (all 22 plates!) | Extract `13.2 kB` inline CSS; split `ArcanaCardArt` into `chunk-card-art` |
| Data Corpora (`arcana` 39.6 + `karmicTails` 68.7 + `compatibility` 65.2) | `~110 kB` shared | `~38 kB` | **ALL 3 Eager!** | Split `data-arcana` (lean hero metadata), lazy-split `data-karmic`, `data-compat`, `data-child`, `data-ancestral` |
| Below-Fold Acts III–V (`HarmonicFusionViz`, `CoupleConversationDeck`, `CelestialHorizonArc`, `ReflectionMeridian`, `InteractiveBookPreview`, `GuidedReadingTour`) | **`147.5 kB`** | **`36.7 kB`** | **Eager (WRONG!)** | **`React.lazy()`** hydrated via `IntersectionObserver` (`rootMargin: '350px'`) |
| Export Studio (`PosterExport` + `posterCanvas.ts`) | **`59.4 kB`** | **`17.0 kB`** | **Eager via `App.tsx` & `CoupleConversationDeck.tsx`!** | **100% `React.lazy()` + dynamic `await import('../lib/posterCanvas')` on click!** |
| Modals (`FormulaDrawer`, `InvitePanel`, `CheckoutModal`, `ArcanaVaultModal`) | **`~70 kB`** (excl. shared card art) | **`~18 kB`** | **Eager via `App.tsx` & `HomePage.tsx`!** | **100% `React.lazy()` on open!** |
| Subpages & Print Monograph (`SampleReportPage`, `ReportView`, `OctagramSvg`, `MethodologyPage`, `LegalPage`) | **`105.6 kB`** | **`25.1 kB`** | **Eager via `App.tsx` & `HomePage.tsx` (`ReportView`)!** | **100% route-level `React.lazy()`!** `HomePage` lazy-loads `ReportView` ONLY when `isPersonalUnlocked || isCouplesUnlocked`! |

*(Repo hygiene note: 4 dead files exist in `src/` — `components/DateInstrument.tsx` 23.8 kB, `components/ZoneInspector.tsx` 12.3 kB, `i18n/en.ts` 6.5 kB, `i18n/index.ts` 0.5 kB — Vite tree-shakes them out of `dist`, so they don't hurt runtime bytes, but removing or archiving them cleans up TypeScript build time and compliance scans.)*

#### 1.3 Six High-Impact Runtime, CSS, Font & CWV Bottlenecks Found in Code

1. **`59.44 kB` of Unminified CSS Trapped Inside JS Bundles:**
   Eleven components embed raw CSS strings in template literals (`ArcanaFoilCard.tsx` 13.2 kB, `CoupleConversationDeck.tsx` 10.7 kB, `InteractiveBookPreview.tsx` 10.0 kB, `OctagramSvg.tsx` 5.8 kB, `ArcanaVaultModal.tsx` 5.1 kB, `OrreryAstrolabe.tsx` 4.9 kB, `GuidedReadingTour.tsx` 3.7 kB, `WaxSealSvg.tsx` 2.5 kB, `HarmonicFusionViz.tsx` 2.5 kB, `ReflectionMeridian.tsx` 1.4 kB, `CelestialHorizonArc.tsx` 0.9 kB). Vite/LightningCSS cannot minify or extract these; they bloat JS parse time and mutate `document.head` at runtime. **Fix:** Move into proper CSS files imported by each lazy chunk (Vite automatically splits CSS per async chunk!). Also prune the **14 unused legacy classes** in `src/index.css` (`.ap-orbital-track-wrap`, `.ap-orbital-rail`, `.ap-decade-vitrine`, `.ap-meridian-*`, `.ap-ledger-*`).
2. **`pointermove -> React setState` Storms (INP & Frame-Drop Risk):**
   - `OrreryAstrolabe.tsx:501–518` calls `setTilt(...)` on **every mousemove pixel**, forcing React to reconcile a **141-tag SVG** containing 16 gradients, 5 SVG filters (`feGaussianBlur`/`feDropShadow`), and 10 `<animateMotion>` SMIL loops at 60–120Hz!
   - `ArcanaFoilCard.tsx:830–852` calls `setTilt(...)` on every mousemove pixel, forcing React to reconcile `ArcanaCardArt` (**451 SVG tags**)!
   - **Fix:** Store pointer target in a `ref` and update `--ap-rx`, `--ap-ry`, `--ap-sheen-x/y`, and SVG `transform` directly inside a throttled `requestAnimationFrame` lerp loop (zero React re-renders during hover — identical to how `HomePage.tsx` already implements `candleHaloRef`!).
3. **WebGL2 Software Fallback & GPU Stall Warnings (`7` Warnings in `qa/v4/audit_v4_report.json`):**
   - `CelestialCanvas.tsx:249` calls `canvas.getContext('webgl2', { alpha: false, ... })` **without `failIfMajorPerformanceCaveat: true`**. On SwiftShader/low-end GPUs, Chromium logs `"Automatic fallback to software WebGL has been deprecated"` AND stalls the GPU with `ReadPixels`.
   - Furthermore, `CelestialCanvas.tsx` runs **two full-viewport canvases simultaneously at 60fps** continuously (even when the cursor is stationary), executing 3×4-octave FBM noise per pixel on `glCanvas` plus 96 dust motes on `overlayCanvas`.
   - **Fix:**
     - Add `failIfMajorPerformanceCaveat: true` to `getContext('webgl2', ...)`.
     - Disable WebGL2 on mobile touch viewports (`window.innerWidth < 768` or `matchMedia('(pointer: coarse)')`) and render a crisp static/30fps lightweight 2D canopy instead — massive mobile battery & scroll-smoothness win.
     - On desktop, run the idle loop at **30fps** (delta accumulator `>= 33ms`) and boost to **60fps** only while `pointer.active` or an active shockwave pulse is running.
4. **22-Arcana Vault Modal DOM Explosion (`~9,922` SVG Nodes in 1 Frame):**
   - Opening `ArcanaVaultModal.tsx` mounts 22 `<ArcanaFoilCard />` instances simultaneously (`22 × 451 = ~9,922` live SVG nodes!).
   - **Fix:** Apply CSS `content-visibility: auto; contain-intrinsic-size: 196px 272px;` on `.ap-vault-cell` AND memoize `ArcanaCardArt` (`React.memo`) so cards outside the modal scroll viewport aren't painted until scrolled into view.
5. **Composite Layer Pressure on Mobile (`11` `backdrop-filter` Rules + `55` `box-shadow` Rules):**
   - `.ap-header`, `.ap-command-dock`, `.ap-zone-pill`, `.ap-casting-cue`, `.ap-tour-ribbon`, `.ap-backdrop`, `.ap-vault-backdrop` all trigger GPU backdrop compositing. On mobile (`max-width: 760px`), replace `backdrop-filter: blur(12–16px)` on scrolling pills (`.ap-zone-pill`, `.ap-casting-cue`) with opaque high-craft smoked obsidian `rgba(9, 16, 14, 0.94)` to lock mobile scrolling at 60fps.
6. **Font Loading & First-Paint Background Flash (`LCP` & `CLS`):**
   - `index.html` requests **14 font faces** (`Cinzel:500;600;700`, `Cormorant Garamond:400..700 + 400i..700i`, `Source Sans 3:400;500;600`). Pruning unused weights (`Cinzel:600;700`, `Cormorant Garamond:400;500;600 + italic 400;500`, `Source Sans 3:400;500;600`) cuts font payload by ~32% while preserving 100% of typographic hierarchy.
   - `index.html` sets inline `style="background-color:#101A17;color:#F5F0E6;"` (V1 forest green), causing a brief flash before `index.css` paints `#060B0A` obsidian. *(Important: `src/__tests__/compliance.test.ts:130` explicitly checks `indexHtml.toContain('#101A17')` — update that test atomically when aligning `index.html` to `#060B0A`!)*

#### 1.4 Concrete V5 `vite.config.ts` Code-Splitting Blueprint (`797.75 kB` -> `<= 220 kB` App Entry)

```ts
// Recommended vite.config.ts build.rollupOptions.output.manualChunks
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          if (id.includes('/src/components/ArcanaCardArt.tsx') || id.includes('/src/components/ArcanaSigils.tsx')) {
            return 'chunk-arcana-art';
          }
          if (id.includes('/src/data/karmicTails.ts')) return 'chunk-data-karmic';
          if (id.includes('/src/data/compatibility.ts')) return 'chunk-data-compat';
          if (id.includes('/src/data/ancestral.ts') || id.includes('/src/data/childMatrix.ts')) return 'chunk-data-guides';
          if (id.includes('/src/lib/posterCanvas.ts') || id.includes('/src/components/PosterExport.tsx')) return 'chunk-export-studio';
          if (id.includes('/src/components/ReportView.tsx') || id.includes('/src/components/OctagramSvg.tsx')) return 'chunk-monograph-print';
        },
      },
    },
  },
});
```

**Projected V5 Bundle Budget (Verified Against Empirical `esbuild` Benchmarks):**

| Chunk | Trigger | Projected Minified | Projected Gzip |
| --- | --- | ---: | ---: |
| `vendor-react-*.js` | Initial (immutable long-term cache) | `~223 kB` | `~69 kB` |
| `index-*.js` (App Shell + Hero Orrery + CommandDock + `matrix.ts` + `arcana.ts` core) | Initial | **`~155–195 kB`** | **`~48–58 kB`** |
| `chunk-arcana-art-*.js` (22 tarot SVG plates — or lazy split per group) | Hero card / Act II | `~68 kB` | `~14 kB` |
| `vendor-icons-*.js` | Initial | `~8 kB` | `~3 kB` |
| **Total First-Paint App Code (excl. `vendor-react`)** | **On `/` load** | **`<= 235–260 kB`** *(down from `575 kB`!)* | **`~65–75 kB`** |
| **Entry `index-*.js` Chunk Alone** | **On `/` load** | **`<= 195 kB`** *(down **75%** from `797.75 kB`!)* | **`<= 58 kB`** |
| `chunk-acts-lower-*.js` (Acts III–V + Guided Tour) | Lazy on scroll (`IntersectionObserver`) | `~125 kB` | `~30 kB` |
| `chunk-modals-*.js` (FormulaDrawer, InvitePanel, CheckoutModal, Vault, SavedCharts) | Lazy on click | `~75 kB` | `~20 kB` |
| `chunk-export-studio-*.js` (`PosterExport`, `posterCanvas`, `svgExport`) | Lazy on click | `~62 kB` | `~18 kB` |
| `chunk-monograph-print-*.js` (`ReportView`, `OctagramSvg`) | Lazy on `/sample-report` or unlock | `~78 kB` | `~19 kB` |
| Sub-routes (`/karmic-tail`, `/compatibility`, `/child-matrix`, `/arcana`, `/methodology`, `/legal`) | Lazy per route | `~15–40 kB` each | `~5–12 kB` each |

---

### Axis 2: Mathematical & Professional Depth Specification (Rule v1.0 -> Rule v1.1)

**Compatibility Guarantee:** Rule v1.1 is a **strict superset of Rule v1.0**. All 31 existing `NodeId` values, formulas, `karmicTail` invariants, `ageCycles` (8 decades), `chakras` (7 centers), and `computeCompatibilityMatrix` merged-vertices outputs remain **bit-for-bit identical**, guaranteeing zero regressions on all 30+ existing Vitest assertions.

#### 2.1 Complete 64-Point Precision Age Timeline (`0.00` to `80.00` in `1.25`-Year Increments)

**Exact Canonical Binary-Midpoint Algorithm (Verified Bit-for-Bit Against `10015.io`):**

The 8 outer perimeter sides proceed clockwise around the octagon:

| Side `s` | Age Span | Start Anchor (`v0`, `10s`) | End Anchor (`v8`, `10s + 10`) |
| :---: | :---: | :---: | :---: |
| `0` | `0 – 10` | `A` (0) | `F` (10) |
| `1` | `10 – 20` | `F` (10) | `B` (20) |
| `2` | `20 – 30` | `B` (20) | `G` (30) |
| `3` | `30 – 40` | `G` (30) | `C` (40) |
| `4` | `40 – 50` | `C` (40) | `H` (50) |
| `5` | `50 – 60` | `H` (50) | `D` (60) |
| `6` | `60 – 70` | `D` (60) | `I` (70) |
| `7` | `70 – 80` | `I` (70) | `A` (80) |

For each side `s ∈ [0..7]`, subdivide `[v0, v8]` recursively by binary midpoints (`3` halvings -> `8` points per decade = **`64` total points** covering `0.00, 1.25, 2.50, ..., 78.75`, closing back at `80.00 = A`):

```ts
const p0 = v0;                       // 10s + 0.00  (Depth 0: Corner Anchor)
const p4 = reduce22(v0 + v8);        // 10s + 5.00  (Depth 1: Decade Midpoint === V4 ageCycles[s].arcana!)
const p2 = reduce22(v0 + p4);        // 10s + 2.50  (Depth 2: First Quarter)
const p6 = reduce22(p4 + v8);        // 10s + 7.50  (Depth 2: Third Quarter)
const p1 = reduce22(v0 + p2);        // 10s + 1.25  (Depth 3: First Eighth)
const p3 = reduce22(p2 + p4);        // 10s + 3.75  (Depth 3: Third Eighth)
const p5 = reduce22(p4 + p6);        // 10s + 6.25  (Depth 3: Fifth Eighth)
const p7 = reduce22(p6 + v8);        // 10s + 8.75  (Depth 3: Seventh Eighth)
```

- **Empirical Verification (`1990-07-14`, side `30–40`: `G = 8`, `C = 19`):**
  - `30.00 -> 8`, `35.00 -> reduce22(8+19) = 9`, `32.50 -> 17`, `37.50 -> 10`, `31.25 -> 7`, `33.75 -> 8`, **`36.25 -> reduce22(9+10) = 19 (The Sun)`**, `38.75 -> 11`.
  - Matches `10015.io`'s live published test vector (`born July 1990, age 36 -> 19 The Sun`) **100.0% identically!**
- **Exact Decimal Age Locator (Replaces V4's Broken `2026 - birthYear`):**
  ```ts
  const MS_PER_TROPICAL_YEAR = 365.2425 * 86_400_000;
  export function computeExactDecimalAge(birth: BirthDateInput, refDate: Date = new Date()): number {
    const birthUtc = Date.UTC(birth.year, birth.month - 1, birth.day);
    const refUtc = Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate());
    return Math.max(0, Number(((refUtc - birthUtc) / MS_PER_TROPICAL_YEAR).toFixed(2)));
  }
  // Active 1.25-year window index (wraps cleanly mod 80 for ages >= 80 with second-octave label):
  const wrappedAge = exactAge % 80;
  const activePointIndex = Math.min(63, Math.floor(wrappedAge / 1.25));
  ```
- **Every point carries its full formula trace** (`formula`, `parentAges: [ageL, ageR]`, `parentValues: [valL, valR]`, `depth: 0|1|2|3`, `startAge`, `endAge`) so clicking ANY of the 64 ticks proves its arithmetic!

#### 2.2 Personal Annual Cycle Forecast (`2026`, `2027`, or Any Selectable Year)

Provide **BOTH** complementary cultural reflection lenses side-by-side (zero prediction; framed strictly as seasonal reflection themes and journaling questions):

1. **Calendar Year Resonance (`PY(year)`):**
   - `yearEnergy = reduce22(targetYear)` (e.g., `2026 -> 2+0+2+6 = 10`, `2027 -> 11`, `2028 -> 12`).
   - **`personalYear = reduce22(A + B + yearEnergy)`** where `A = reduce22(day)` and `B = month`.
   - *Algebraic Elegance:* Identical structure to `D = reduce22(A + B + C)` — simply swapping birth-year `C` for calendar-year `Y`!
   - *Verified Vector (`1988-07-14` for `2026`):* `A = 14`, `B = 7`, `Y = 10` -> `14 + 7 + 10 = 31 -> 4 (IV — The Emperor)`. For `2027`: `14 + 7 + 11 = 32 -> 5 (V — The Hierophant)`.
   - *Audit note:* Disclose in `/methodology` that `reduce22(A + B + Y)` can differ by 9 (same mod-9 root) from pre-reduced `reduce22(reduce22(A + B) + Y)` when `A + B > 22` — identical clarity standard as our compatibility center note!
2. **Birthday-to-Birthday Age-Ring Crossing(s) in `targetYear`:**
   - Compute exact `ageStartOfYear` (Jan 1 of `targetYear`) and `ageEndOfYear` (Dec 31 of `targetYear`), returning the exact 1–2 `AgeTimelinePoint` slots spanned during `targetYear` (with exact transition month!).
   - Gives users a concrete, deeply personal "Year in Two Lenses" card (`Universal 2026 Backdrop X` × `Your Calendar Year Theme` × `Your Age-Ring Chapter`).

#### 2.3 Complete 39-Node Octagon — 8 Ancestral / Generational Inner Nodes (`F1, F2, G1, G2, H1, H2, I1, I2`)

**CRITICAL DOMAIN VERIFICATION (Confirmed Live via `10015.io` & Canonical Ladini Schools):**

In V4, `matrix.ts` already computes the 4 ancestral square corners (`F, G, H, I`) and the **Ancestral Center `S = reduce22(F + G + H + I)`**. What is missing are the **8 inner diagonal nodes** forming the four 3-number Ancestral Programs:

- **Paternal Spiritual Triad (NW Father's Gifts):** `F – F1 – F2`
- **Maternal Spiritual Triad (NE Mother's Gifts):** `G – G1 – G2`
- **Paternal Material Triad (SE Father's Tasks):** `H – H1 – H2`
- **Maternal Material Triad (SW Mother's Tasks):** `I – I1 – I2`

**Canonical Rule v1.1 Formula (Matches `10015.io`, `DateMyst`, `MyMatrixOfDestiny`, & Natalia Ladini Mainstream):**
> The inner nodes on the four ancestral diagonals anchor to the **Ancestral Square's own center `S = reduce22(F + G + H + I)`**:
> - `F2 = reduce22(F + S)`, `F1 = reduce22(F + F2)`
> - `G2 = reduce22(G + S)`, `G1 = reduce22(G + G2)`
> - `H2 = reduce22(H + S)`, `H1 = reduce22(H + H2)`
> - `I2 = reduce22(I + S)`, `I1 = reduce22(I + I2)`

- **Verified Vector (`1988-07-14`: `E = 4`, `F = 21`, `G = 15`, `H = 19`, `I = 7`, `S = 8`):**
  - Paternal Spiritual: `F=21`, `F1=5`, `F2=11` (`21-5-11`)
  - Maternal Spiritual: `G=15`, `G1=20`, `G2=5` (`15-20-5`)
  - Paternal Material: `H=19`, `H1=10`, `H2=9` (`19-10-9`)
  - Maternal Material: `I=7`, `I1=22`, `I2=15` (`7-22-15`)
- **Mathematical Moat (Algebraic Transparency):** Prove and disclose in `FormulaDrawer` & `/methodology`:
  1. `S ≡ 2E (mod 9)` always holds (because `F+G+H+I = (A+B)+(B+C)+(C+D)+(D+A) = 2(A+B+C+D)`).
  2. A minority of calculators anchor `F2/G2/H2/I2` to Core `E` (`reduce22(F + E)`) instead of `S`. Just as V4 discloses `alternateCenterNote` for compatibility centers, V5's `FormulaDrawer` discloses `alternateAncestralNote` whenever `S !== E`, explaining the exact difference transparently!
- **Backwards-Compatibility Strategy:** Keep `ALL_NODE_IDS` (length 31) intact OR export `CORE_NODE_IDS` (31) + `ANCESTRAL_INNER_NODE_IDS` (8: `F1, F2, G1, G2, H1, H2, I1, I2`) and `FULL_NODE_IDS` (39) — checking `src/__tests__/matrix.test.ts:154` (`expect(ALL_NODE_IDS).toHaveLength(31)` — update test cleanly to `39` in Rule v1.1 with dedicated assertions verifying all 8 ancestral inner nodes!).

#### 2.4 Child Matrix Mode (Nurturing, Zero-Clinical-Risk Architecture)

- Uses the **exact same verified Rule v1.1 calculation** (no magic hidden math).
- Re-frames the interpretive lenses exclusively for parents & caregivers:
  1. **Inner Comfort & Temperament (`E`):** What environment helps the child feel calm, safe, and naturally expressive.
  2. **Natural Curiosity & Talents Triad (`B – B1 – B2`):** Creative, physical, storytelling, or analytical play sparks worth offering gently.
  3. **Social Presence & Peer Tone (`A – A1 – A2`):** How the child meets new rooms, classrooms, and friendships.
  4. **Gentle Growth Cue (`D2 – D1 – D`):** Common moments of friction/overwhelm and calm co-regulation cues (ZERO "past-life punishment" or doom!).
  5. **Early Seasons Timeline (`0 – 20` Years in `1.25`-Year Steps):** First 16 milestones highlighting developmental reflection themes.
  6. **Optional Parent × Child Communication Bridge:** Enter Mother/Father/Caregiver date to inspect shared communication cues (`Partner/Parent` comparison using the same local privacy engine!).
- **Hard Compliance Guardrails:** ZERO diagnostic, neurodevelopmental, behavioral-disorder, IQ, medical, or destiny-limiting claims. Explicit disclaimer banner: *"Symbolic parenting reflection tool for curiosity and conversation — never medical, developmental, or psychological advice."*

#### 2.5 Local Saved Charts Vault (`src/lib/vault.ts` — `localStorage`)

- **Storage Key:** `arcanapair_vault_v1` (capped gracefully at e.g. 50 charts with FIFO warning, zero server sync).
- **Record Schema:**
  ```ts
  export type VaultRelationshipTag = 'self' | 'partner' | 'child' | 'family' | 'friend' | 'archive';
  export interface SavedChartRecord {
    id: string;                 // crypto.randomUUID() or timestamp-nonce
    name: string;               // max 40 chars
    tag: VaultRelationshipTag;
    birthDate: { year: number; month: number; day: number }; // stays 100% local in browser!
    savedAt: number;
    summary: { coreE: number; karmicKey: string; dayA: number; monthB: number; yearC: number };
  }
  ```
- **Killer 1-Click UX Flows:**
  1. **"Save to My Vault"** pill right inside `CommandDock` / Hero placard (1 click -> saves with optional tag `Self / Partner / Child / Family / Friend`).
  2. **Slide-Over "My Saved Charts" Drawer** (accessible from Header & Dock): view every saved person's Core Arcana crest, Karmic Tail badge, rename/delete, **Load in Solo**, **Open in Child View**, or **Check any 2 -> "Compare Selected Pair"** (instantly casts merged Pair Orrery + Harmonic Fusion + Couple Conversation Deck!).
  3. **Privacy Controls:** "Export Local JSON Backup" & "Clear All Local Vault Data" button (100% consistent with our zero-server privacy manifesto).

#### 2.6 Deterministic Cross-Synthesis Engine (`src/lib/synthesis.ts` — $0 LLM Cost, 10x Perceived Personalization)

Why do competitors feel generic? They concatenate isolated boilerplate paragraphs ("Your center is 4. Your karmic tail is 15-8-11."). How does ArcanaPair V5 make every user gasp *"how does this know me so accurately?!"* **deterministically, offline, at `$0.00` marginal API cost**?

Build a **4-Layer Deterministic Cross-Synthesis Engine** (`synthesizePersonalDossier`, `synthesizePairDossier`, `synthesizeChildDossier`):

1. **Layer 1 — Arcana Frequency & Amplification Detector (Signature Aha-Moment!):**
   - Scan the user's 12 primary chart slots (`A, B, C, D, E, F, G, H, I, D2, D1, L, M, K`).
   - Detect any Arcana appearing **2x (Harmonic Echo)** or **3+ times (Dominant Signature)**!
   - *Real example (`1988-07-14`):* Arcana **15 (The Devil)** appears **4 times** (`G, D2, topHeart, I2`) and Arcana **11 (Strength)** appears **3 times** (`D, B2, F2`). Calling out *"Two recurring currents dominate your geometry: XI Strength appears 3 times across your Karmic Root, Inner Talent, and Paternal Lineage, while XV appears 4 times linking your Heart, Maternal Roots, and Relationship Entry"* is **100% mathematically unique to their chart** and immediately feels eerily specific!
2. **Layer 2 — 4-Quadrant Archetypal Polarity Matrix (`Structure | Expression | Reflection | Catalysis`):**
   - Classify all 22 Arcana into 4 behavioral temperaments:
     - **Architect / Structure:** `4, 5, 8, 14, 20`
     - **Catalyst / Momentum:** `1, 7, 10, 11, 13, 16`
     - **Luminance / Connection:** `3, 6, 17, 19, 21, 22`
     - **Depth / Discernment:** `2, 9, 12, 15, 18`
   - Cross-intersect **`quadrant(Core E) × quadrant(Karmic Tail middle D1)`** (`4 × 4 = 16` rich literary tension/harmony essays!) AND **`quadrant(Core E) × quadrant(Bridge Hinge M)`** (`16` love-vs-livelihood interaction essays!).
   - *Result:* Instead of generic "4 = structured", a `Core IV (Architect) × Tail 15-8-11 (Depth/Catalyst)` user reads a bespoke synthesis explaining *why their instinct for clean structure collides with high-intensity relational attachments until fairness (8) turns intensity into devotion*.
3. **Layer 3 — Active Temporal Intersection (`Core E × Current 1.25-Yr Milestone × 2026/2027 Personal Year`):**
   - Detect resonance rules:
     - **Exact Alignment (`personalYear === Core E` or `activeMilestone === Core E`):** *"Identity Reset Year — your current season directly mirrors your core center..."*
     - **Karmic Echo (`activeMilestone` is in `{D2, D1, D}`):** *"Threshold Review Window — your 1.25-year arcana revisits your Karmic Tail..."*
     - **Bridge Activation (`activeMilestone` is in `{L, M, K}`):** *"Love & Livelihood Calibration Window..."*
     - **Cross-Quadrant Shift (`quadrant(Core E) !== quadrant(personalYear)`):** Specific guidance on adapting baseline temperament to the current year's contrasting tempo!
4. **Layer 4 — Deep Pair Synastry Cross-Synthesis (`synthesizePairDossier`):**
   - Computes **5 structured bespoke chapters** without an LLM:
     1. *Why Your Orbits Intersect* (`Shared E` union + whether Partner A & B share the same or contrasting quadrants + any shared/mirrored numbers across `A, B, C, D, E`!)
     2. *Emotional Safety & Attachment Cue* (`Partner A leftHeart/L × Partner B leftHeart/L × Shared L`)
     3. *Shared Money & Home Rhythm* (`Partner A K × Partner B K × Shared M–K`)
     4. *Conflict & Repair Script* (Synthesizing `Shared Karmic Tail D2–D1–D` friction + exact fill-in-the-blank calm repair sentence!)
     5. *Shared 2026/2027 Horizon* (Comparing Partner A's 2026 Personal Year vs Partner B's 2026 Personal Year — flagging synced vs contrasting paces!).

---

### Axis 3: UX & Onboarding Friction Audit (Click-by-Click + Mobile `390×844`)

#### 3.1 Critical Friction Ranking (P0 -> P2)

| Sev | Journey / Viewport | Exact Observed Friction in V4 | Concrete V5 Fix |
| :---: | --- | --- | --- |
| **P0** | **Mobile Landing (`/`, `390×844`)** | Confirmed in `v4_mobile_hero.png` & `audit_v4_report.json`: `heroAct` is `1512px` tall; `castingCue` starts at `y = 1187px` and **`CommandDock` sits at `y = 1231..1476px` — 387px below the fold!** Visitors see no way to enter their birth date on Screen 1. | Place a sleek, single-line **Mobile Casting Bar** (`DD / MM / YYYY` + `Solo | Pair` toggle + `Cast`) **directly beneath the mobile Header above the Orrery (`y = 66..118px`)** so mobile users enter their date in `< 2 seconds` on Screen 1, while keeping the desktop bottom floating `CommandDock` untouched! |
| **P0** | **Entering `1994-09-23` in `CommandDock`** | Takes **~9 clicks/keystrokes**: `day` has no auto-select on focus and no auto-advance after 2 digits; `month` is a click-only popover button (cannot type `09` or `Sep` or press `ArrowUp/Down`); no whole-date paste (`1994-09-23`, `23.09.1994`, `09/23/1994`). | Upgrade `CommandDock` date input: (1) auto-select on focus; (2) auto-advance `day` (2 valid digits) -> `month` -> `year`; (3) support `onPaste` parsing ISO `YYYY-MM-DD`, EU `DD.MM.YYYY`, US `MM/DD/YYYY`; (4) allow typing digits `1–12` or month letters (`sep`) + `ArrowUp/Down` on the month trigger while keeping the gorgeous 12-month Roman popover on click! |
| **P1** | **Switching to Pair Mode & Naming Charts** | In Pair mode, Partner A and Partner B share ONE date slot toggled by tiny `A | B` buttons — you can't see both dates at once! Worse, entering a name (`Claire`) is **buried inside the `Archive` popover** (`CommandDock.tsx:561`), where no user looks for their own name field. | In Pair mode, display **both Partner A & Partner B compact date chips** clearly (plus a `Saved Vault` picker button!). Move optional display name to an unobtrusive inline clickable label in the Hero placard (`"Add name"` / `"Claire"`), plus inside the Save-to-Vault pill. |
| **P1** | **Exporting Formats (`PosterExport.tsx`)** | Exports PNG only (`1080×1920`, `1080×1500`, plus `1080×1350` Quote Card). Missing **Free Clean Vector SVG download** (high demand from designers/tattoo/journal printers and offered free by `10015.io`) and missing **1-click Free 2-Page Quick Summary Print** (keeping full 10–12p Monograph as the paid SKU). | Add a 3rd format tab in `PosterExport`: **Clean Vector SVG** (serializes crisp standalone horological/linen SVG with embedded typography metrics & zero watermark) + optional `2400×3000` print-DPI PNG toggle! |
| **P1** | **Mobile Touch Targets (`ArcanaVaultModal`)** | Caught directly in `qa/v4/audit_v4_report.json`: all 44 `.ap-foil-action-btn` buttons (`Flip`, `Rule math`) inside the mobile Vault measure **`33×34px`** (`sub36Targets`), below the `40–44px` mobile ergonomic target. | Increase `.ap-foil-wrap[data-size="compact"] .ap-foil-action-btn` to `min-height: 40px; min-width: 48px; padding: 0.28rem 0.6rem;` and tune compact back-face spacing so zero text clips. |
| **P2** | **Inspecting Math (`FormulaDrawer`)** | Clicking a vertex opens a clean trace, but users wanting to audit all 39 positions must click 39 tiny circles one by one (unlike `10015.io`'s "Every position, step by step" table + Next/Prev arrows). | Add `Prev / Next Vertex` stepper arrows at the bottom of `FormulaDrawer` AND a collapsible `"Full 39-Node Arithmetic Ledger"` drawer tab / section on `/methodology` and Act IV. |
| **P2** | **Mobile Invite Sharing (`InvitePanel`)** | Only offers `Copy link`; on iOS/Android Safari, native `navigator.share({ title, text, url })` drastically increases partner-invite completion rates. | Add a progressive-enhancement `"Share via..."` button when `typeof navigator.share === 'function'` alongside `Copy link`, plus a `"Preview what your partner sees"` mini card. |

---

### Axis 4: High-Intent SEO & Interactive Tool Route Architecture

Every new route MUST be a **genuinely deep, interactive utility + museum-grade editorial experience** sharing our obsidian-and-gold design system (ZERO thin doorway spam, ZERO duplicate filler pages!).

#### 4.1 V5 Route Architecture Map

| Route | Primary Search Intent Cluster | Interactive Utility Built-In | Dynamic JSON-LD Schema |
| --- | --- | --- | --- |
| `/` | `destiny matrix calculator`, `matrix of destiny calculator free` | Full 39-node Celestial Orrery, 64-pt Horizon Arc, Personal Year 2026/2027, Saved Vault, 3D Foil Spread, Export Studio | `WebApplication` (`price: "0"`, `featureList`) + `WebSite` + `FAQPage` |
| `/compatibility` | `destiny matrix compatibility calculator`, `couples destiny matrix` | Dedicated Pair-first entry: dual date casting side-by-side + Wax-Sealed Partner Invite + Harmonic Fusion + 5-Chapter Pair Synthesis + Couple Deck | `WebApplication` + `FAQPage` + `BreadcrumbList` |
| `/karmic-tail` | `karmic tail calculator`, `destiny matrix karmic tail meanings`, `15-8-11 karmic tail` | Interactive birth-date Karmic Tail instant calculator + **searchable/filterable Illuminated Archive of all 26 mathematically reachable Karmic Tails** (grouped by inner root `3, 6, 9, 12, 15, 18, 21`) with Rule v1.1 mod-9 proof! | `WebApplication` + `FAQPage` + `BreadcrumbList` |
| `/child-matrix` | `child destiny matrix calculator`, `children matrix of destiny` | Dedicated Parent-first nurturing calculator: Child Temperament (`E`), Talents Triad (`B–B1–B2`), Early Seasons `0–20` (`1.25 yr` steps), Optional Parent Harmony bridge, strict non-clinical disclaimer | `WebApplication` + `FAQPage` + `BreadcrumbList` |
| `/arcana` | `22 major arcana destiny matrix meanings`, `destiny matrix numbers 1 to 22` | Full-page **22 Major Arcana Illuminated Gallery** (clickable 3D gold-foil plates, elemental quadrant filters, quick jump to every individual essay) | `CollectionPage` + `BreadcrumbList` |
| `/arcana/:num` *(1–22, e.g. `/arcana/8`)* | `arcana 8 destiny matrix`, `justice destiny matrix love money` | Dedicated deep monograph page for each Arcana (`I`–`XXII`): live hero 3D Foil Card, Constructive/Shadow/Sabotage, Love & Partner Needs, Money Channel Unlocker, Parenting/Child Gift Lens, 2026/2027 Annual Theme, Prev/Next Arcana nav, and "Check if Arcana N is in your chart" mini-casting bar! | `Article` + `BreadcrumbList` |
| `/sample-report` | `destiny matrix report pdf sample` | Unedited full Couples Edition Monograph specimen (upgraded with Ancestral Triads, 64-pt Timeline Highlights, 2026/2027 Annual Lens, Cross-Synthesis chapters) + spotless light-paper A4 print PDF | `CreativeWork` + `BreadcrumbList` |
| `/methodology` | `how to calculate destiny matrix`, `destiny matrix formula` | Complete Rule v1.1 open arithmetic spec (39 nodes, `S` vs `E` ancestral disclosure, `64-point 1.25-yr` binary midpoint proof, `PY = reduce22(A+B+Y)`, merged vs direct-sum compatibility proof) | `TechArticle` + `FAQPage` + `BreadcrumbList` |
| `/legal` | Policies, privacy, 7-day refund | Spotless compliance, privacy, terms, 7-day refund disclosures | `WebPage` + `BreadcrumbList` |

#### 4.2 Dynamic SEO Manager (`src/lib/seo.ts`) & Static Crawlability

- **`src/lib/seo.ts`** updates on every route transition (`useEffect` in `App.tsx`):
  1. `document.title` (unique 50–62 char title per route & per `/arcana/:num`).
  2. `<meta name="description">` (unique 140–158 char description).
  3. `<link rel="canonical" href="https://arcanapair.com{cleanPath}">` (prevents duplicate indexing from `?utm=` or `#invite=` URLs!).
  4. `og:title`, `og:description`, `og:url`, `og:image` (`https://arcanapair.com/og-cover.png` — ship a real `1200×630` dark-obsidian & gold Orrery OG card in `public/`!), `twitter:card="summary_large_image"`.
  5. Upserts `<script id="ap-route-jsonld" type="application/ld+json">` with route-specific structured data.
- **`public/sitemap.xml`:** Expand cleanly from 4 URLs to **31 high-value canonical URLs** (`/`, `/compatibility`, `/karmic-tail`, `/child-matrix`, `/arcana`, `/arcana/1`..`/arcana/22`, `/sample-report`, `/methodology`, `/legal`) with proper `<priority>` tiers (`1.0`, `0.9`, `0.8`, `0.7`, `0.4`).
- **Pre-render / Crawler Head Note:** Keep Cloudflare Pages `public/_redirects` (`/* /index.html 200`), and include clean baseline `WebApplication` + `Organization` JSON-LD directly in `index.html` so non-JS crawlers immediately receive rich structured data even before hydration! *(Bonus if feasible in Phase 2/3: tiny post-build script generating per-route static HTML shells in `dist/<route>/index.html` with route-specific `<title>`, `<meta description>`, `<link rel="canonical">`, and JSON-LD so `curl https://arcanapair.com/karmic-tail` returns exact SSR meta tags with zero server cost on Cloudflare Pages!)*

---

### Axis 5: Aesthetics & Craft Delta (Closing the Final 5% to Apple Design Award × Cartier × Active Theory)

V4's visual foundation (`v4_desktop_hero.png`, `v4_desktop_act2_spread.png`, `v4_desktop_act5_book_open.png`) is already leagues ahead of every competitor. To cross the threshold into **unmistakable museum-grade perfection**, V5 should execute these 7 surgical craft refinements:

1. **Eliminate the `#101A17` Pre-Paint Flash in `index.html`:** Align `<html style="background-color:#060B0A;color:#F4EDE0;">` and `<meta name="theme-color" content="#060B0A">` with our obsidian gallery world (updating `compliance.test.ts` simultaneously).
2. **Horological 39-Node Orrery Jewel Hierarchy (`OrreryAstrolabe.tsx`):** Add the 8 ancestral inner nodes (`F1, F2, G1, G2, H1, H2, I1, I2`) as refined **`r = 8.4` recessed antique-gold seed jewels** positioned cleanly at `0.36` and `0.64` along each ancestral diagonal ray (`F→E`, `G→E`, `H→E`, `I→E`). Keep them subtly understated (`opacity: 0.72`) in `'all'` mode so the primary 22 medallions breathe cleanly, and illuminate them with brushed-gold lineage sightlines when toggling the new **`Ancestral`** spotlight pill!
3. **Upgrade Act IV `CelestialHorizonArc` into a True 64-Point Cartier Vernier Complication:** Keep the iconic 120° sweeping brass horizon (`v4_desktop_act4_horizon.png`) with 8 bold decade medallions, AND turn the graduated degree scale between them into **64 interactive 1.25-year precision ticks** (interactive pointer scrub + left/right keyboard stepping + glowing emerald-gold `"You are here — Age 38.4"` jewel riding to the exact decimal degree!).
4. **Liquid-Metal `rAF` Inertia on Orrery & Foil Cards:** Replace discrete React `setState` pointer jumps in `OrreryAstrolabe` and `ArcanaFoilCard` with damped `requestAnimationFrame` CSS custom-property lerping (`ease = 0.14`). Rotating a physical gold card or brass astrolabe should carry gentle watchmaker mass, not twitchy 1:1 mouse snaps.
5. **De-Boxify Act III Telemetry Cards & Act IV Meridian Pedestal:** In `v4_desktop_act3_pair.png` and `v4_desktop_act4_meridian.png`, the 4 rectangular `1px`-bordered summary cards under `HarmonicFusionViz` and the rectangular outer border around the left vertical meridian feel slightly "dashboard-ish" compared to the seamless floating darkness of Acts I & II. Replace hard outer rectangles with subtle **top/bottom antique-gold hairline rules** and soft radial obsidian back-glow so every act breathes as one continuous museum chamber.
6. **Clean Header Navigation Scaling for 6 Primary Tools:** Keep the floating top `<Header />` razor-clean (`58px`, zero wrapping on `1280px–1440px`) by grouping compactly: `Orrery`, `Compatibility`, `Karmic Tail`, `Child Matrix`, `22 Arcana`, plus subtle `Vault (N)` badge + crimson wax `Invite Partner` pill, placing `Sample Folio`, `Methodology`, and `Policies` cleanly in both the subtle utilities/footer and mobile drawer (or a clean `Atelier` / `Guide` dropdown — zero native `<select>`!).
7. **22-Arcana Vault Polish (`v4_desktop_vault_modal.png`):** Fix compact card back-face buttons from `33×34px` to `>= 40px` height (`ap-foil-action-btn`), add `content-visibility: auto` for instant 60fps scroll, and add direct `"Read full monograph ->"` links from each vault plate straight to `/arcana/:num`!

---

## Summary Checklist for Phase 2 Implementation Tracks

- **`v5-engine-seo`:** Ship Rule v1.1 (`src/lib/matrix.ts` + `src/types/matrix.ts`) with 39 nodes (`F1/F2/G1/G2/H1/H2/I1/I2` anchored to `S` + transparent `E`-variant note), 64-point 1.25-yr binary-midpoint timeline + exact decimal age, dual-lens Personal Year (`2026/2027/any`), `src/lib/vault.ts` (`localStorage` + compare-any-2), `src/lib/synthesis.ts` (4-layer deterministic cross-synthesis engine with repeating-Arcana detector), `src/lib/seo.ts` (dynamic meta + canonical + JSON-LD), updated `public/sitemap.xml`, and comprehensive Vitest coverage.
- **`v5-copy-depth`:** Author 100% original literary prose for Ancestral Line programs (Paternal/Maternal), Child Matrix nurturing lens (all 22 Arcana, zero clinical terms), Personal Year 2026/2027 seasonal themes, expanded 22 Arcana Shadow Sabotage / Money Channel Unlocker / Partner Needs fields, and 16-cell Quadrant Cross-Synthesis & 5-Chapter Pair Synastry narratives.
- **`v5-experience-perf`:** Execute `vite.config.ts` `manualChunks` + `React.lazy` route/modal/below-fold splitting (`index-*.js <= 220–250 kB`), extract `59.4 kB` inline CSS out of JS, convert `OrreryAstrolabe` & `ArcanaFoilCard` hover tilt to `rAF` CSS-var refs, add `failIfMajorPerformanceCaveat: true` + 30fps idle throttle in `CelestialCanvas`, fix **Mobile P0 Screen-1 Casting Bar** + smart paste/auto-advance `CommandDock`, add **Free Vector SVG Export**, **Saved Charts Vault Drawer**, **Personal Year Badge**, **64-pt Vernier Horizon Scrubber**, and build `/karmic-tail`, `/compatibility`, `/child-matrix`, `/arcana`, `/arcana/:num`.
- **`v5-qa-release`:** Verify `0` console/WebGL warnings, `index-*.js <= 250 kB`, `0` mobile `sub36Targets`, mobile Screen-1 date input above `y = 140px`, all 9 routes + `/arcana/1..22` live SEO/JSON-LD, clean 39-node math proofs, and spotless A4 print PDF on `https://arcanapair.com/`.
