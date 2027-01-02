import {useBilling, refreshBilling} from '../billing';
import {loadFolio, type FolioDraft, type OpenEdition} from '../lib/folio';
import {forgetDraft, updateDraft} from '../lib/handoff';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  Calendar,
  Compass,
  Grid2x2,
  Lock,
  Pencil,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import type {
  ArcanaNumber,
  BirthDateInput,
  CheckoutSku,
  InvitePayload,
  MatrixChart,
  NodeId,
} from '../types/matrix';
import {
  computeCompatibilityFromCharts,
  computeCompatibilityFromInvite,
  computeExactDecimalAge,
  computePersonalYear,
  computeSoloMatrix,
  reduce22,
} from '../lib/matrix';
import { listSavedCharts, saveChartRecord } from '../lib/vault';
import type { ParseInviteResult } from '../lib/invite';
import { finishChartTask, finishToolJob, startChartTask, trackEvent } from '../lib/analytics';
import { isReportUnlocked } from '../lib/checkout';
import {
  playDialTick,
  playOrbitMerge,
  playPlateReveal,
  playSealBreak,
  playSwitchDetent,
} from '../lib/atelierAudio';
import { getArcanaMeta } from '../data/arcanaMeta';
import { SAMPLE_PERSONAS } from '../data/samplePersonas';
import { getDefaultPreviewChart } from '../lib/defaultChart';
import {
  OrreryAstrolabe,
  type OrreryVariant,
  type OrreryZone,
} from '../components/OrreryAstrolabe';
import { HomeHeroCard } from '../components/HomeHeroCard';
import { HomeGoldenLedger } from '../components/HomeGoldenLedger';
import { HOME_TRUST_STRIP } from '../data/homeGoldenCopy';
import { ChapterRail } from '../components/ChapterRail';
import {
  CommandDock,
  type ArchivePreset,
  type DateFields,
} from '../components/CommandDock';
import { MobileCastingBar } from '../components/MobileCastingBar';
import { SAMPLE_PAIR, sameDate, clampInt, validateDateFields } from '../lib/dateFields';
import { SmartDateBar } from '../components/SmartDateBar';
import { SamplePairButton } from '../components/SamplePairButton';
import { WaxSealSvg } from '../components/WaxSealSvg';
import type { AppRoute } from '../components/Header';
import { LanguageBar } from '../components/LanguageBar';
import type { PartnerCorePair, PosterEdition } from '../lib/posterCanvas';
import type { ExportFormat } from '../components/PosterExport';
import type { HarmonicLens } from '../components/HarmonicFusionViz';
import type { SpreadKey } from '../components/HomeSpreadSection';

// Lazy-loaded below-fold acts, ambient desktop canvas, modals, demo reading, and unlocked monograph.
// Keeps initial `/` entry strictly free of CelestialCanvas, chunk-data-arcana, chunk-arcana-art, chunk-data-karmic, and chunk-data-compat.
const CelestialCanvas = lazy(() =>
  import('../components/CelestialCanvas').then((m) => ({ default: m.CelestialCanvas }))
);
const HomeDemoReading = lazy(() =>
  import('../components/HomeDemoReading').then((m) => ({ default: m.HomeDemoReading }))
);
const HomeMirrorSection = lazy(() =>
  import('../components/HomeMirrorSection').then((m) => ({ default: m.HomeMirrorSection }))
);
const HomeSpreadSection = lazy(() =>
  import('../components/HomeSpreadSection').then((m) => ({ default: m.HomeSpreadSection }))
);
const HomeFusionSection = lazy(() =>
  import('../components/HomeFusionSection').then((m) => ({ default: m.HomeFusionSection }))
);
const HomeEmailSummarySection = lazy(() =>
  import('../components/HomeEmailSummarySection').then((m) => ({ default: m.HomeEmailSummarySection }))
);
const GuidedReadingTour = lazy(() =>
  import('../components/GuidedReadingTour').then((m) => ({ default: m.GuidedReadingTour }))
);
const ArcanaVaultModal = lazy(() =>
  import('../components/ArcanaVaultModal').then((m) => ({ default: m.ArcanaVaultModal }))
);
const CelestialHorizonArc = lazy(() =>
  import('../components/CelestialHorizonArc').then((m) => ({ default: m.CelestialHorizonArc }))
);
const ReflectionMeridian = lazy(() =>
  import('../components/ReflectionMeridian').then((m) => ({ default: m.ReflectionMeridian }))
);
const PersonalYearCard = lazy(() =>
  import('../components/PersonalYearCard').then((m) => ({ default: m.PersonalYearCard }))
);
const MonographVitrine = lazy(() =>
  import('../components/MonographVitrine').then((m) => ({ default: m.MonographVitrine }))
);
const HouseholdFolio = lazy(() =>
  import('../components/HouseholdFolio').then(m => ({default: m.HouseholdFolio}))
);
const ReportView = lazy(() =>
  import('../components/ReportView').then((m) => ({ default: m.ReportView }))
);

const TOUR_STOP_IDS: readonly OrreryZone[] = ['core', 'karmic', 'love_money', 'talents', 'purposes'];

const DEFAULT_SOLO: DateFields = { name: '', day: '14', month: '7', year: '1988' };
const DEFAULT_PARTNER_B: DateFields = { name: 'Partner B', day: '22', month: '11', year: '1991' };
// The paid dossier contains this year and the following year, independent of the free selector.
const DOSSIER_START_YEAR = 2026;
const SAMPLE_SUBTITLE = 'Showing a sample date. Enter yours below for your Core Arcana, Karmic Tail, and step-by-step math — free, no sign-in, all in your browser.';

function focusBirthDate() {
  const mobile = window.matchMedia?.('(max-width: 768px)').matches;
  const input = document.querySelector<HTMLInputElement>(
    mobile ? '.ap-mobile-casting-bar .ap-smart-num.is-day' : '.ap-command-dock .ap-dock-num-input.is-day'
  );
  input?.focus({ preventScroll: true });
  input?.scrollIntoView({ block: 'center' });
}

export interface ExternalVaultLoad {
  nonce: number;
  folio?: FolioDraft;
  mode: 'solo' | 'pair';
  dateA: DateFields;
  dateB?: DateFields;
}

export interface HomePageProps {
  inviteState: ParseInviteResult;
  onDismissInvite: () => void;
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  selectedNodeId: NodeId | null;
  onOpenInvite: (chart: MatrixChart) => void;
  onOpenPoster: (
    chart: MatrixChart,
    edition?: PosterEdition,
    initialFormat?: ExportFormat,
    partnerCores?: PartnerCorePair
  ) => void;
  onOpenCheckout: OpenEdition;
  onOpenVault: () => void;
  vaultCount: number;
  onVaultChange?: (count: number) => void;
  externalVaultLoad?: ExternalVaultLoad | null;
  onActiveChartChange?: (displayed: MatrixChart, soloA: MatrixChart, edition: PosterEdition) => void;
  unlockVersion: number;
  pairModeNonce?: number;
}

function hasUnconfirmedSample(draft?: FolioDraft | null) {
  return !!draft && ((!draft.confirmedA && sameDate(draft.dateA, SAMPLE_PAIR.dateA)) ||
    (!draft.confirmedB && !!draft.dateB && sameDate(draft.dateB, SAMPLE_PAIR.dateB)));
}

function parseFields(fields: DateFields) {
  const check = validateDateFields(fields);
  if (!check.valid) {
    return { valid: false as const, error: check.error, isIncomplete: check.isIncomplete };
  }
  return {
    valid: true as const,
    year: check.year,
    month: check.month,
    day: check.day,
    label: fields.name.trim() || undefined,
  };
}

function buildInvitePartnerAChart(invite: InvitePayload, template: MatrixChart): MatrixChart {
  const { A, B, C, D } = invite.vertices;
  const E = reduce22(A + B + C + D);
  return {
    ...template,
    kind: 'solo',
    label: invite.name,
    birthDateSummary: undefined,
    nodes: {
      ...template.nodes,
      A: { ...template.nodes.A, value: A },
      B: { ...template.nodes.B, value: B },
      C: { ...template.nodes.C, value: C },
      D: { ...template.nodes.D, value: D },
      E: { ...template.nodes.E, value: E },
    },
  };
}

function findChartNodeByArcana(chart: MatrixChart, arcanaNum: ArcanaNumber): NodeId {
  const priority: NodeId[] = [
    'E', 'D2', 'D1', 'D', 'L', 'M', 'K', 'B', 'B1', 'B2', 'A', 'C',
    'F', 'G', 'H', 'I', 'S',
    'personalPurpose', 'socialPurpose', 'spiritualPurpose',
  ];
  for (const id of priority) {
    if (chart.nodes[id]?.value === arcanaNum) return id;
  }
  return 'E';
}

/**
 * Shared IntersectionObserver pool per rootMargin so all 6 below-fold LazyActBoundary
 * wrappers register lazily off the synchronous hydration commit path.
 */
const lazyObserverPool = new Map<
  string,
  { observer: IntersectionObserver; callbacks: Map<Element, () => void> }
>();

function observeLazyAct(el: Element, rootMargin: string, onIntersect: () => void): () => void {
  let bucket = lazyObserverPool.get(rootMargin);
  if (!bucket) {
    const callbacks = new Map<Element, () => void>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const cb = callbacks.get(entry.target);
          if (cb) {
            callbacks.delete(entry.target);
            observer.unobserve(entry.target);
            cb();
          }
        }
      },
      { rootMargin }
    );
    bucket = { observer, callbacks };
    lazyObserverPool.set(rootMargin, bucket);
  }
  bucket.callbacks.set(el, onIntersect);
  bucket.observer.observe(el);
  return () => {
    const current = lazyObserverPool.get(rootMargin);
    if (!current) return;
    current.callbacks.delete(el);
    current.observer.unobserve(el);
  };
}

interface HomeBillingSnapshot {
  returning: boolean;
  failed: boolean;
  receiptStatus?: string;
  personal: boolean;
  couples: boolean;
  family: boolean;
}

const DEFAULT_HOME_BILLING: HomeBillingSnapshot = {
  returning: false,
  failed: false,
  receiptStatus: undefined,
  personal: false,
  couples: false,
  family: false,
};

// Isolates useBilling() subscription into a tiny leaf so hydration reconciliation and
// normal unpurchased /api/pay/plan responses never re-render the 1,800-line HomePage tree.
function HomeBillingBridge({
  unlockVersion,
  onSnapshot,
}: {
  unlockVersion: number;
  onSnapshot: (next: HomeBillingSnapshot) => void;
}) {
  const billing = useBilling();
  const prevKeyRef = useRef<string>('0|0||0|0|0');

  useEffect(() => {
    const hasEdition = (sku: CheckoutSku) =>
      billing.access.includes(sku) ||
      (import.meta.env.DEV && !billing.ready && isReportUnlocked(sku));
    const next: HomeBillingSnapshot = {
      returning: billing.returning,
      failed: billing.phase === 'failed',
      receiptStatus: billing.receiptStatus,
      personal: hasEdition('personal'),
      couples: hasEdition('couples'),
      family: hasEdition('family'),
    };
    const key = `${next.returning ? 1 : 0}|${next.failed ? 1 : 0}|${next.receiptStatus ?? ''}|${next.personal ? 1 : 0}|${next.couples ? 1 : 0}|${next.family ? 1 : 0}`;
    if (key !== prevKeyRef.current) {
      prevKeyRef.current = key;
      onSnapshot(next);
    }
  }, [billing, unlockVersion, onSnapshot]);

  return null;
}

/**
 * IntersectionObserver boundary mounting below-fold lazy chunks only when scrolled near,
 * with a fixed-height obsidian placeholder skeleton so CLS === 0.
 */
function LazyActBoundary({
  minHeight,
  label,
  rootMargin = '160px 0px',
  children,
}: {
  minHeight: number;
  label: string;
  rootMargin?: string;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }
    const el = hostRef.current;
    if (!el) return;

    let unobserve: (() => void) | null = null;
    const timer = window.setTimeout(() => {
      unobserve = observeLazyAct(el, rootMargin, () => setMounted(true));
    }, 0);
    return () => {
      window.clearTimeout(timer);
      unobserve?.();
    };
  }, [mounted, rootMargin]);

  return (
    <div ref={hostRef} style={{ minHeight: mounted ? undefined : `${minHeight}px` }}>
      {mounted ? (
        <Suspense
          fallback={
            <div className="ap-lazy-skeleton" style={{ minHeight: `${minHeight}px` }} aria-busy="true">
              <span>{label}</span>
            </div>
          }
        >
          {children}
        </Suspense>
      ) : (
        <div className="ap-lazy-skeleton" style={{ minHeight: `${minHeight}px` }} aria-hidden="true">
          <span>{label}</span>
        </div>
      )}
    </div>
  );
}

export function HomePage({
  inviteState,
  onDismissInvite,
  onNavigate,
  onInspectNode,
  selectedNodeId,
  onOpenInvite,
  onOpenPoster,
  onOpenCheckout,
  onOpenVault,
  vaultCount,
  onVaultChange,
  externalVaultLoad,
  onActiveChartChange,
  unlockVersion,
  pairModeNonce = 0,
}: HomePageProps) {
  const activeInvite: InvitePayload | null =
    inviteState.status === 'valid' ? inviteState.payload : null;

  const [draft, setDraft] = useState<FolioDraft | null>(null);
  const [persistDraft, setPersistDraft] = useState(false);
  const [view, setView] = useState<FolioDraft['view']>('personal');
  const [mode, setMode] = useState<'solo' | 'pair'>('solo');
  const [dateA, setDateA] = useState<DateFields>(DEFAULT_SOLO);
  const [dateB, setDateB] = useState<DateFields>(DEFAULT_PARTNER_B);
  const [confirmedB, setConfirmedB] = useState(false);
  const [inviteDate, setInviteDate] = useState<DateFields>({
    name: '',
    day: '22',
    month: '11',
    year: '1991',
  });
  const [hasEditedA, setHasEditedA] = useState(false);
  const [soloBridgeDismissed, setSoloBridgeDismissed] = useState(false);
  const [editingPlacardName, setEditingPlacardName] = useState(false);
  const [justSavedToast, setJustSavedToast] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<ArchivePreset['id'] | null>(null);
  // A cleared/retyped example is still an example until explicitly confirmed.
  const editingSamplePair = useRef(false);
  const [hasSubmittedInvite, setHasSubmittedInvite] = useState(false);
  const [pairPlateTab, setPairPlateTab] = useState<'pair' | 'A' | 'B'>('pair');
  const [activeZone, setActiveZone] = useState<OrreryZone>('all');
  const [orreryVariant, setOrreryVariant] = useState<OrreryVariant>('orrery');
  const [activeSpread, setActiveSpread] = useState<SpreadKey>('karmic');
  const [pairLens, setPairLens] = useState<HarmonicLens>('shared');
  const [activeCycleIdx, setActiveCycleIdx] = useState(3);
  const [selectedMeridianIdx, setSelectedMeridianIdx] = useState(3);
  const [showUnlockedReport, setShowUnlockedReport] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStopIndex, setTourStopIndex] = useState(0);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [spreadInView, setSpreadInView] = useState(false);
  const [fusionInView, setFusionInView] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [pulseNonce, setPulseNonce] = useState(0);
  const [canvasEngaged, setCanvasEngaged] = useState(false);
  const [billingSnap, setBillingSnap] = useState<HomeBillingSnapshot>(DEFAULT_HOME_BILLING);
  const [isBreakingSeal, setIsBreakingSeal] = useState(false);
  const [pairUnsealBurst, setPairUnsealBurst] = useState(false);

  const pendingCalculation = useRef<'solo' | 'pair' | 'invite' | null>(null);
  const prevChartSigRef = useRef<string | null>(null);
  const breakTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const spreadSectionRef = useRef<HTMLElement | null>(null);
  const fusionSectionRef = useRef<HTMLElement | null>(null);
  const candleHaloRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Hydrate saved folio draft strictly after mount to match SSR HTML during hydrateRoot.
  useEffect(() => {
    if (activeInvite || (typeof window !== 'undefined' && window.location.hash.includes('invite='))) return;
    const loaded = loadFolio();
    if (!loaded) return;
    setDraft(loaded);
    setPersistDraft(true);
    setView(loaded.view);
    setMode(loaded.dateB || loaded.view === 'couples' ? 'pair' : 'solo');
    setDateA(loaded.dateA);
    if (loaded.dateB) setDateB(loaded.dateB);
    setConfirmedB(Boolean(loaded.confirmedB));
    setHasEditedA(Boolean(loaded.confirmedA));
    editingSamplePair.current = hasUnconfirmedSample(loaded);
    setShowUnlockedReport(true);
  }, []);

  // Load chart(s) from Saved Charts Vault drawer
  useEffect(() => {
    if (!externalVaultLoad) return;
    pendingCalculation.current = null;
    editingSamplePair.current = hasUnconfirmedSample(externalVaultLoad.folio);
    setDateA(externalVaultLoad.dateA);
    setHasEditedA(externalVaultLoad.folio?.confirmedA ?? true);
    setConfirmedB(externalVaultLoad.folio?.confirmedB ?? !!externalVaultLoad.dateB);
    setView(externalVaultLoad.folio?.view ?? (externalVaultLoad.mode === 'pair' ? 'couples' : 'personal'));
    setShowUnlockedReport(true);
    setActivePresetId(null);
    if (externalVaultLoad.mode === 'pair' && externalVaultLoad.dateB) {
      setDateB(externalVaultLoad.dateB);
      setMode('pair');
      setPairPlateTab('pair');
    } else {
      setMode('solo');
      setPairPlateTab('pair');
    }
    setPulseNonce((n) => n + 1);
  }, [externalVaultLoad]);

  // Scroll-choreographed entrances for Act II & Act III
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setSpreadInView(true);
      setFusionInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === spreadSectionRef.current) setSpreadInView(true);
          if (entry.target === fusionSectionRef.current) setFusionInView(true);
        }
      },
      { threshold: 0.14 }
    );

    if (spreadSectionRef.current) observer.observe(spreadSectionRef.current);
    if (fusionSectionRef.current) observer.observe(fusionSectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Subtle GPU-composited Candlelight Cursor Halo (desktop pointer-fine only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!finePointer || reduced) return;

    const halo = candleHaloRef.current;
    if (!halo) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let curX = targetX;
    let curY = targetY;
    let rafId = 0;
    let visible = false;

    const tick = () => {
      curX += (targetX - curX) * 0.11;
      curY += (targetY - curY) * 0.11;
      halo.style.transform = `translate3d(${(curX - 130).toFixed(1)}px, ${(curY - 130).toFixed(1)}px, 0)`;
      if (Math.abs(targetX - curX) > 0.35 || Math.abs(targetY - curY) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        halo.classList.add('is-visible');
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      visible = false;
      halo.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Engage lazy 2D CelestialCanvas strictly on desktop fine-pointer after first user interaction
  // or chart pulse (0ms JS & 0 GPU raster work during initial page load / Lighthouse TBT window).
  useEffect(() => {
    if (canvasEngaged || typeof window === 'undefined') return;
    const fineDesktop =
      window.innerWidth >= 768 &&
      Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!fineDesktop) return;
    if (pulseNonce > 0) {
      setCanvasEngaged(true);
      return;
    }
    const engage = () => setCanvasEngaged(true);
    window.addEventListener('pointermove', engage, { once: true, passive: true });
    window.addEventListener('pointerdown', engage, { once: true, passive: true });
    window.addEventListener('keydown', engage, { once: true, passive: true });
    window.addEventListener('scroll', engage, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointermove', engage);
      window.removeEventListener('pointerdown', engage);
      window.removeEventListener('keydown', engage);
      window.removeEventListener('scroll', engage);
    };
  }, [canvasEngaged, pulseNonce]);

  useEffect(() => {
    if (pairModeNonce > 0) {
      setMode('pair');
      setPairPlateTab('pair');
      setPulseNonce((n) => n + 1);
    }
  }, [pairModeNonce]);

  const parsedA = useMemo(() => parseFields(dateA), [dateA]);
  const parsedB = useMemo(() => parseFields(dateB), [dateB]);
  const parsedInviteB = useMemo(() => parseFields(inviteDate), [inviteDate]);

  const fallbackChart = getDefaultPreviewChart();

  const sampleFusion = useMemo(() => {
    if (!fusionInView && mode !== 'pair') return null;
    const a = computeSoloMatrix({
      year: SAMPLE_PERSONAS.partnerA.year,
      month: SAMPLE_PERSONAS.partnerA.month,
      day: SAMPLE_PERSONAS.partnerA.day,
      label: SAMPLE_PERSONAS.partnerA.name,
    });
    const b = computeSoloMatrix({
      year: SAMPLE_PERSONAS.partnerB.year,
      month: SAMPLE_PERSONAS.partnerB.month,
      day: SAMPLE_PERSONAS.partnerB.day,
      label: SAMPLE_PERSONAS.partnerB.name,
    });
    return { a, b, compat: computeCompatibilityFromCharts(a, b) };
  }, [fusionInView, mode]);

  const soloChartA = useMemo(() => {
    if (!parsedA.valid) return fallbackChart;
    if (
      !hasEditedA &&
      !parsedA.label &&
      parsedA.year === 1988 &&
      parsedA.month === 7 &&
      parsedA.day === 14
    ) {
      return fallbackChart;
    }
    return computeSoloMatrix({
      year: parsedA.year,
      month: parsedA.month,
      day: parsedA.day,
      label: parsedA.label || (hasEditedA ? undefined : 'Preview plate'),
    });
  }, [parsedA, fallbackChart, hasEditedA]);

  const soloChartB = useMemo(() => {
    if (!parsedB.valid) return null;
    return computeSoloMatrix({
      year: parsedB.year,
      month: parsedB.month,
      day: parsedB.day,
      label: parsedB.label || 'Partner B',
    });
  }, [parsedB]);

  const inviteSelfChart = useMemo(() => {
    if (!activeInvite || !parsedInviteB.valid) return null;
    return computeSoloMatrix({
      year: parsedInviteB.year,
      month: parsedInviteB.month,
      day: parsedInviteB.day,
      label: parsedInviteB.label || 'You',
    });
  }, [activeInvite, parsedInviteB]);

  const compatChartFromInvite = useMemo(() => {
    if (!activeInvite || !inviteSelfChart || !hasSubmittedInvite) return null;
    return computeCompatibilityFromInvite(activeInvite, inviteSelfChart);
  }, [activeInvite, inviteSelfChart, hasSubmittedInvite]);

  const compatChartManual = useMemo(() => {
    if (mode !== 'pair' || !parsedA.valid || !soloChartB) return null;
    return computeCompatibilityFromCharts(soloChartA, soloChartB);
  }, [mode, parsedA.valid, soloChartA, soloChartB]);

  const activeCompatChart = compatChartFromInvite ?? compatChartManual;
  const pairInstance = useMemo(() => ({}), [parsedA.day, parsedA.month, parsedA.year, parsedB.day, parsedB.month, parsedB.year]);
  const displayedChart: MatrixChart = useMemo(() => {
    if (compatChartFromInvite) return compatChartFromInvite;
    if (mode === 'pair' && activeCompatChart) {
      if (pairPlateTab === 'A') return soloChartA;
      if (pairPlateTab === 'B' && soloChartB) return soloChartB;
      return activeCompatChart;
    }
    return soloChartA;
  }, [compatChartFromInvite, mode, activeCompatChart, pairPlateTab, soloChartA, soloChartB]);

  const activeBirthDate: BirthDateInput | undefined = useMemo(() => {
    if (displayedChart.kind !== 'solo') return undefined;
    if (mode === 'pair' && pairPlateTab === 'B' && parsedB.valid) {
      return { year: parsedB.year, month: parsedB.month, day: parsedB.day };
    }
    if (parsedA.valid) {
      return { year: parsedA.year, month: parsedA.month, day: parsedA.day };
    }
    return { year: 1988, month: 7, day: 14 };
  }, [displayedChart.kind, mode, pairPlateTab, parsedA, parsedB]);

  const exactAge = useMemo(() => {
    if (!activeBirthDate) return undefined;
    return computeExactDecimalAge(activeBirthDate);
  }, [activeBirthDate]);

  const currentAge = useMemo(() => {
    if (exactAge === undefined) return null;
    const floored = Math.floor(exactAge);
    return floored >= 0 && floored <= 80 ? floored : null;
  }, [exactAge]);

  const [selectedForecastYear, setSelectedForecastYear] = useState(2027);
  const personalYear = useMemo(
    () => computePersonalYear(displayedChart, selectedForecastYear, activeBirthDate),
    [displayedChart, selectedForecastYear, activeBirthDate]
  );

  const defaultPosterEdition: PosterEdition = orreryVariant === 'linen' ? 'linen' : 'midnight';

  useEffect(() => {
    onActiveChartChange?.(displayedChart, soloChartA, defaultPosterEdition);
  }, [displayedChart, soloChartA, defaultPosterEdition, onActiveChartChange]);

  const chartSig = `${displayedChart.kind}:${displayedChart.nodes.A.value}-${displayedChart.nodes.B.value}-${displayedChart.nodes.C.value}-${displayedChart.nodes.D.value}`;
  useEffect(() => {
    if (prevChartSigRef.current === null) {
      prevChartSigRef.current = chartSig;
      return;
    }
    if (prevChartSigRef.current !== chartSig) {
      prevChartSigRef.current = chartSig;
      setRevealKey((k) => k + 1);
      setPulseNonce((n) => n + 1);
    }
  }, [chartSig]);

  useEffect(() => {
    if (currentAge === null) return;
    const bucket = clampInt(Math.floor(currentAge / 10), 0, 7);
    setActiveCycleIdx(bucket);
  }, [currentAge]);

  const handleBillingSnapshot = useCallback((next: HomeBillingSnapshot) => {
    setBillingSnap(next);
  }, []);
  const hasEdition = (sku: CheckoutSku) =>
    sku === 'personal' ? billingSnap.personal : sku === 'couples' ? billingSnap.couples : billingSnap.family;
  const isPersonalUnlocked = billingSnap.personal;
  const isCouplesUnlocked = billingSnap.couples;
  const isFamilyUnlocked = billingSnap.family;
  const selectedView = (view === 'child' || view === 'gift') && !isFamilyUnlocked
    ? 'personal' : view === 'couples' && !isCouplesUnlocked ? 'personal' : view;
  const needsPartner = selectedView === 'couples' || (selectedView === 'child' && mode === 'pair');
  const canPrint = parsedA.valid && hasEditedA && (!needsPartner || (confirmedB && parsedB.valid));
  const hasScrolled = useRef(false);
  const revealReport = () => {
    setShowUnlockedReport(true);
    requestAnimationFrame(() => document.getElementById('unlocked-report')?.scrollIntoView({block:'start', behavior:'instant'}));
  };
  const chooseView = (next: FolioDraft['view']) => {
    if (next === 'couples') setMode('pair');
    setView(next);
    setShowUnlockedReport(true);
  };
  const openFromChart = (sku: CheckoutSku) => {
    const next = sku === 'personal' ? 'personal' : sku === 'couples' || mode === 'pair' ? 'couples' : 'personal';
    if (hasEdition(sku)) {
      chooseView(next);
      revealReport();
      return;
    }
    // An invitation only contains derived partner vertices. Never substitute a sample birth date.
    const fromInvite = !!(activeInvite && inviteSelfChart && hasSubmittedInvite);
    const includeB = !fromInvite && mode === 'pair';
    const record: FolioDraft = {
      view:next, dateA:fromInvite ? inviteDate : dateA, confirmedA:fromInvite || hasEditedA,
      dateB:includeB ? dateB : undefined, confirmedB:includeB && confirmedB,
    };
    onOpenCheckout(sku, fromInvite ? inviteSelfChart!.label : hasEditedA && parsedA.valid
      ? [soloChartA.label, includeB && confirmedB && soloChartB?.label].filter(Boolean).join(' & ')
      : 'Your chart — confirm dates in the report', record);
  };
  useEffect(() => {
    if (!isPersonalUnlocked) return;
    if (!hasScrolled.current && (billingSnap.receiptStatus === 'confirmed' || draft || externalVaultLoad?.folio)) {
      hasScrolled.current = true;
      revealReport();
    }
  }, [billingSnap.receiptStatus, draft, isPersonalUnlocked, externalVaultLoad, unlockVersion]);
  useEffect(() => {
    if (externalVaultLoad && isPersonalUnlocked) revealReport();
  }, [externalVaultLoad, isPersonalUnlocked]);
  useEffect(() => {
    if (persistDraft && isPersonalUnlocked) {
      try {
        const saved = updateDraft({view, dateA, dateB:mode === 'pair' || view === 'couples' ? dateB : undefined,
          confirmedA:hasEditedA, confirmedB:(mode === 'pair' || view === 'couples') && confirmedB});
        if (!saved) setPersistDraft(false);
      } catch { setPersistDraft(false); }
    }
  }, [persistDraft, isPersonalUnlocked, dateA, dateB, mode, view, hasEditedA, confirmedB]);

  // A render alone, a restored chart, a preset or a label edit is not a task.
  // Complete only after React has committed the result of an actual action.
  useEffect(() => {
    const pending = pendingCalculation.current;
    if (!pending) return;
    if (pending === 'invite' && !compatChartFromInvite) return;
    if (pending === 'pair' && !compatChartManual) return;
    if (pending === 'solo' && (!parsedA.valid || soloChartA === fallbackChart)) return;
    pendingCalculation.current = null;
    finishChartTask();
  }, [compatChartFromInvite, compatChartManual, parsedA.valid, soloChartA, fallbackChart]);

  const beginDateCalculation = (next: DateFields, otherValid: boolean) => {
    if (compatChartFromInvite || !parseFields(next).valid || !otherValid) return;
    pendingCalculation.current = mode;
    startChartTask();
  };

  const handleDateAChange = (next: DateFields) => {
    setDateA(next);
    if (sameDate(dateA, next)) return;
    const confirmed = !editingSamplePair.current || !sameDate(next, SAMPLE_PAIR.dateA);
    setHasEditedA(confirmed);
    setActivePresetId(null);
    if (!confirmed) return;
    beginDateCalculation(next, mode === 'solo' || (confirmedB && parsedB.valid));
    if (parseFields(next).valid) {
      if (mode === 'solo') trackEvent('chart_completed', { kind: 'solo' });
      else if (confirmedB && parsedB.valid) trackEvent('compat_completed', { source: 'manual_pair' });
    }
  };

  const handleDateBChange = (next: DateFields) => {
    setDateB(next);
    if (sameDate(dateB, next)) return;
    const confirmed = !editingSamplePair.current || !sameDate(next, SAMPLE_PAIR.dateB);
    setConfirmedB(confirmed);
    setActivePresetId(null);
    if (!confirmed || mode !== 'pair') return;
    beginDateCalculation(next, hasEditedA && parsedA.valid);
    if (hasEditedA && parsedA.valid && parseFields(next).valid) {
      trackEvent('compat_completed', { source: 'manual_pair' });
    }
  };

  const handleQuickSaveToVault = () => {
    const bd = activeBirthDate ?? { year: 1988, month: 7, day: 14 };
    const targetChart = displayedChart.kind === 'solo' ? displayedChart : soloChartA;
    const label =
      targetChart.label && targetChart.label !== 'Preview plate'
        ? targetChart.label
        : `${bd.year}-${String(bd.month).padStart(2, '0')}-${String(bd.day).padStart(2, '0')}`;
    saveChartRecord({
      name: label,
      tag: 'Self',
      birthDate: bd,
      coreArcana: targetChart.nodes.E.value,
      karmicTailKey: targetChart.karmicTail.key,
    });
    const total = listSavedCharts().length;
    onVaultChange?.(total);
    playPlateReveal();
    setJustSavedToast(`Saved "${label}" to Vault (${total})`);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setJustSavedToast(null), 3000);
  };

  const handleZoneChange = useCallback((nextZone: OrreryZone) => {
    finishToolJob('play');
    setActiveZone(nextZone);
    setPulseNonce((n) => n + 1);
    if (nextZone === 'karmic') setActiveSpread('karmic');
    if (nextZone === 'talents') setActiveSpread('talents');
    if (nextZone === 'love_money') setActiveSpread('bridge');
  }, []);

  const handleStartTour = useCallback(() => {
    setTourActive(true);
    setTourStopIndex(0);
    setActiveZone(TOUR_STOP_IDS[0]);
    setPulseNonce((n) => n + 1);
    document.getElementById('calculator-top')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleCloseTour = useCallback(() => {
    setTourActive(false);
    setActiveZone('all');
  }, []);

  const handleToggleTour = useCallback(() => {
    if (tourActive) {
      handleCloseTour();
    } else {
      handleStartTour();
    }
  }, [tourActive, handleCloseTour, handleStartTour]);

  const handleChangeTourStop = useCallback((nextIdx: number) => {
    const safeIdx = clampInt(nextIdx, 0, TOUR_STOP_IDS.length - 1);
    setTourStopIndex(safeIdx);
    const stopZone = TOUR_STOP_IDS[safeIdx];
    setActiveZone(stopZone);
    setPulseNonce((n) => n + 1);
    if (stopZone === 'karmic') setActiveSpread('karmic');
    if (stopZone === 'talents') setActiveSpread('talents');
    if (stopZone === 'love_money') setActiveSpread('bridge');
  }, []);

  const handleSelectPreset = (preset: ArchivePreset) => {
    editingSamplePair.current = preset.kind === 'pair';
    setActivePresetId(preset.id);
    setHasEditedA(preset.kind !== 'pair');
    setDateA(preset.dateA);
    setPulseNonce((n) => n + 1);
    if (preset.kind === 'pair' && preset.dateB) {
      setDateB(preset.dateB);
      setConfirmedB(false);
      setPersistDraft(false);
      setMode('pair');
      setPairPlateTab('pair');
      setPairLens('shared');
      setActiveZone('all');
      setTourActive(false);
    } else {
      setMode('solo');
      setPairPlateTab('pair');
      trackEvent('chart_completed', { kind: 'preset_solo' });
    }
  };

  const handleResetSolo = () => {
    playPlateReveal();
    editingSamplePair.current = false;
    setDateA(DEFAULT_SOLO);
    setDateB(DEFAULT_PARTNER_B);
    setConfirmedB(false);
    setView('personal');
    forgetDraft();
    setPersistDraft(false);
    setHasEditedA(false);
    setActivePresetId(null);
    setMode('solo');
    setPairPlateTab('pair');
    setActiveZone('all');
    setActiveSpread('karmic');
    setTourActive(false);
    setPulseNonce((n) => n + 1);
  };

  const handleRevealInviteCompat = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeInvite || !parsedInviteB.valid || isBreakingSeal) return;

    pendingCalculation.current = 'invite';
    startChartTask();
    playSealBreak();

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (reduced) {
      setHasSubmittedInvite(true);
      setPairUnsealBurst(false);
      setPulseNonce((n) => n + 1);
      playOrbitMerge();
      trackEvent('invite_accepted', { valid: true });
      trackEvent('compat_completed', { source: 'invite' });
      return;
    }

    setIsBreakingSeal(true);
    if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
    breakTimerRef.current = window.setTimeout(() => {
      breakTimerRef.current = null;
      setIsBreakingSeal(false);
      setHasSubmittedInvite(true);
      setPairUnsealBurst(true);
      setPulseNonce((n) => n + 1);
      playOrbitMerge();
      trackEvent('invite_accepted', { valid: true });
      trackEvent('compat_completed', { source: 'invite' });

      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = window.setTimeout(() => {
        burstTimerRef.current = null;
        setPairUnsealBurst(false);
      }, 960);
    }, 680);
  };

  const handleLoadOwnPair = () => {
    playSwitchDetent();
    setMode('pair');
    setPairPlateTab('pair');
    setPulseNonce((n) => n + 1);
    document.getElementById('calculator-top')?.scrollIntoView({ behavior: 'smooth' });
  };

  const coreEntry = getArcanaMeta(displayedChart.nodes.E.value);
  const yearEntry = getArcanaMeta(personalYear.personalYearArcana);
  const heroInspectNodeId: NodeId =
    activeZone === 'ancestral'
      ? 'S'
      : activeZone === 'karmic'
        ? 'D1'
        : activeZone === 'love_money'
          ? 'M'
          : activeZone === 'talents'
            ? 'B'
            : activeZone === 'purposes'
              ? 'personalPurpose'
              : 'E';

  // Act III — Active Pair Fusion Charts
  const isLivePairFusion = Boolean(
    compatChartFromInvite || (mode === 'pair' && compatChartManual && soloChartB)
  );
  const fusionData = useMemo(() => {
    if (compatChartFromInvite && activeInvite && inviteSelfChart) {
      const partnerA = buildInvitePartnerAChart(activeInvite, compatChartFromInvite);
      return {
        partnerA,
        partnerB: inviteSelfChart,
        compat: compatChartFromInvite,
        labelA: activeInvite.name,
        labelB: inviteSelfChart.label,
      };
    }
    if (mode === 'pair' && compatChartManual && soloChartB) {
      return {
        partnerA: soloChartA,
        partnerB: soloChartB,
        compat: compatChartManual,
        labelA: soloChartA.label,
        labelB: soloChartB.label,
      };
    }
    if (sampleFusion) {
      return {
        partnerA: sampleFusion.a,
        partnerB: sampleFusion.b,
        compat: sampleFusion.compat,
        labelA: SAMPLE_PERSONAS.partnerA.name,
        labelB: SAMPLE_PERSONAS.partnerB.name,
      };
    }
    return {
      partnerA: fallbackChart,
      partnerB: fallbackChart,
      compat: fallbackChart,
      labelA: SAMPLE_PERSONAS.partnerA.name,
      labelB: SAMPLE_PERSONAS.partnerB.name,
    };
  }, [
    compatChartFromInvite,
    activeInvite,
    inviteSelfChart,
    mode,
    compatChartManual,
    soloChartA,
    soloChartB,
    sampleFusion,
    fallbackChart,
  ]);

  const isAwaitingUnseal = Boolean(activeInvite && !compatChartFromInvite);
  const isDemoMode = Boolean(!activeInvite && mode === 'pair' && pairPlateTab === 'pair' && activePresetId === 'pair');
  const readingReady = activeInvite ? Boolean(compatChartFromInvite) : parsedA.valid && (mode !== 'pair' || parsedB.valid);
  const hasReportAccess = isPersonalUnlocked || isCouplesUnlocked || isFamilyUnlocked;
  const printingReport = hasReportAccess && showUnlockedReport && canPrint;
  const includesExample = !activeInvite && (!hasEditedA || (mode === 'pair' && !confirmedB));

  const isDefaultPreview = mode === 'solo' && !hasEditedA && !activeInvite;
  const sampleNotice = isDefaultPreview && (
    <div className="no-print" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem 1rem', marginBottom: '0.8rem' }}>
      <span className="ap-act-eyebrow" style={{ margin: 0 }}>Sample chart</span>
      <button type="button" className="ap-btn ap-btn-brass ap-btn-sm" style={{ minHeight: 44 }} onClick={focusBirthDate}>
        Enter my birth date
      </button>
    </div>
  );

  const heroSubtitleLine = isAwaitingUnseal
    ? 'Rule v1.1 — Awaiting Partner B'
    : compatChartFromInvite
      ? `Rule v1.1 Merged Pair — ${compatChartFromInvite.label}`
      : mode === 'pair' && activeCompatChart
        ? `Rule v1.1 Merged Pair — ${displayedChart.label}`
        : `Rule v1.1 (39 Nodes) — ${displayedChart.birthDateSummary ?? displayedChart.label}`;

  const handleSelectOrreryNode = useCallback(
    (nodeId: NodeId) => onInspectNode(displayedChart, nodeId),
    [onInspectNode, displayedChart]
  );

  const hasPrintableReport = Boolean(printingReport && parsedA.valid);

  return (
    <div className={hasPrintableReport ? 'ap-v3-world has-printable-report' : 'ap-v3-world'}>
      <HomeBillingBridge unlockVersion={unlockVersion} onSnapshot={handleBillingSnapshot} />
      {(billingSnap.returning || billingSnap.failed || isPersonalUnlocked ||
        ['unknown','refunded','expired'].includes(billingSnap.receiptStatus ?? '')) && (
        <aside className="ap-paid-access no-print" role="status">
          {billingSnap.returning ? 'Waiting for payment confirmation. Please keep this tab open and avoid paying again.'
            : billingSnap.failed ? 'Could not refresh purchase access. Check again before paying.'
            : billingSnap.receiptStatus === 'unknown' ? 'Use the original browser or send your receipt to hello@arcanapair.com.'
            : isPersonalUnlocked ? 'Your edition is available in this browser.' : 'This order is no longer active.'}
          {isPersonalUnlocked && <button type="button" className="ap-btn ap-btn-brass ap-btn-sm" onClick={revealReport}>Open my report</button>}
          {(billingSnap.returning || billingSnap.failed) && <>
            <button type="button" className="ap-btn ap-btn-brass ap-btn-sm" onClick={refreshBilling}>Check again</button>
            <a href="mailto:hello@arcanapair.com">Get help with a receipt</a>
          </>}
        </aside>
      )}
      {hasReportAccess && (
        <section id="unlocked-report" className="ap-act-section" style={{ paddingTop: '1rem' }}>
          <div className="ap-editorial-shell">
            <div
              className="no-print"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <strong className="font-display" style={{ fontSize: '1.35rem', color: 'var(--gold-bright)' }}>
                {isFamilyUnlocked
                  ? 'Unlocked Family & Circle 5-Chart Pass Monograph'
                  : isCouplesUnlocked
                    ? 'Unlocked Couples Edition Monograph'
                    : 'Unlocked Personal Folio Monograph'}
              </strong>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-brass"
                onClick={() => setShowUnlockedReport((prev) => !prev)}
              >
                {showUnlockedReport ? 'Collapse monograph' : 'Expand monograph'}
              </button>
            </div>

            {showUnlockedReport && (
              <div className="no-print ap-folio-panel">
                <div className="ap-folio-actions">
                  <button className="ap-btn ap-btn-sm ap-btn-brass" type="button" aria-pressed={selectedView === 'personal'} onClick={() => chooseView('personal')}>Personal folio</button>
                  {isCouplesUnlocked && <button className="ap-btn ap-btn-sm ap-btn-brass" type="button" aria-pressed={selectedView === 'couples'} onClick={() => chooseView('couples')}>Couples folio</button>}
                  {isFamilyUnlocked && <>
                    <button className="ap-btn ap-btn-sm ap-btn-brass" type="button" aria-pressed={selectedView === 'child'} onClick={() => chooseView('child')}>Child Matrix folio</button>
                    <button className="ap-btn ap-btn-sm ap-btn-brass" type="button" aria-pressed={selectedView === 'gift'} onClick={() => chooseView('gift')}>Gift certificate</button>
                    <button className="ap-btn ap-btn-sm" type="button" onClick={onOpenVault}>Choose from Vault</button>
                  </>}
                </div>
                <div className="ap-folio-fields">
                  <div>
                    <strong>{selectedView === 'child' ? 'Child' : selectedView === 'gift' ? 'Recipient' : needsPartner ? 'Partner A' : 'Your chart'}</strong>
                    <SmartDateBar idPrefix="folio-a" fields={dateA} onChange={handleDateAChange} showName error={parsedA.valid ? null : parsedA.error} />
                  </div>
                  {needsPartner && <div>
                    <strong>{selectedView === 'child' ? 'Parent' : 'Partner B'}</strong>
                    <SmartDateBar idPrefix="folio-b" fields={dateB} onChange={handleDateBChange} showName error={parsedB.valid ? null : parsedB.error} />
                  </div>}
                </div>
                <div className="ap-folio-actions">
                  {selectedView === 'child' && <button type="button" className="ap-btn ap-btn-sm ap-btn-brass" onClick={() => setMode(mode === 'pair' ? 'solo' : 'pair')}>
                    {mode === 'pair' ? 'Remove parent' : 'Add parent'}
                  </button>}
                  {!canPrint && <span role="status">Enter your details or confirm the dates shown before printing. Unedited fields use examples.</span>}
                  {!canPrint && parsedA.valid && (!needsPartner || parsedB.valid) &&
                    <button className="ap-btn ap-btn-sm ap-btn-wax" type="button" onClick={() => {
                      setHasEditedA(true);
                      if (needsPartner) setConfirmedB(true);
                    }}>Confirm displayed dates</button>}
                  <button type="button" className="ap-hairline-link" onClick={handleResetSolo}>Clear chart details from this tab</button>
                </div>
              </div>
            )}
            {printingReport && parsedA.valid && (
              <div className="ap-monograph-sheet">
                <Suspense
                  fallback={
                    <div className="ap-lazy-skeleton" style={{ minHeight: '420px' }}>
                      <span>Typesetting archival A4 monograph...</span>
                    </div>
                  }
                >
                  {selectedView === 'child' || selectedView === 'gift' ?
                    <HouseholdFolio chart={soloChartA} date={parsedA} parent={needsPartner ? soloChartB : null} gift={selectedView === 'gift'} /> :
                  <ReportView
                    soloChartA={soloChartA}
                    soloChartB={needsPartner ? soloChartB : null}
                    compatibilityChart={needsPartner && soloChartB ? compatChartManual ?? computeCompatibilityFromCharts(soloChartA, soloChartB) : null}
                    editionLabel={needsPartner ? 'Couples Edition monograph' : 'Personal Folio monograph'}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={onInspectNode}
                    onOpenPoster={(c) =>
                      onOpenPoster(
                        c,
                        defaultPosterEdition,
                        'poster',
                        c.kind === 'compatibility' && soloChartB
                          ? { a: soloChartA.nodes.E.value, b: soloChartB.nodes.E.value }
                          : undefined
                      )
                    }
                  />}
                </Suspense>
              </div>
            )}
          </div>
        </section>
      )}

      {!printingReport && (
        <article className="ap-print-only ap-print-reading">
          <strong>ArcanaPair / {displayedChart.kind === 'compatibility' ? 'Compatibility' : 'Destiny Matrix'} / Rule v1.1</strong>
          {!readingReady ? <p>Complete the dates in the calculator before printing.</p> : (
            <>
              {/* A chart without a name can have its ISO birth date as its label. */}
              <h2>{displayedChart.kind === 'compatibility' ? 'Our shared reading' : 'My reading'}</h2>
              {includesExample && <p>Includes example data</p>}
              <p>Center {coreEntry.roman} — {coreEntry.title} / Karmic Tail {displayedChart.karmicTail.key}</p>
              <h3>{coreEntry.keyword}</h3>
              <p>{coreEntry.essence}</p>
              <h3>Notes for next time</h3>
              <hr /><hr /><hr />
              <small>For reflection only. Your chart is a conversation starter, not a prediction.</small>
            </>
          )}
        </article>
      )}

      <div ref={candleHaloRef} className="ap-candle-halo no-print" aria-hidden="true" />

      <ChapterRail />

      {/* ================================================================
          ACT I — FULL-BLEED CELESTIAL ORRERY HERO (100dvh)
          ================================================================ */}
      <section
        id="calculator-top"
        className={tourActive ? 'ap-hero-act is-tour-active' : 'ap-hero-act'}
      >
        <div className="ap-hero-canvas-layer">
          {canvasEngaged && (
            <Suspense fallback={null}>
              <CelestialCanvas pulseNonce={pulseNonce} />
            </Suspense>
          )}
        </div>

        {/* Mobile P0 Fix: Screen-1 Obsidian-Gold Casting Bar IMMEDIATELY below <Header /> (<= 768px) */}
        {!isAwaitingUnseal && (
          <MobileCastingBar
            mode={mode}
            onModeChange={(nextMode) => {
              setMode(nextMode);
              if (nextMode === 'pair') setPairPlateTab('pair');
              setPulseNonce((n) => n + 1);
            }}
            dateA={dateA}
            dateB={dateB}
            onDateAChange={handleDateAChange}
            onDateBChange={handleDateBChange}
            errorA={parsedA.valid ? null : parsedA.error}
            errorB={parsedB.valid ? null : parsedB.error}
            onCast={(committed) => {
              // Use committed fields if provided so synchronous 4-digit year commit never reads a stale closure.
              const effectiveA = committed?.slot === 'A' ? committed.fields : dateA;
              const effectiveB = committed?.slot === 'B' ? committed.fields : dateB;
              const checkA = parseFields(effectiveA);
              const checkB = parseFields(effectiveB);
              const allValid = checkA.valid && (mode !== 'pair' || checkB.valid);
              const hasIncomplete =
                (!checkA.valid && checkA.isIncomplete) ||
                (mode === 'pair' && !checkB.valid && checkB.isIncomplete);
              if (hasIncomplete) {
                setPulseNonce((n) => n + 1);
                return;
              }
              if (!pendingCalculation.current && !allValid) {
                startChartTask();
                finishChartTask('invalid_date');
              } else {
                finishToolJob('play');
              }
              setPulseNonce((n) => n + 1);
            }}
          />
        )}

        {/* Invite status error banner */}
        {(inviteState.status === 'expired' ||
          inviteState.status === 'revoked' ||
          inviteState.status === 'invalid') && (
          <div className="ap-unseal-banner no-print" role="status">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <WaxSealSvg size={38} variant="copper" />
              <p style={{ fontSize: '0.88rem', color: '#F6B89D' }}>
                {inviteState.status === 'expired'
                  ? 'This wax-sealed invitation has expired. Ask your partner for a fresh link, or compare two dates below.'
                  : inviteState.status === 'revoked'
                    ? 'This invitation link was revoked on this device. Stamp a fresh invitation whenever you are ready.'
                    : 'That invitation link could not be verified. You can still explore the Celestial Orrery below.'}
              </p>
            </div>
            <button type="button" className="ap-btn ap-btn-sm ap-btn-brass" onClick={onDismissInvite}>
              Dismiss
            </button>
          </div>
        )}

        {/* Museum Placard H1 + Inline Naming + Save to Vault + Personal Year Badge */}
        <div className={!isAwaitingUnseal && !activeInvite ? 'ap-hero-placard has-sample-pair' : 'ap-hero-placard'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            {editingPlacardName && mode === 'solo' && !isAwaitingUnseal ? (
              <input
                type="text"
                maxLength={36}
                autoFocus
                className="ap-hero-inline-name"
                aria-label="Chart display label"
                placeholder="Name your chart..."
                value={dateA.name}
                onChange={(e) => handleDateAChange({ ...dateA, name: e.target.value })}
                onBlur={() => setEditingPlacardName(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') setEditingPlacardName(false);
                }}
              />
            ) : (
              <h1 className="ap-hero-h1">
                {isAwaitingUnseal
                  ? 'Sealed Partner Invitation'
                  : compatChartFromInvite
                    ? 'Your Shared Celestial Matrix'
                    : mode === 'pair'
                      ? 'Couples Celestial Matrix'
                      : dateA.name.trim()
                        ? `${dateA.name.trim()} — Celestial Matrix`
                        : 'Free Destiny Matrix Calculator'}
              </h1>
            )}

            {mode === 'solo' && !isAwaitingUnseal && !editingPlacardName && (
              <button
                type="button"
                className="ap-hero-rename-btn no-print"
                aria-label="Rename this chart label"
                title="Name this chart"
                onClick={() => setEditingPlacardName(true)}
              >
                <Pencil size={12} strokeWidth={1.8} />
              </button>
            )}
          </div>

          <span
            className="ap-hero-subcaption tabular"
            style={isDefaultPreview ? { maxWidth: '56ch', fontSize: '0.9rem', lineHeight: 1.45, letterSpacing: 'normal', color: 'var(--ivory-muted)' } : undefined}
          >
            {isDefaultPreview ? SAMPLE_SUBTITLE : heroSubtitleLine}
          </span>

          {!isAwaitingUnseal && (
            <div className="ap-hero-placard-actions no-print">
              {isDefaultPreview && !activeInvite && (
                <button
                  type="button"
                  className="ap-hero-meta-pill is-primary"
                  onClick={focusBirthDate}
                >
                  <Sparkles size={13} strokeWidth={1.8} />
                  <span>Calculate my free chart</span>
                </button>
              )}

              {!activeInvite && (
                <SamplePairButton variant="placard" onTry={() => handleSelectPreset(SAMPLE_PAIR)} />
              )}

              <button
                type="button"
                className="ap-hero-meta-pill"
                onClick={handleQuickSaveToVault}
              >
                {justSavedToast ? (
                  <>
                    <BookmarkCheck size={13} strokeWidth={1.9} color="#6AC2A8" />
                    <span>{justSavedToast}</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus size={13} strokeWidth={1.8} />
                    <span>Save to Vault</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="ap-hero-meta-pill is-gold"
                onClick={() => {
                  playSwitchDetent();
                  document.getElementById('act-personal-year')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Calendar size={13} strokeWidth={1.8} />
                <span className="tabular">
                  {selectedForecastYear} Personal Year: {yearEntry.roman} {yearEntry.title}
                </span>
              </button>
            </div>
          )}

          {!isAwaitingUnseal && isDefaultPreview && (
            <ul className="ap-hero-trust-strip no-print" aria-label="Calculator privacy and pricing summary">
              {HOME_TRUST_STRIP.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {mode === 'pair' && activeCompatChart && !compatChartFromInvite && (
            <div className="ap-pair-lens-pills no-print" role="tablist" aria-label="Choose active pair view">
              <button
                type="button"
                role="tab"
                aria-selected={pairPlateTab === 'pair'}
                className={pairPlateTab === 'pair' ? 'ap-pair-lens-btn is-active' : 'ap-pair-lens-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setPairPlateTab('pair');
                }}
              >
                Merged Pair
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pairPlateTab === 'A'}
                className={pairPlateTab === 'A' ? 'ap-pair-lens-btn is-active' : 'ap-pair-lens-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setPairPlateTab('A');
                }}
              >
                {soloChartA.label}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pairPlateTab === 'B'}
                className={pairPlateTab === 'B' ? 'ap-pair-lens-btn is-active' : 'ap-pair-lens-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setPairPlateTab('B');
                }}
              >
                {soloChartB?.label ?? 'Partner B'}
              </button>
            </div>
          )}

          {activeInvite && compatChartFromInvite && (
            <div className="ap-invite-live-strip no-print" style={{ marginTop: '0.45rem' }}>
              <span>Seal broken with {activeInvite.name}</span>
              <button
                type="button"
                className="ap-link-button"
                style={{ fontSize: '0.78rem' }}
                onClick={onDismissInvite}
              >
                Clear invite
              </button>
            </div>
          )}
        </div>

        {!isAwaitingUnseal && <LanguageBar />}

        {/* Two-Artifact Open Celestial Stage */}
        <div id="pair-preview" className="ap-hero-stage" tabIndex={-1} role="region"
          aria-label={isDemoMode ? 'Fictional couple compatibility matrix and reading' : 'Live matrix'}>
          <div className="ap-hero-orrery-col">
            <div className="ap-orrery-frame">
              <OrreryAstrolabe
                chart={displayedChart}
                selectedNodeId={selectedNodeId}
                activeZone={activeZone}
                variant={orreryVariant}
                revealKey={revealKey}
                pairUnsealBurst={pairUnsealBurst}
                onSelectNode={handleSelectOrreryNode}
              />
            </div>
          </div>

          <div className="ap-hero-card-col">
            {isAwaitingUnseal && activeInvite ? (
              <form
                onSubmit={handleRevealInviteCompat}
                className={isBreakingSeal ? 'ap-unseal-envelope is-breaking' : 'ap-unseal-envelope'}
                aria-label="Unseal partner invitation"
              >
                <div className="ap-unseal-cotton-flap">
                  <WaxSealSvg
                    size={70}
                    variant="crimson"
                    state={isBreakingSeal ? 'breaking' : 'intact'}
                    label="Sealed partner invitation"
                  />
                  <div>
                    <span className="ap-act-eyebrow" style={{ marginBottom: '0.16rem' }}>
                      Private fragment vault
                    </span>
                    <h2 style={{ fontSize: '1.52rem', color: 'var(--ivory)', lineHeight: 1.12 }}>
                      Unseal {activeInvite.name}&apos;s Invitation
                    </h2>
                    <p style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)', marginTop: '0.24rem' }}>
                      Only four derived vertices were shared. Their birth date stays hidden.
                    </p>
                  </div>
                </div>

                <div className="ap-vertex-seal-row" aria-label="Partner A shared derived vertices">
                  {(['A', 'B', 'C', 'D'] as const).map((vid) => (
                    <span key={vid} className="ap-vertex-chip">
                      <span>{vid}</span>
                      <strong>{activeInvite.vertices[vid]}</strong>
                    </span>
                  ))}
                  <span className="ap-vertex-chip is-locked">
                    <Lock size={11} strokeWidth={2} />
                    <span>Date private</span>
                  </span>
                </div>

                <SmartDateBar
                  idPrefix="unseal-b"
                  fields={inviteDate}
                  onChange={setInviteDate}
                  error={parsedInviteB.valid ? null : parsedInviteB.error}
                  showName
                  namePlaceholder="Your first name or initials (optional)"
                />

                <button
                  type="submit"
                  className="ap-btn ap-btn-wax"
                  disabled={!parsedInviteB.valid || isBreakingSeal}
                  style={{ width: '100%' }}
                >
                  <Stamp size={16} strokeWidth={1.7} />
                  {isBreakingSeal ? 'Breaking wax seal...' : 'Break Seal & Reveal Pair Matrix'}
                </button>

                <button
                  type="button"
                  className="ap-btn ap-btn-sm ap-btn-quiet"
                  disabled={isBreakingSeal}
                  onClick={onDismissInvite}
                >
                  Dismiss invitation
                </button>
              </form>
            ) : isDemoMode ? (
              <Suspense
                fallback={
                  <div className="ap-lazy-skeleton" style={{ minHeight: '360px', width: '100%', maxWidth: '440px' }} aria-busy="true">
                    <span>Opening sample pair specimen...</span>
                  </div>
                }
              >
                <HomeDemoReading chart={displayedChart} onInspectNode={onInspectNode} />
              </Suspense>
            ) : (
              <>
                <HomeHeroCard
                  chart={displayedChart}
                  activeZone={activeZone}
                  onInspectNode={onInspectNode}
                />

                <div className="ap-zone-pill-row no-print" role="group" aria-label="Highlight key matrix zones">
                  <button
                    type="button"
                    className={activeZone === 'karmic' ? 'ap-zone-pill is-karmic is-active' : 'ap-zone-pill is-karmic'}
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'karmic' ? 'all' : 'karmic');
                    }}
                  >
                    Karmic Tail {displayedChart.karmicTail.key}
                  </button>

                  <button
                    type="button"
                    className={activeZone === 'love_money' ? 'ap-zone-pill is-bridge is-active' : 'ap-zone-pill is-bridge'}
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'love_money' ? 'all' : 'love_money');
                    }}
                  >
                    Love &amp; Money {displayedChart.nodes.L.value}-{displayedChart.nodes.M.value}-{displayedChart.nodes.K.value}
                  </button>

                  <button
                    type="button"
                    className={activeZone === 'ancestral' ? 'ap-zone-pill is-active' : 'ap-zone-pill'}
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'ancestral' ? 'all' : 'ancestral');
                    }}
                  >
                    Ancestral S={displayedChart.nodes.S.value}
                  </button>

                  <button
                    type="button"
                    className={activeZone === 'purposes' ? 'ap-zone-pill is-active' : 'ap-zone-pill'}
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'purposes' ? 'all' : 'purposes');
                    }}
                  >
                    Purposes {displayedChart.nodes.personalPurpose.value}/{displayedChart.nodes.socialPurpose.value}/{displayedChart.nodes.spiritualPurpose.value}
                  </button>
                </div>

                <div className="ap-hero-micro-actions no-print">
                  <button
                    type="button"
                    className="ap-hairline-link"
                    style={{ fontSize: '0.82rem' }}
                    onClick={() => onInspectNode(displayedChart, heroInspectNodeId)}
                  >
                    <Compass size={13} strokeWidth={1.7} />
                    Inspect math
                  </button>
                  <button
                    type="button"
                    className="ap-hairline-link"
                    style={{ fontSize: '0.82rem', color: 'var(--ivory-muted)', borderBottomColor: 'rgba(217, 179, 114, 0.3)' }}
                    onClick={() => {
                      playSwitchDetent();
                      setVaultOpen(true);
                    }}
                  >
                    <Grid2x2 size={13} strokeWidth={1.7} />
                    22 Arcana Vault
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Dismissible Inline Solo-to-Pair Bridge after user edits solo date */}
        {hasEditedA && mode === 'solo' && !soloBridgeDismissed && !activeInvite && (
          <div className="ap-solo-pair-bridge no-print" role="status">
            <span style={{ fontSize: '0.88rem', color: 'var(--ivory)' }}>
              See what shifts when you add someone — seal a private Wax-Sealed Invite.
            </span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-wax"
                onClick={() => onOpenInvite(soloChartA)}
              >
                <Stamp size={13} />
                Seal Invite
              </button>
              <button
                type="button"
                className="ap-icon-close"
                style={{ minWidth: '40px', minHeight: '40px' }}
                aria-label="Dismiss partner invite prompt"
                onClick={() => setSoloBridgeDismissed(true)}
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Lazy Guided Tour Ribbon */}
        {tourActive && (
          <div className="ap-tour-stage-slot no-print">
            <Suspense fallback={null}>
              <GuidedReadingTour
                active={tourActive}
                stopIndex={tourStopIndex}
                chart={displayedChart}
                onChangeStop={handleChangeTourStop}
                onClose={handleCloseTour}
                onInspectNode={(nid) => onInspectNode(displayedChart, nid)}
              />
            </Suspense>
          </div>
        )}

        {/* Floating Smoked-Obsidian Glass Command Dock */}
        <CommandDock
          mode={mode}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            if (nextMode === 'pair') setPairPlateTab('pair');
            setPulseNonce((n) => n + 1);
          }}
          dateA={dateA}
          dateB={dateB}
          onDateAChange={handleDateAChange}
          onDateBChange={handleDateBChange}
          errorA={parsedA.valid ? null : parsedA.error}
          errorB={parsedB.valid ? null : parsedB.error}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          activeZone={activeZone}
          onZoneChange={handleZoneChange}
          orreryVariant={orreryVariant}
          onToggleVariant={() =>
            setOrreryVariant((prev) => (prev === 'orrery' ? 'linen' : 'orrery'))
          }
          onOpenPoster={() =>
            onOpenPoster(
              displayedChart,
              defaultPosterEdition,
              'poster',
              displayedChart.kind === 'compatibility'
                ? compatChartFromInvite && activeInvite && inviteSelfChart
                  ? {
                      a: reduce22(
                        activeInvite.vertices.A +
                          activeInvite.vertices.B +
                          activeInvite.vertices.C +
                          activeInvite.vertices.D
                      ),
                      b: inviteSelfChart.nodes.E.value,
                    }
                  : soloChartB
                    ? { a: soloChartA.nodes.E.value, b: soloChartB.nodes.E.value }
                    : undefined
                : undefined
            )
          }
          onOpenVault={onOpenVault}
          vaultCount={vaultCount}
          showReset={hasEditedA || mode === 'pair'}
          onReset={handleResetSolo}
          isDefaultPreview={isDefaultPreview}
          tourActive={tourActive}
          onToggleTour={handleToggleTour}
          inviteLockedName={compatChartFromInvite ? activeInvite?.name ?? null : null}
          inviteDate={inviteDate}
          onInviteDateChange={setInviteDate}
          inviteError={parsedInviteB.valid ? null : parsedInviteB.error}
        />
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          MIRROR INSIGHT & REPEATING-ARCANA AHA CALLOUT (HERO -> ACT II)
          ================================================================ */}
      <section className="ap-mirror-section" aria-labelledby="mirror-insight-heading">
        <div className="ap-editorial-shell">
          <LazyActBoundary minHeight={260} rootMargin="0px" label="Synthesizing Outer Mask vs. Private Center...">
            <HomeMirrorSection
              displayedChart={displayedChart}
              soloChart={soloChartA}
              targetYear={selectedForecastYear === 2027 ? 2027 : 2026}
              printingReport={printingReport}
              readingReady={readingReady}
              unlockedPersonal={isPersonalUnlocked}
              onUnlockPersonal={() => openFromChart('personal')}
              onOpenSample={() => onNavigate('/sample-report')}
              onNavigate={onNavigate}
            />
          </LazyActBoundary>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT II — YOUR COLLECTIBLE ARCANA SPREAD (3 Fanned Foil Cards + Vault)
          ================================================================ */}
      <section
        id="act-spread"
        ref={spreadSectionRef}
        className="ap-act-section"
        aria-labelledby="spread-act-heading"
      >
        <div className="ap-editorial-shell">
          <LazyActBoundary minHeight={440} label="Arranging 3-card collectible spread...">
            <HomeSpreadSection
              displayedChart={displayedChart}
              activeSpread={activeSpread}
              onChangeSpread={setActiveSpread}
              spreadInView={spreadInView}
              onInspectNode={onInspectNode}
              onNavigate={onNavigate}
              onOpenVault={() => setVaultOpen(true)}
            />
          </LazyActBoundary>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT III — HARMONIC PAIR FUSION & COUPLE CONVERSATION DECK (LAZY)
          ================================================================ */}
      <section
        id="act-fusion"
        ref={fusionSectionRef}
        className="ap-act-section"
        aria-labelledby="fusion-act-heading"
      >
        <div className="ap-editorial-shell">
          <div className="ap-fusion-header">
            <div>
              <span className="ap-act-eyebrow">
                {isLivePairFusion ? 'Live pair resonance' : 'Couples compatibility atelier'}
              </span>
              <h2 id="fusion-act-heading" style={{ color: 'var(--ivory)' }}>
                Harmonic Pair Fusion
              </h2>
              <p style={{ marginTop: '0.45rem', color: 'var(--ivory-muted)', maxWidth: '58ch', fontSize: '0.98rem' }}>
                {isLivePairFusion
                  ? `Showing merged Rule v1.1 orbits for ${fusionData.labelA} & ${fusionData.labelB}. Select either ring or the shared center, or draw from your conversation deck.`
                  : `Previewing editorial specimen ${SAMPLE_PERSONAS.partnerA.name} & ${SAMPLE_PERSONAS.partnerB.name}. Click either ring to shift perspective, or open the full Compatibility Atelier.`}
              </p>
            </div>

            <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              {!isLivePairFusion && (
                <button
                  type="button"
                  className="ap-btn ap-btn-sm ap-btn-brass"
                  onClick={handleLoadOwnPair}
                >
                  <Sparkles size={14} strokeWidth={1.7} />
                  Load your own pair dates
                </button>
              )}
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-brass"
                onClick={() => onNavigate('/compatibility')}
              >
                Full Pair Atelier
                <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-sm ap-btn-wax"
                onClick={() => onOpenInvite(soloChartA)}
              >
                <Stamp size={14} strokeWidth={1.7} />
                Seal private invitation
              </button>
            </div>
          </div>

          <LazyActBoundary minHeight={580} label="Loading Harmonic Pair Fusion & Conversation Deck...">
            <HomeFusionSection
              fusionData={fusionData}
              pairLens={pairLens}
              onChangePairLens={setPairLens}
              fusionInView={fusionInView}
              onInspectNode={onInspectNode}
              onOpenInvite={() => onOpenInvite(soloChartA)}
            />
          </LazyActBoundary>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT IV — 64-POINT CELESTIAL HORIZON, PERSONAL YEAR & 7 CENTERS (LAZY)
          ================================================================ */}
      <section id="act-horizon" className="ap-act-section" aria-labelledby="horizon-act-heading">
        <div className="ap-editorial-shell">
          <div style={{ maxWidth: '64ch', marginBottom: '1.8rem' }}>
            <span className="ap-act-eyebrow">64-point 1.25-year precision ring &amp; annual cadence</span>
            <h2 id="horizon-act-heading" style={{ color: 'var(--ivory)' }}>
              Celestial Horizon (0–80 Years)
            </h2>
            <p style={{ marginTop: '0.48rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
              Every decade subdivides into eight exact 1.25-year binary midpoints under Rule v1.1. Scrub the Vernier arc to inspect any milestone and see where your current age rests.
            </p>
          </div>

          <LazyActBoundary minHeight={680} label="Calibrating 64-Point Vernier Horizon & Personal Year...">
            <CelestialHorizonArc
              chart={displayedChart}
              selectedIndex={activeCycleIdx}
              onSelectIndex={(idx) => {
                playDialTick();
                setActiveCycleIdx(idx);
              }}
              currentAge={currentAge}
              exactAge={exactAge ?? null}
              onInspectVertex={(nid) => onInspectNode(displayedChart, nid)}
            />

            <div id="act-personal-year" style={{ marginTop: '2.4rem', scrollMarginTop: '84px' }}>
              <PersonalYearCard
                cycle={personalYear}
                onYearChange={setSelectedForecastYear}
                onInspectNode={(nid) => onInspectNode(displayedChart, nid)}
              />
            </div>

            <div className="ap-act4-meridian-wrap">
              <div style={{ maxWidth: '64ch', marginBottom: '1.45rem' }}>
                <h3 style={{ fontSize: '1.78rem', color: 'var(--ivory)' }}>
                  Seven luminous reflection centers
                </h3>
                <p style={{ marginTop: '0.32rem', fontSize: '0.92rem', color: 'var(--ivory-muted)' }}>
                  Cultural symbolism for personal journaling only — never medical or physical claims.
                </p>
              </div>

              <ReflectionMeridian
                chart={displayedChart}
                selectedIndex={selectedMeridianIdx}
                onSelectIndex={(idx) => {
                  playSwitchDetent();
                  setSelectedMeridianIdx(idx);
                }}
                onInspectNode={(nid) => onInspectNode(displayedChart, nid)}
              />
            </div>
          </LazyActBoundary>

          {/* Transparent 5-Vertex Rule v1.1 Proof Strip */}
          <aside className="ap-proof-strip" aria-label="Live Rule v1.1 derivation ledger">
            <div className="ap-proof-strip-head">
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.2rem' }}>
                  Transparent arithmetic
                </span>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--ivory)' }}>
                  All 39 nodes traceable to the birth date
                </h3>
              </div>

              <a
                href="/methodology"
                className="ap-hairline-link no-print"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/methodology');
                }}
              >
                Read complete Rule v1.1 methodology
                <ArrowUpRight size={15} strokeWidth={1.7} />
              </a>
            </div>

            <div className="ap-proof-strip-grid">
              {(['A', 'B', 'C', 'D', 'E'] as const).map((nid) => {
                const node = displayedChart.nodes[nid];
                return (
                  <button
                    key={nid}
                    type="button"
                    className="ap-proof-plaque"
                    onClick={() => onInspectNode(displayedChart, nid)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span className="ap-ledger-code">{nid}</span>
                      <strong className="font-lapidary tabular" style={{ fontSize: '1.22rem', color: 'var(--gold-bright)' }}>
                        {node.value}
                      </strong>
                    </div>
                    <strong style={{ fontSize: '0.86rem', color: 'var(--ivory)' }}>
                      {node.shortLabel}
                    </strong>
                    <span
                      className="tabular"
                      style={{
                        fontSize: '0.78rem',
                        lineHeight: 1.4,
                        color: 'var(--ivory-subtle)',
                        width: '100%',
                      }}
                    >
                      {node.formula}
                    </span>
                  </button>
                );
              })}
            </div>
            <p
              className="no-print"
              style={{
                marginTop: '1rem',
                paddingTop: '0.85rem',
                borderTop: '1px solid rgba(217, 179, 114, 0.16)',
                fontSize: '0.9rem',
                color: 'var(--ivory-muted)',
              }}
            >
              Wondering how 22-Arcana numerology differs from Chinese BaZi? Read{' '}
              <a
                href="/destiny-matrix-vs-four-pillars/"
                className="ap-chart-link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/destiny-matrix-vs-four-pillars/');
                }}
              >
                Destiny Matrix vs. Four Pillars of Destiny
              </a>
              .
            </p>
          </aside>
          <LazyActBoundary minHeight={340} label="Preparing archetype email digest...">
            <HomeEmailSummarySection
              displayedChart={displayedChart}
              selectedForecastYear={selectedForecastYear}
              personalYearArcana={personalYear.personalYearArcana}
              sampleNotice={sampleNotice}
            />
          </LazyActBoundary>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT V — LIVE 12-CHAPTER MONOGRAPH VITRINE & COLLECTOR EDITIONS (LAZY)
          ================================================================ */}
      <div id="act-editions" style={{ scrollMarginTop: '78px' }}>
        {isDefaultPreview && <div className="ap-editorial-shell no-print" style={{ paddingTop: '1.5rem' }}>{sampleNotice}</div>}
        <LazyActBoundary minHeight={820} label="Opening 12-Chapter Monograph Vitrine...">
          <MonographVitrine
            displayedChart={displayedChart}
            soloChartA={soloChartA}
            compatLabel={(activeCompatChart ?? fusionData.compat).label}
            pairResult={compatChartManual && hasEditedA && confirmedB && !activeInvite ? pairInstance : null}
            birthDate={activeBirthDate}
            targetYear={DOSSIER_START_YEAR}
            isPersonalUnlocked={isPersonalUnlocked}
            isCouplesUnlocked={isCouplesUnlocked}
            isFamilyUnlocked={isFamilyUnlocked}
            onOpenSample={() => onNavigate('/sample-report')}
            onOpenCheckout={openFromChart}
          />
        </LazyActBoundary>
      </div>

      <HomeGoldenLedger
        onFocusCalculator={focusBirthDate}
        onOpenCheckout={openFromChart}
        onNavigate={onNavigate}
      />

      {/* Lazy Full 22-Arcana Collector Gallery Cabinet Modal */}
      {vaultOpen && (
        <Suspense fallback={null}>
          <ArcanaVaultModal
            open={vaultOpen}
            onClose={() => setVaultOpen(false)}
            chart={displayedChart}
            onNavigate={(path) => {
              setVaultOpen(false);
              onNavigate(path as AppRoute);
            }}
            onInspectArcana={(num) => {
              setVaultOpen(false);
              onInspectNode(displayedChart, findChartNodeByArcana(displayedChart, num));
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
