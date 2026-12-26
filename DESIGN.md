# ArcanaPair V3 — Master Art Direction & Celestial Orrery Specification

**Concept:** *The Celestial Orrery & Gold-Foil Atelier*
**Domain:** `arcanapair.com` — 22 Arcana Destiny Matrix & Couples Compatibility Atelier (Rule v1.0)
**Visual Direction:** Seamless Cartier Horology × Active Theory museum showcase floating in deep botanical velvet-obsidian (`#060B0A`) illuminated by burnished antique gold (`#D9B372`), volumetric lantern light, and hand-stamped hot-foil collectible tarot artifacts.

---

## 1. Visual Thesis & Architecture Shift (V2 to V3)

V2 relied on a 3-column boxed dashboard with rectangular instrument docks and shifted abruptly into flat light-beige blocks below the fold. **ArcanaPair V3 removes the 3-box dashboard completely** and composes a continuous, five-act velvet-obsidian gallery experience separated only by whisper-thin antique-gold horizon hairlines:

1. **Act I — Full-Bleed Celestial Orrery Hero (`100dvh` on `1440×900`)**
   - Full-bleed high-DPI `<CelestialCanvas />` with volumetric top lantern shaft, mouse-parallax celestial meridian arcs, 140 depth-layered drifting gold dust motes, and harmonic shockwave ripples on recalculation or unseal.
   - Transparent floating `<Header />` (`56px`): gleaming gold octagram mark + `ArcanaPair` left, quiet navigation (`Orrery`, `Sample Folio`, `Methodology`, `Policies`) center, subtle brass acoustic equalizer toggle + miniature sculpted crimson wax seal + lacquered crimson `Invite Partner` pill right.
   - Asymmetric two-artifact open stage with generous velvet darkness:
     - Left-center (`~58%`): Colossal circular 3D brushed-brass & obsidian `<OrreryAstrolabe />` (switchable subtly between `'orrery'` default and `'linen'` gallery engraving).
     - Right (`~36%`): Hovering 3D-tilted gold-foil `<ArcanaFoilCard size="hero" finish="obsidian-gold" />` displaying the active Core/Zone Arcana, paired with italic poetic essence, 3 gold-rimmed clickable zone pills (`Karmic Tail`, `Love & Money`, `Purposes`), and quiet `Inspect math` trigger. When arriving via `#invite=ap1...`, transforms cleanly into a Wax-Sealed Heirloom Envelope Unseal Ceremony.
   - Centered floating smoked-obsidian glass **`<CommandDock />`** at the bottom edge of the viewport: sculptural display-serif date entry (`14 / JULY / 1988` with custom 12-month grid popover, ZERO native `<select>`), machined `Solo | Pair` switch, clean zone spotlight whispers, `Archive` preset popover, `Orrery / Linen` view toggle, and `Export 9:16 Print` button.

2. **Act II — Collectible Arcana Spread**
   - Editorial left column (`Your Karmic Tail Triad`, switchable between `Karmic Tail`, `Talents Triad`, and `Love & Money Bridge`) paired with **three fanned 3D-tilt gold-foil cards** (`copper-espresso` `-7deg`, `ivory-gold` `0deg` elevated, `emerald-gold` `+7deg`) that glint with live specular gold and flip 180 degrees in 3D on click.

3. **Act III — Harmonic Pair Fusion & Couple Conversation Deck**
   - Intersecting Partner A copper-gold and Partner B moonlit jade-silver astrolabe orbits (`<HarmonicFusionViz />`) weaving a luminous golden Vesica Piscis mandala beside an open wax-sealed cotton rag envelope and interactive 3D-stacked ivory-and-gold `<CoupleConversationDeck />`.

4. **Act IV — Interactive 0–80 Year Celestial Horizon & 7 Luminous Reflection Centers**
   - Cohesive dark velvet-obsidian glowing orbital timeline across 8 decades (`0–10` through `70–80`) updating a smoked-obsidian decade reading vitrine, followed by the 7-center luminous vertical meridian (symbolic cultural reflection lenses only) paired with the live Rule v1.0 arithmetic proof ledger.

5. **Act V — Collector Printed Monograph Editions**
   - Museum vitrine featuring a 3D-tilted physical monograph book cover preview beside the two one-time collector editions: **Personal Folio (`$9.99`)** in radiant ivory-and-gold and **Couples Edition (`$19.99`)** in deep obsidian-and-crimson-wax, backed explicitly by our **7-day refund policy** and linking directly to the unedited 8-page `/sample-report`.

---

## 2. Color Tokens & Typography

```css
:root {
  --void: #050908;
  --obsidian: #060b0a;
  --obsidian-surface: #0c1412;
  --obsidian-elevated: #121e1b;
  --obsidian-glass: rgba(8, 15, 13, 0.84);
  --ivory: #f4ede0;
  --ivory-muted: #b8b0a0;
  --ivory-subtle: #8b8375;
  --gold: #d9b372;
  --gold-bright: #f2d9a2;
  --gold-deep: #8c6832;
  --crimson: #96221e;
  --copper-glow: #e58558;
  --emerald-glow: #6ac2a8;
}
```

- **Display Serif**: `Cormorant Garamond` (editorial headlines, poetic essence, sculptural dates)
- **Lapidary Numerals & Inscriptions**: `Cinzel` (Roman numerals `I`–`XXII`, astrolabe dials, foil card titles)
- **Body & Telemetry**: `Source Sans 3` (readable prose, tabular formulas, legal & methodology clarity)
- **Lining Tabular Figures Everywhere**: `font-variant-numeric: lining-nums tabular-nums; font-feature-settings: 'lnum' 1, 'tnum' 1;`

---

## 3. Print Underwriting & Compliance Invariants

- `/sample-report` frames `ReportView` and compact `OctagramSvg` (`plateTheme="linen"`) inside the dark velvet-obsidian gallery chrome on screen, and `@media print` renders a spotless 8-page light-paper (`#FFFFFF` / `#181614`) A4 monograph PDF.
- ZERO middle dots (`U+00B7`) anywhere in source files.
- ZERO native `<select>` elements anywhere in React components.
- ZERO mentions of banned payment processors, `$4.99`, or predictive/medical/financial claims.
- 100% local browser computation (`Rule v1.0`), zero birth date transmission, `#invite=ap1...` carries only 4 derived vertices (`A, B, C, D`), and full `prefers-reduced-motion: reduce` safety.

---

## 4. V4 Transcendent Architecture Milestones (10,000x Upgrade)

Building on V3's five-act obsidian-and-gold museum world, **V4** elevates every optical, kinetic, and interactive layer:

- **Real-Time WebGL2 GLSL Atmosphere (`CelestialCanvas.tsx`)**: Multi-octave volumetric cathedral god-rays, cursor-reactive candlelight warmth, molten-gold shockwaves on recalculation, and 150 stardust motes with silent zero-warning Canvas 2D fallback.
- **Horological Depth & Specular Metal (`OrreryAstrolabe.tsx`)**: Cursor-driven rotating brushed-gold rim specular reflection, 3 physical optical depth planes inside the obsidian chamber, flowing molten-gold & jade energy beads, and 950ms watchmaker gear spin-lock on date change.
- **Cinematic Guided Reading Tour (`GuidedReadingTour.tsx`) & Personal Casting Cue (`CommandDock.tsx`)**: 5-stop interactive gallery walkthrough synchronizing Orrery camera focus, Hero foil card diagonal gold glint sweep, and poetic dynamic narration, paired with an unobtrusive preview casting cue that vanishes the instant a visitor enters their own birth date.
- **Aged Museum Cotton Parchment Foil & 22 Arcana Vault (`ArcanaFoilCard.tsx`, `ArcanaVaultModal.tsx`)**: Re-graded center `ivory-gold` plate to aged museum rag parchment (`#EDE4D1 -> #DFD1B5`) with chased bronze-gold engraving, pure corner turn glyph (zero floating text box over art), and a full 22-Arcana collector gallery cabinet highlighting active nodes in the user's chart.
- **Interactive Synastry & Heirloom Couple Deck (`HarmonicFusionViz.tsx`, `CoupleConversationDeck.tsx`)**: Clickable Partner A, Partner B, and Shared Center lenses, deckled cotton rag envelope with embossed gold liner, category filter chips, 3D card-toss physics, Copy Question, and 1-click `1080×1350` Save Quote Card PNG export.
- **Curved 120° Celestial Horizon (`CelestialHorizonArc.tsx`) & Luminous Reflection Meridian (`ReflectionMeridian.tsx`)**: Replaces flat Act IV rows with a sweeping curved astronomical horizon dial marking `"You are here — Age N"` and a 7-ring luminous vertical sacred-geometry meridian astrolabe.
- **Openable 3D Hardcover Monograph (`InteractiveBookPreview.tsx`) & Harmonized Warm Parchment Folio**: Clickable hardcover book swinging open into a live-computed 2-page spread above warm cotton-parchment (`#F0E7D5 -> #E6DAC2`) and deep obsidian-crimson collector editions.
- **Global Gallery Choreography (`ChapterRail.tsx`, Candlelight Cursor Halo, Refined Italic Serif Captions)**: Far-right desktop vertical brass meridian (`I`–`V`), subtle `260px` warm candlelight pointer halo (`opacity: 0.045`, pointer-fine & reduced-motion safe), scroll-choreographed Act II fan-open & Act III convergence entrances, and refined italic serif section captions replacing generic ALL-CAPS eyebrows.
