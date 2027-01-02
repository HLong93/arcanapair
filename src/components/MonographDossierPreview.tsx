import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, RefObject } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  FileText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  ArcanaNumber,
  CheckoutSku,
  MatrixChart,
  PairDossier,
} from '../types/matrix';
import type { Forecast } from '../lib/forecast';
import { SKU_CATALOG } from '../lib/checkout';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { playSwitchDetent } from '../lib/atelierAudio';
import { ArcanaSigil } from './ArcanaSigils';
import { WaxSealSvg } from './WaxSealSvg';
import { AntiSubscriptionTrustBar, PersonalTocPreview } from './PersonalTocPreview';
import { PricingExitSurvey } from './PricingExitSurvey';
import {
  emitCheckoutClick,
  emitPricingViewOnce,
  emitSampleOpenOnce,
} from '../lib/pricingMicroscope';
import '../styles/dossier-preview.css';

interface SpecimenPlate {
  id: string;
  shortLabel: string;
  tabCode: string;
  folioTag: string;
  pageRange: string;
  chapterLabel: string;
  heading: string;
  sigilNumber: ArcanaNumber;
  pills: { label: string; emerald?: boolean }[];
  excerptHeading: string;
  excerptBody: string;
  quote: string;
  outlineItems: string[];
}

export interface CouplesDossierPreviewProps {
  mode: 'couples';
  chartA: MatrixChart;
  chartB: MatrixChart;
  compatChart: MatrixChart;
  pairDossier: PairDossier;
  targetYear: 2026 | 2027;
  unlockedSkus: string[];
  disabled?: boolean;
  primaryOfferRef?: RefObject<HTMLButtonElement | null>;
  onPrimaryOfferClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onUnlock: (sku: CheckoutSku) => void;
  onOpenSample: () => void;
  onOpenRefundPolicy?: () => void;
}

export interface ForecastDossierPreviewProps {
  mode: 'forecast';
  reading: Forecast | null;
  exampleReading: Forecast;
  unlockedSkus: string[];
  onUnlock: (sku: CheckoutSku) => void;
  onOpenSample: () => void;
  onOpenCompatibility: () => void;
  onOpenRefundPolicy?: () => void;
}

export type MonographDossierPreviewProps =
  | CouplesDossierPreviewProps
  | ForecastDossierPreviewProps;

function trimExcerpt(text: string, maxChars = 220): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '')}...`;
}

function formatSpecimenQuote(raw: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  if (clean.includes('"') || clean.includes('“')) return clean;
  return `“${clean}”`;
}

function buildCouplesPlates(props: CouplesDossierPreviewProps): SpecimenPlate[] {
  const { chartA, chartB, compatChart, pairDossier, targetYear } = props;
  const sharedCore = getArcana(compatChart.nodes.E.value);
  const unionEntry = COMPATIBILITY_DATA[compatChart.nodes.E.value];
  const coreA = getArcana(chartA.nodes.E.value);
  const coreB = getArcana(chartB.nodes.E.value);
  const loveNode = getArcana(compatChart.nodes.L.value);
  const bridgeNode = getArcana(compatChart.nodes.M.value);
  const moneyNode = getArcana(compatChart.nodes.K.value);

  const ch1 = pairDossier.chapters[0];
  const ch3 = pairDossier.chapters[2];
  const ch4 = pairDossier.chapters[3];
  const ch5 = pairDossier.chapters[4];

  return [
    {
      id: 'union',
      shortLabel: 'Union Plate',
      tabCode: 'Plate I',
      folioTag: 'Archival Folio — Plate I',
      pageRange: 'Synastry Ch. 01',
      chapterLabel: `Shared Center ${sharedCore.roman} (${sharedCore.number})`,
      heading: unionEntry.unionTitle,
      sigilNumber: sharedCore.number,
      pills: [
        { label: `${chartA.label}: ${coreA.roman}` },
        { label: `${chartB.label}: ${coreB.roman}` },
        { label: `${pairDossier.sharedArcana.length} mirrored positions`, emerald: true },
      ],
      excerptHeading: ch1.title,
      excerptBody: trimExcerpt(ch1.body, 225),
      quote: unionEntry.reflectionQuestion,
      outlineItems: [
        'Complete 39-node Rule v1.1 merged chart',
        'Open derivation proofs for A, B, C, D, E',
        'Mirrored Arcana & quadrant interplay',
        'Clean A4 print-to-PDF collector layout',
      ],
    },
    {
      id: 'repair',
      shortLabel: 'Repair Script',
      tabCode: 'Plate II',
      folioTag: 'Archival Folio — Plate II',
      pageRange: 'Synastry Ch. 04',
      chapterLabel: `Shared Karmic Tail ${compatChart.karmicTail.key}`,
      heading: ch4.title,
      sigilNumber: compatChart.nodes.D1.value,
      pills: [
        { label: `Tail ${compatChart.karmicTail.key}` },
        { label: 'Verbatim adult dialogue', emerald: true },
      ],
      excerptHeading: 'De-escalation phrase calibrated to your tail',
      excerptBody: trimExcerpt(ch4.body, 215),
      quote: ch4.scriptOrPrompt ?? unionEntry.conflictRepairScript,
      outlineItems: [
        'Stress-loop triggers for both charts',
        'Word-for-word repair opening lines',
        'Weekly 10-minute couple check-in ritual',
        'Zero blame, non-clinical adult framing',
      ],
    },
    {
      id: 'bridge',
      shortLabel: 'Love & Money',
      tabCode: 'Plate III',
      folioTag: 'Archival Folio — Plate III',
      pageRange: 'Synastry Ch. 03',
      chapterLabel: `Hinge ${bridgeNode.roman} ${bridgeNode.title}`,
      heading: ch3.title,
      sigilNumber: bridgeNode.number,
      pills: [
        { label: `Love ${loveNode.roman}` },
        { label: `Bridge ${bridgeNode.roman}` },
        { label: `Money ${moneyNode.roman}`, emerald: true },
      ],
      excerptHeading: 'Shared household pace & emotional safety',
      excerptBody: trimExcerpt(ch3.body, 215),
      quote: ch3.scriptOrPrompt ?? unionEntry.communicationCue,
      outlineItems: [
        'Partner A & B individual attachment cues',
        'Shared spending & security dialogue prompt',
        `${targetYear} combined annual pace analysis`,
        'Long-term shared horizon chapter',
      ],
    },
    {
      id: 'folios',
      shortLabel: 'Both Folios',
      tabCode: 'Plate IV',
      folioTag: 'Archival Folio — Plate IV',
      pageRange: '2 × 12-Ch. Folios',
      chapterLabel: 'Two Complete 12-Chapter Personal Folios',
      heading: `${chartA.label} & ${chartB.label} Archival Kit`,
      sigilNumber: coreA.number,
      pills: [
        { label: '24 chapters total' },
        { label: '21-Day Workbook', emerald: true },
      ],
      excerptHeading: `Both Personal Folios + ${targetYear} Shared Pace`,
      excerptBody: trimExcerpt(ch5.body, 215),
      quote: ch5.scriptOrPrompt ?? pairDossier.tenMinuteRitual,
      outlineItems: [
        `Full 12-chapter folio for ${chartA.label}`,
        `Full 12-chapter folio for ${chartB.label}`,
        'Interactive 21-Day Reflection Checklist',
        'Archival vector SVG & 9:16 poster export',
      ],
    },
  ];
}

function buildForecastPlates(props: ForecastDossierPreviewProps): SpecimenPlate[] {
  const active = props.reading ?? props.exampleReading;
  const isLive = Boolean(props.reading);
  const { card, months } = active;
  const h1 = months[0];
  const h2 = months[6];

  return [
    {
      id: 'annual-2027',
      shortLabel: '2027 Annual',
      tabCode: 'Plate I',
      folioTag: 'Archival Folio — Chapter 10',
      pageRange: 'Chapter 10',
      chapterLabel: isLive ? 'Calibrated to your 2027 card' : 'Specimen for July 14',
      heading: `${card.roman} ${card.title} in 2027`,
      sigilNumber: card.number,
      pills: [
        { label: `Year Card ${card.roman}` },
        { label: `Jan–Jun ${h1.roman}` },
        { label: `Jul–Dec ${h2.roman}`, emerald: true },
      ],
      excerptHeading: `${card.keyword} across both halves of 2027`,
      excerptBody: trimExcerpt(
        `${card.annualTheme} Your first half opens with ${h1.roman} ${h1.title} (${h1.keyword.toLowerCase()}), shifting in July toward ${h2.roman} ${h2.title} (${h2.keyword.toLowerCase()}).`,
        225
      ),
      quote: card.reflectionPrompt,
      outlineItems: [
        '2026 & 2027 dual-lens annual chapters',
        'All 12 monthly 2027 transition cues in print',
        'Universal Year 11 collective backdrop',
        'Open Rule v1.1 arithmetic derivation',
      ],
    },
    {
      id: 'vernier-64',
      shortLabel: 'Age Ring',
      tabCode: 'Plate II',
      folioTag: 'Archival Folio — Chapter 09',
      pageRange: 'Chapter 09',
      chapterLabel: '64-Point Precision Age Timeline',
      heading: 'Exact 1.25-Year Vernier Crossings',
      sigilNumber: h1.number,
      pills: [
        { label: '0 to 80 years' },
        { label: '64 binary midpoints', emerald: true },
      ],
      excerptHeading: 'Overlaying your birthday crossing onto 2027',
      excerptBody: trimExcerpt(
        `While your calendar year walks through ${card.roman} ${card.title}, adding your birth year unlocks your exact 1.25-year birthday ring crossing so you see the exact month your personal age theme shifts.`,
        220
      ),
      quote: h1.reflectionPrompt,
      outlineItems: [
        'Complete 39-node octagon calculation',
        'Mask vs. Core & repeating signatures',
        'Karmic Tail 5-Step Pattern Reset',
        'Paternal & maternal ancestral triads',
      ],
    },
    {
      id: 'workbook-21',
      shortLabel: '21-Day Guide',
      tabCode: 'Plate III',
      folioTag: 'Archival Folio — Chapter 12',
      pageRange: 'Chapter 12',
      chapterLabel: 'Printable Self-Reflection Workbook',
      heading: '21-Day Observation & Ritual Log',
      sigilNumber: h2.number,
      pills: [
        { label: '3 weekly phases' },
        { label: 'Instant A4 PDF', emerald: true },
      ],
      excerptHeading: `Turning ${card.title} into steady weekly habits`,
      excerptBody: trimExcerpt(
        `Week 1 observes automatic reflexes around ${card.keyword.toLowerCase()}. Week 2 sets plain boundaries in work and closeness. Week 3 cements one 10-minute weekly ritual you can revisit all year.`,
        220
      ),
      quote: card.weeklyMicroPractice,
      outlineItems: [
        '21 daily 5-minute calibrated prompts',
        'Checkable on screen & crisp in print',
        'Love & Money channel unlocker chapter',
        '7 symbolic cultural reflection centers',
      ],
    },
  ];
}

const TIER_ORDER: readonly CheckoutSku[] = ['personal', 'couples', 'family'];

function getTierBrief(sku: CheckoutSku, mode: 'couples' | 'forecast'): {
  shortName: string;
  badge?: string;
  featured?: boolean;
  mutedBadge?: boolean;
  subline: string;
  valueExplain: string;
  ctaLabel: string;
  openedLabel: string;
  highlights: { lead: string; rest: string }[];
} {
  if (sku === 'couples') {
    return {
      shortName: 'Couples',
      badge: mode === 'couples' ? 'Recommended' : 'For Couples',
      featured: mode === 'couples',
      subline: '2 Folios + Shared Reading',
      valueExplain:
        'Includes 2 full 12-chapter Personal Folios plus your merged Couples Compatibility Guide — $19.99 once, never a subscription.',
      ctaLabel: `Unlock Couples Edition — ${SKU_CATALOG.couples.formattedPrice}`,
      openedLabel: 'Open unlocked Couples Monograph',
      highlights: [
        { lead: 'Two full 12-chapter Personal Folios', rest: 'for both partners with open Rule v1.1 proofs' },
        { lead: '5 deep synastry chapters', rest: 'covering Why You Met, Emotional Safety & Money Rhythm' },
        { lead: 'Verbatim conflict repair scripts', rest: 'plus your Weekly 10-Minute Couple Ritual' },
        { lead: '2026 & 2027 shared pace + A4 PDF', rest: 'with printable 21-Day Reflection Checklist' },
      ],
    };
  }
  if (sku === 'family') {
    return {
      shortName: 'Family',
      badge: SKU_CATALOG.family.badge,
      subline: '5 charts + Gift keepsake',
      valueExplain:
        'Up to 5 charts in your local Vault — Personal, Couples, and non-clinical Child Matrix readings together for $29.99 once.',
      ctaLabel: `Unlock Family Pass — ${SKU_CATALOG.family.formattedPrice}`,
      openedLabel: 'Open unlocked Family Pass',
      highlights: [
        { lead: 'Personal + Couples + Child Matrix', rest: 'unlocked together across up to 5 saved charts' },
        { lead: '1-click pair reports from Vault', rest: 'compare any two family members or close friends' },
        { lead: 'Printable Gift Keepsake Certificate', rest: 'formatted cleanly for browser print-to-PDF' },
        { lead: 'One-time flat collector pass', rest: 'never auto-renews, 7-day refund policy' },
      ],
    };
  }
  return {
    shortName: 'Personal',
    badge: mode === 'forecast' ? 'Best for Solo' : 'Solo',
    featured: mode === 'forecast',
    mutedBadge: mode === 'couples',
    subline: '12-chapter solo folio',
    valueExplain:
      'All 12 chapters, your 64-point age timeline, and a printable 21-day workbook — $9.99 once, never a subscription.',
    ctaLabel: `Unlock Personal Folio — ${SKU_CATALOG.personal.formattedPrice}`,
    openedLabel: 'Open unlocked Personal Folio',
    highlights: [
      { lead: 'All 12 personalized chapters', rest: 'including Mask vs. Core & Repeating Arcana signatures' },
      { lead: '2026 & 2027 Personal Year chapters', rest: 'paired with your 64-point 1.25-year age timeline' },
      { lead: 'Karmic Tail 5-Step Pattern Reset', rest: 'plus Love, Money & Ancestral Triad readings' },
      { lead: '21-Day Workbook & instant A4 PDF', rest: 'computed 100% locally with full formula appendix' },
    ],
  };
}

export function MonographDossierPreview(props: MonographDossierPreviewProps) {
  const defaultSku: CheckoutSku = props.mode === 'couples' ? 'couples' : 'personal';
  const [selectedSku, setSelectedSku] = useState<CheckoutSku>(defaultSku);
  const [activePlateIdx, setActivePlateIdx] = useState(0);
  const [showJumpBar, setShowJumpBar] = useState(false);
  const [ctaHighlighted, setCtaHighlighted] = useState(false);
  const [pricingSeen, setPricingSeen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const localOfferBtnRef = useRef<HTMLButtonElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const plateTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tierOptionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headingId = useId();
  const platePanelId = useId();
  const routePath = props.mode === 'couples' ? '/compatibility' : '/2027-forecast/';
  const microscopeSource = props.mode === 'couples' ? 'compatibility_preview' : 'forecast_preview';

  useEffect(() => {
    const markSeen = () => {
      setPricingSeen(true);
      emitPricingViewOnce(
        { surface: 'dossier_preview', source: microscopeSource },
        { path: routePath },
      );
    };
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          markSeen();
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [microscopeSource, routePath]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const focusOfferCta = () => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setCtaHighlighted(true);
    const btn =
      (props.mode === 'couples' && selectedSku === 'couples' ? props.primaryOfferRef?.current : null) ??
      localOfferBtnRef.current;
    btn?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    btn?.focus();
    highlightTimerRef.current = window.setTimeout(() => {
      setCtaHighlighted(false);
      highlightTimerRef.current = null;
    }, 1800);
  };

  const plates = props.mode === 'couples' ? buildCouplesPlates(props) : buildForecastPlates(props);
  const activePlate = plates[activePlateIdx] ?? plates[0];
  const item = SKU_CATALOG[selectedSku];
  const brief = getTierBrief(selectedSku, props.mode);
  const isUnlocked = props.unlockedSkus.includes(selectedSku);
  const jumpEnabled = !isUnlocked && (props.mode === 'couples' ? !props.disabled : Boolean(props.reading));

  const handlePlateKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = plates.length;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    playSwitchDetent();
    setActivePlateIdx(nextIndex);
    plateTabRefs.current[nextIndex]?.focus();
  };

  const handleTierKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = TIER_ORDER.length;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    playSwitchDetent();
    setSelectedSku(TIER_ORDER[nextIndex]);
    tierOptionRefs.current[nextIndex]?.focus();
  };

  useEffect(() => {
    if (!jumpEnabled || typeof window === 'undefined') {
      setShowJumpBar(false);
      return;
    }
    const updateVisibility = () => {
      const node = sectionRef.current;
      if (!node) {
        setShowJumpBar(false);
        return;
      }
      const rect = node.getBoundingClientRect();
      const pastHero = window.scrollY > 360;
      const vitrineStillBelow = rect.top > window.innerHeight - 48;
      setShowJumpBar(pastHero && vitrineStillBelow);
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [jumpEnabled]);

  const showMobileJumpBar = jumpEnabled && showJumpBar;

  const isPrimaryCouplesButton = props.mode === 'couples' && selectedSku === 'couples';
  const ctaClass =
    selectedSku === 'couples'
      ? 'ap-btn ap-btn-wax ap-dossier-cta-btn'
      : 'ap-btn ap-btn-gold ap-dossier-cta-btn';

  const kickerText =
    props.mode === 'couples'
      ? `Archival collector monograph for ${props.chartA.label} & ${props.chartB.label}`
      : props.reading
        ? `Prepared around your 2027 ${props.reading.card.roman} ${props.reading.card.title} card`
        : 'Archival collector monograph preview — specimen for July 14';

  const headlineText =
    props.mode === 'couples'
      ? 'See What’s Inside Your Full Couples Guide'
      : props.reading
        ? 'Turn Your 2027 Card Into a Full Year Guide'
        : 'See Inside the Full 12-Chapter Guide';

  const leadText =
    props.mode === 'couples'
      ? 'Flip through real preview pages built from your two dates before you spend a dollar. Every edition is a single one-time purchase — opens right in your browser to read or save as PDF, backed by a 7-day refund.'
      : props.reading
        ? 'Your free 2027 card uses month and day only. Unlock the full edition to add your birth year privately in your browser — mapping all 39 positions, exact 1.25-year age shifts, and a printable 21-day workbook.'
        : 'Every free 2027 forecast stays open without sign-in. Flip through real preview pages below to see how the full 12-chapter guide and printable 21-day workbook read in print.';

  const jumpToVitrine = () => {
    playSwitchDetent();
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section
        ref={sectionRef}
        id={props.mode === 'couples' ? 'couples-monograph-preview' : 'forecast-monograph-preview'}
        className={`ap-dossier-vitrine no-print${props.mode === 'forecast' ? ' is-forecast' : ''}`}
        aria-labelledby={headingId}
      >
        <div className="ap-dossier-vitrine-head">
          <div>
            <span className="ap-dossier-kicker">{kickerText}</span>
            <h2 id={headingId}>{headlineText}</h2>
            <p className="ap-dossier-lead">{leadText}</p>
          </div>
          {props.mode === 'forecast' ? (
            <a
              href="/sample-report"
              className="ap-dossier-quiet-link ap-dossier-sample-top"
              onClick={(event) => {
                event.preventDefault();
                emitSampleOpenOnce(
                  { surface: 'dossier_preview', source: microscopeSource },
                  { path: routePath },
                );
                props.onOpenSample();
              }}
            >
              <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>Read unedited sample monograph</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <div className="ap-dossier-edition-spec" aria-label="Archival edition specifications">
              <FileText size={14} strokeWidth={1.8} aria-hidden="true" />
              <span className="tabular">Full 39-node folio / Browser print-to-PDF</span>
            </div>
          )}
        </div>

        <div className="ap-dossier-grid">
          {/* Left: Tactile Cotton-Rag Monograph Specimen Plate */}
          <div className="ap-specimen-stage">
            <div className="ap-specimen-plate-wrap">
              <article
                id={platePanelId}
                role="tabpanel"
                className="ap-specimen-sheet"
                aria-label={`Monograph specimen ${activePlate.tabCode}: ${activePlate.heading}`}
              >
                <div className="ap-specimen-folio-bar">
                  <span className="ap-specimen-folio-tag">{activePlate.folioTag}</span>
                  <span className="ap-specimen-page-num tabular">{activePlate.pageRange}</span>
                </div>

                <div className="ap-specimen-crest-row">
                  {props.mode === 'couples' && activePlate.id === 'union' ? (
                    <WaxSealSvg
                      size={56}
                      variant="crimson"
                      monogram={getArcana(props.compatChart.nodes.E.value).roman}
                    />
                  ) : (
                    <div className="ap-specimen-sigil-frame" aria-hidden="true">
                      <ArcanaSigil number={activePlate.sigilNumber} size={34} tone="copper" decorative />
                    </div>
                  )}

                  <div className="ap-specimen-title-group">
                    <span className="ap-specimen-chapter-label">{activePlate.chapterLabel}</span>
                    <h3 className="ap-specimen-heading">{activePlate.heading}</h3>
                  </div>
                </div>

                <div className="ap-specimen-meta-strip">
                  {activePlate.pills.map((pill) => (
                    <span
                      key={pill.label}
                      className={pill.emerald ? 'ap-specimen-pill is-emerald' : 'ap-specimen-pill'}
                    >
                      {pill.label}
                    </span>
                  ))}
                </div>

                <div className="ap-specimen-excerpt-box">
                  <h4 className="ap-specimen-excerpt-heading">{activePlate.excerptHeading}</h4>
                  <p className="ap-specimen-excerpt-copy">{activePlate.excerptBody}</p>
                  <blockquote className="ap-specimen-quote">
                    {formatSpecimenQuote(activePlate.quote)}
                  </blockquote>
                </div>

                <ul className="ap-specimen-outline-list" aria-label="Chapters and spreads unlocked in this folio">
                  {activePlate.outlineItems.map((line) => (
                    <li key={line}>
                      <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="ap-specimen-colophon">
                  <span className="ap-specimen-colophon-note">
                    <FileText size={13} strokeWidth={1.8} aria-hidden="true" />
                    <span>Printable A4 collector edition</span>
                  </span>
                  <span className="ap-specimen-colophon-rule tabular">Rule v1.1</span>
                </div>
              </article>
            </div>

            <div
              className={`ap-specimen-tabs ${plates.length === 3 ? 'is-three' : 'is-four'}`}
              role="tablist"
              aria-label="Inspect specimen folio plates"
            >
              {plates.map((plate, index) => {
                const isSelected = index === activePlateIdx;
                return (
                  <button
                    key={plate.id}
                    ref={(el) => {
                      plateTabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    aria-controls={platePanelId}
                    className={isSelected ? 'ap-specimen-tab is-active' : 'ap-specimen-tab'}
                    onKeyDown={(event) => handlePlateKeyDown(event, index)}
                    onClick={() => {
                      playSwitchDetent();
                      setActivePlateIdx(index);
                    }}
                  >
                    <span className="ap-specimen-tab-num">{plate.tabCode}</span>
                    <span className="ap-specimen-tab-label">{plate.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Transparent Edition Selector, Value Breakdown & Direct Unlock */}
          <div className="ap-dossier-offer-col">
            <div className="ap-tier-switcher" role="radiogroup" aria-label="Select one-time monograph edition">
              {TIER_ORDER.map((sku, index) => {
                const skuDef = SKU_CATALOG[sku];
                const meta = getTierBrief(sku, props.mode);
                const active = selectedSku === sku;
                return (
                  <button
                    key={sku}
                    ref={(el) => {
                      tierOptionRefs.current[index] = el;
                    }}
                    type="button"
                    role="radio"
                    tabIndex={active ? 0 : -1}
                    aria-checked={active}
                    className={`ap-tier-option${active ? ' is-active' : ''}${sku === 'couples' ? ' is-couples' : ''}`}
                    onKeyDown={(event) => handleTierKeyDown(event, index)}
                    onClick={() => {
                      playSwitchDetent();
                      setSelectedSku(sku);
                    }}
                  >
                    <div className="ap-tier-option-left">
                      <div className="ap-tier-top">
                        <span className="ap-tier-name">{meta.shortName}</span>
                        {meta.badge && (
                          <span
                            className={`ap-tier-pill${meta.featured ? ' is-featured' : ''}${meta.mutedBadge ? ' is-muted' : ''}`}
                          >
                            {meta.badge}
                          </span>
                        )}
                      </div>
                      <span className="ap-tier-sub">{meta.subline}</span>
                    </div>

                    <div className="ap-tier-option-right">
                      <div className="ap-tier-price-row">
                        <strong className="ap-tier-price">{skuDef.formattedPrice}</strong>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="ap-value-ledger" aria-live="polite">
              <div className="ap-value-ledger-head">
                <div className="ap-value-ledger-top">
                  <h3 className="ap-value-ledger-title">{item.title}</h3>
                  <div className="ap-value-price-group">
                    <strong className="ap-value-price-now">{item.formattedPrice}</strong>
                  </div>
                </div>
                <span className="ap-value-ledger-billing">{item.billingNote}</span>
              </div>

              <div className="ap-value-anchor-note">{brief.valueExplain}</div>

              <ul className="ap-value-chapters">
                {brief.highlights.map((row) => (
                  <li key={row.lead}>
                    <Check size={16} strokeWidth={2} aria-hidden="true" />
                    <span>
                      <strong>{row.lead}</strong> — {row.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedSku === 'personal' && (
              <PersonalTocPreview
                compact
                chart={props.mode === 'couples' ? props.chartA : null}
                yearCardOverride={props.mode === 'forecast' ? (props.reading?.card ?? null) : null}
                defaultExpanded={true}
                showTrustBar={false}
                onSelectChapter={focusOfferCta}
              />
            )}

            <div className="ap-dossier-cta-stack">
              <button
                ref={(el) => {
                  localOfferBtnRef.current = el;
                  if (isPrimaryCouplesButton && props.primaryOfferRef) {
                    (props.primaryOfferRef as { current: HTMLButtonElement | null }).current = el;
                  }
                }}
                type="button"
                className={`${ctaClass}${ctaHighlighted ? ' is-highlighted' : ''}`}
                disabled={props.mode === 'couples' ? props.disabled : false}
                onClick={(event) => {
                  if (isPrimaryCouplesButton && props.onPrimaryOfferClick) {
                    props.onPrimaryOfferClick(event);
                  }
                  emitCheckoutClick(
                    { sku: selectedSku, surface: 'dossier_preview', source: microscopeSource },
                    { path: routePath },
                  );
                  props.onUnlock(selectedSku);
                }}
              >
                <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>{isUnlocked ? brief.openedLabel : brief.ctaLabel}</span>
              </button>

              {!isUnlocked && <AntiSubscriptionTrustBar compact />}

              <div className="ap-dossier-secondary-row">
                {props.mode === 'forecast' ? (
                  <a
                    href="/compatibility"
                    className="ap-dossier-quiet-link"
                    onClick={(event) => {
                      event.preventDefault();
                      props.onOpenCompatibility();
                    }}
                  >
                    <span>Compare 2027 pace with a partner (Free)</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href="/sample-report"
                    className="ap-dossier-quiet-link"
                    onClick={(event) => {
                      event.preventDefault();
                      emitSampleOpenOnce(
                        { surface: 'dossier_preview', source: microscopeSource },
                        { path: routePath },
                      );
                      props.onOpenSample();
                    }}
                  >
                    <BookOpen size={14} strokeWidth={1.8} aria-hidden="true" />
                    <span>Inspect unedited sample monograph first</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}

                <a
                  href="/legal#refunds"
                  className="ap-dossier-quiet-link is-muted"
                  onClick={(event) => {
                    if (props.onOpenRefundPolicy) {
                      event.preventDefault();
                      props.onOpenRefundPolicy();
                    }
                  }}
                >
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>7-day refund policy</span>
                </a>
              </div>

              <p className="ap-dossier-footnote">
                {props.mode === 'forecast'
                  ? 'One-time USD purchase. Free forecasts need no sign-in; Google sign-in is used at checkout to link and restore your order. Birth dates stay in your browser, and after unlock you confirm your birth year locally to print or save an A4 PDF.'
                  : 'One-time USD purchase — never a subscription. Google sign-in is used at checkout to link and restore your order; after purchase, your monograph renders and prints to A4 PDF locally in your browser.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {showMobileJumpBar && (
        <aside className="ap-mobile-offer-bar no-print" aria-label="Jump to complete monograph preview">
          <div className="ap-mobile-offer-copy">
            <span className="ap-mobile-offer-title">
              {props.mode === 'couples' ? 'Couples Monograph Ready' : '2027 Collector Folio'}
            </span>
            <span className="ap-mobile-offer-sub">
              {props.mode === 'couples'
                ? `${SKU_CATALOG.couples.formattedPrice} once — 2 Folios + Shared Reading`
                : `From ${SKU_CATALOG.personal.formattedPrice} once`}
            </span>
          </div>
          <button
            type="button"
            className={
              props.mode === 'couples'
                ? 'ap-btn ap-btn-wax ap-mobile-offer-btn'
                : 'ap-btn ap-btn-gold ap-mobile-offer-btn'
            }
            onClick={jumpToVitrine}
          >
            Preview folio
          </button>
        </aside>
      )}

      <PricingExitSurvey
        surface="dossier_preview"
        path={routePath}
        sku={selectedSku}
        armed={pricingSeen}
        disabled={props.unlockedSkus.length > 0}
      />
    </>
  );
}
