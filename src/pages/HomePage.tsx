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
  validateBirthDate,
} from '../lib/matrix';
import { synthesizeHomeSummary } from '../lib/homeSynthesis';
import { listSavedCharts, saveChartRecord } from '../lib/vault';
import type { ParseInviteResult } from '../lib/invite';
import { finishChartTask, finishToolJob, startChartTask, trackEvent } from '../lib/analytics';
import { isReportUnlocked } from '../lib/checkout';
import { PrintButton } from '../components/Print';
import {
  playDialTick,
  playOrbitMerge,
  playPlateReveal,
  playSealBreak,
  playSwitchDetent,
} from '../lib/atelierAudio';
import { getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import {
  COMPATIBILITY_DATA,
  describeBalanceBridge,
  SAMPLE_PERSONAS,
} from '../data/compatibility';
import { CelestialCanvas } from '../components/CelestialCanvas';
import {
  OrreryAstrolabe,
  type OrreryVariant,
  type OrreryZone,
} from '../components/OrreryAstrolabe';
import { ArcanaFoilCard } from '../components/ArcanaFoilCard';
import { ChapterRail } from '../components/ChapterRail';
import {
  CommandDock,
  type ArchivePreset,
  type DateFields,
} from '../components/CommandDock';
import { MobileCastingBar } from '../components/MobileCastingBar';
import { SAMPLE_PAIR, sameDate, SmartDateBar, clampInt } from '../components/DateInstrument';
import { SamplePairButton } from '../components/SamplePairButton';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { EmailSummaryCard } from '../components/EmailSummaryCard';
import type { AppRoute } from '../components/Header';
import { LanguageBar } from '../components/LanguageBar';
import type { PartnerCorePair, PosterEdition } from '../lib/posterCanvas';
import type { ExportFormat } from '../components/PosterExport';
import type { HarmonicLens } from '../components/HarmonicFusionViz';

// Lazy-loaded below-fold acts, modals, and unlocked monograph to keep entry JS <= 220 kB
const GuidedReadingTour = lazy(() =>
  import('../components/GuidedReadingTour').then((m) => ({ default: m.GuidedReadingTour }))
);
const ArcanaVaultModal = lazy(() =>
  import('../components/ArcanaVaultModal').then((m) => ({ default: m.ArcanaVaultModal }))
);
const HarmonicFusionViz = lazy(() =>
  import('../components/HarmonicFusionViz').then((m) => ({ default: m.HarmonicFusionViz }))
);
const CoupleConversationDeck = lazy(() =>
  import('../components/CoupleConversationDeck').then((m) => ({ default: m.CoupleConversationDeck }))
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
const SAMPLE_SUBTITLE = 'This chart uses a sample date. Enter yours to see your center number and how it’s calculated, free. Use it as a journal prompt.';

function focusBirthDate() {
  const mobile = window.matchMedia?.('(max-width: 768px)').matches;
  const input = document.querySelector<HTMLInputElement>(
    mobile ? '.ap-mobile-casting-bar .ap-smart-num.is-day' : '.ap-command-dock .ap-dock-num-input.is-day'
  );
  input?.focus({ preventScroll: true });
  input?.scrollIntoView({ block: 'center' });
}

type SpreadKey = 'karmic' | 'talents' | 'bridge';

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
  const day = Number(fields.day);
  const month = Number(fields.month);
  const year = Number(fields.year);
  const check = validateBirthDate(year, month, day);
  if (!check.valid) {
    return { valid: false as const, error: check.error ?? 'Enter a valid calendar date.' };
  }
  return { valid: true as const, year, month, day, label: fields.name.trim() || undefined };
}

function firstSentence(prose: string): string {
  const match = prose.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : prose;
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
 * IntersectionObserver boundary (rootMargin: '400px') mounting below-fold lazy chunks
 * with a fixed-height obsidian placeholder skeleton so CLS === 0.
 */
function LazyActBoundary({
  minHeight,
  label,
  children,
}: {
  minHeight: number;
  label: string;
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

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mounted]);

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

  const fallbackChart = useMemo(
    () => computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Preview plate' }),
    []
  );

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

  const personalDossier = useMemo(
    () => synthesizeHomeSummary(displayedChart),
    [displayedChart]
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

  const billing = useBilling();
  const hasEdition = (sku: CheckoutSku) => billing.access.includes(sku) ||
    (import.meta.env.DEV && !billing.ready && isReportUnlocked(sku));
  const isPersonalUnlocked = hasEdition('personal');
  const isCouplesUnlocked = hasEdition('couples');
  const isFamilyUnlocked = hasEdition('family');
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
    if (!hasScrolled.current && (billing.receiptStatus === 'confirmed' || draft || externalVaultLoad?.folio)) {
      hasScrolled.current = true;
      revealReport();
    }
  }, [billing.receiptStatus, draft, isPersonalUnlocked, externalVaultLoad, unlockVersion]);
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

  const coreEntry = getArcana(displayedChart.nodes.E.value);
  const yearEntry = getArcana(personalYear.personalYearArcana);
  const karmicEntry = describeKarmicTail(
    displayedChart.karmicTail.inner,
    displayedChart.karmicTail.middle,
    displayedChart.karmicTail.outer
  );
  const bridgeNote = describeBalanceBridge(
    displayedChart.nodes.L.value,
    displayedChart.nodes.K.value,
    displayedChart.nodes.M.value
  );
  const compatUnion =
    displayedChart.kind === 'compatibility'
      ? COMPATIBILITY_DATA[displayedChart.nodes.E.value]
      : null;

  const heroCardSpec = useMemo(() => {
    if (activeZone === 'ancestral') {
      const sArc = getArcana(displayedChart.nodes.S.value);
      return {
        nodeId: 'S' as NodeId,
        arcanaNumber: displayedChart.nodes.S.value,
        subtitle: `${sArc.title} — Lineage S`,
        essence: firstSentence(sArc.essence),
        backSummary: displayedChart.ancestralTriads.alternateAncestralNote.explanation,
        backPractice: sArc.weeklyMicroPractice,
        backPrompt: sArc.reflectionPrompt,
      };
    }
    if (activeZone === 'karmic') {
      return {
        nodeId: 'D1' as NodeId,
        arcanaNumber: displayedChart.karmicTail.middle,
        subtitle: karmicEntry.title,
        essence: firstSentence(karmicEntry.corePattern),
        backSummary: karmicEntry.corePattern,
        backPractice: karmicEntry.weeklyStep,
        backPrompt: karmicEntry.reflectionQuestion,
      };
    }
    if (activeZone === 'love_money') {
      const mArcana = getArcana(displayedChart.nodes.M.value);
      return {
        nodeId: 'M' as NodeId,
        arcanaNumber: displayedChart.nodes.M.value,
        subtitle: `${mArcana.title} — Bridge`,
        essence: firstSentence(bridgeNote.tensionNote),
        backSummary: bridgeNote.tensionNote,
        backPractice: bridgeNote.integrationCue,
        backPrompt: mArcana.reflectionPrompt,
      };
    }
    if (activeZone === 'talents') {
      const bArcana = getArcana(displayedChart.nodes.B.value);
      return {
        nodeId: 'B' as NodeId,
        arcanaNumber: displayedChart.nodes.B.value,
        subtitle: undefined,
        essence: firstSentence(bArcana.essence),
        backSummary: bArcana.upright,
        backPractice: bArcana.weeklyMicroPractice,
        backPrompt: bArcana.reflectionPrompt,
      };
    }
    if (activeZone === 'purposes') {
      const pArcana = getArcana(displayedChart.nodes.personalPurpose.value);
      return {
        nodeId: 'personalPurpose' as NodeId,
        arcanaNumber: displayedChart.nodes.personalPurpose.value,
        subtitle: `${pArcana.title} — Purpose`,
        essence: firstSentence(pArcana.purposeTheme),
        backSummary: pArcana.purposeTheme,
        backPractice: pArcana.firstAction,
        backPrompt: pArcana.reflectionPrompt,
      };
    }
    if (compatUnion) {
      return {
        nodeId: 'E' as NodeId,
        arcanaNumber: displayedChart.nodes.E.value,
        subtitle: compatUnion.unionTitle,
        essence: firstSentence(compatUnion.whyYouMet),
        backSummary: compatUnion.whyYouMet,
        backPractice: compatUnion.tenMinuteRitual,
        backPrompt: compatUnion.reflectionQuestion,
      };
    }
    return {
      nodeId: 'E' as NodeId,
      arcanaNumber: displayedChart.nodes.E.value,
      subtitle: undefined,
      essence: firstSentence(coreEntry.essence),
      backSummary: coreEntry.essence,
      backPractice: coreEntry.weeklyMicroPractice,
      backPrompt: coreEntry.reflectionPrompt,
    };
  }, [activeZone, displayedChart, karmicEntry, bridgeNote, compatUnion, coreEntry]);

  // Act II — 3-Card Fanned Spread Data
  const spreadData = useMemo(() => {
    if (activeSpread === 'talents') {
      const [b, b1, b2] = displayedChart.talents;
      const aB = getArcana(b);
      const aB1 = getArcana(b1);
      const aB2 = getArcana(b2);
      return {
        heading: 'Your Talents Triad',
        numbers: `${b} – ${b1} – ${b2}`,
        prose: `Three upper-axis strengths tracing ${aB.keyword.toLowerCase()} through ${aB1.keyword.toLowerCase()} into ${aB2.keyword.toLowerCase()}. Flip any card to read its grounded daily craft.`,
        inspectNodeId: 'B' as NodeId,
        zone: 'talents' as OrreryZone,
        cards: [
          {
            nodeId: 'B' as NodeId,
            arcana: b,
            subtitle: aB.title,
            backSummary: aB.upright,
            backPractice: aB.weeklyMicroPractice,
            backPrompt: aB.reflectionPrompt,
          },
          {
            nodeId: 'B1' as NodeId,
            arcana: b1,
            subtitle: aB1.title,
            backSummary: aB1.essence,
            backPractice: aB1.weeklyMicroPractice,
            backPrompt: aB1.reflectionPrompt,
          },
          {
            nodeId: 'B2' as NodeId,
            arcana: b2,
            subtitle: aB2.title,
            backSummary: aB2.purposeTheme,
            backPractice: aB2.weeklyMicroPractice,
            backPrompt: aB2.reflectionPrompt,
          },
        ],
      };
    }
    if (activeSpread === 'bridge') {
      const l = displayedChart.nodes.L.value;
      const m = displayedChart.nodes.M.value;
      const k = displayedChart.nodes.K.value;
      const aL = getArcana(l);
      const aM = getArcana(m);
      const aK = getArcana(k);
      return {
        heading: 'Love & Money Bridge',
        numbers: `${l} – ${m} – ${k}`,
        prose: `${bridgeNote.tensionNote} Flip the hinge card to inspect how ${aM.title} translates reciprocity into steady livelihood.`,
        inspectNodeId: 'M' as NodeId,
        zone: 'love_money' as OrreryZone,
        cards: [
          {
            nodeId: 'L' as NodeId,
            arcana: l,
            subtitle: aL.title,
            backSummary: aL.partnerNeeds,
            backPractice: aL.weeklyMicroPractice,
            backPrompt: aL.reflectionPrompt,
          },
          {
            nodeId: 'M' as NodeId,
            arcana: m,
            subtitle: aM.title,
            backSummary: bridgeNote.integrationCue,
            backPractice: aM.weeklyMicroPractice,
            backPrompt: aM.reflectionPrompt,
          },
          {
            nodeId: 'K' as NodeId,
            arcana: k,
            subtitle: aK.title,
            backSummary: aK.moneyUnlocker,
            backPractice: aK.weeklyMicroPractice,
            backPrompt: aK.reflectionPrompt,
          },
        ],
      };
    }
    const { inner, middle, outer } = displayedChart.karmicTail;
    const aInner = getArcana(inner);
    const aMiddle = getArcana(middle);
    const aOuter = getArcana(outer);
    return {
      heading: 'Your Karmic Tail Triad',
      numbers: `${inner} – ${middle} – ${outer}`,
      prose: `${karmicEntry.title}: ${karmicEntry.corePattern}`,
      inspectNodeId: 'D1' as NodeId,
      zone: 'karmic' as OrreryZone,
      cards: [
        {
          nodeId: 'D2' as NodeId,
          arcana: inner,
          subtitle: aInner.title,
          backSummary: aInner.shadowSabotage,
          backPractice: aInner.weeklyMicroPractice,
          backPrompt: aInner.reflectionPrompt,
        },
        {
          nodeId: 'D1' as NodeId,
          arcana: middle,
          subtitle: aMiddle.title,
          backSummary: karmicEntry.growthInvitation,
          backPractice: karmicEntry.weeklyStep,
          backPrompt: karmicEntry.reflectionQuestion,
        },
        {
          nodeId: 'D' as NodeId,
          arcana: outer,
          subtitle: aOuter.title,
          backSummary: karmicEntry.relationalEcho,
          backPractice: aOuter.weeklyMicroPractice,
          backPrompt: aOuter.reflectionPrompt,
        },
      ],
    };
  }, [activeSpread, displayedChart, karmicEntry, bridgeNote]);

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

  const synastryFocusCopy = useMemo(() => {
    if (pairLens === 'A') {
      const arc = getArcana(fusionData.partnerA.nodes.E.value);
      return {
        heading: `${fusionData.labelA} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.partnerNeeds),
        cue: arc.weeklyMicroPractice,
        accent: '#E58558',
      };
    }
    if (pairLens === 'B') {
      const arc = getArcana(fusionData.partnerB.nodes.E.value);
      return {
        heading: `${fusionData.labelB} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.partnerNeeds),
        cue: arc.weeklyMicroPractice,
        accent: '#6AC2A8',
      };
    }
    const union = COMPATIBILITY_DATA[fusionData.compat.nodes.E.value];
    const arc = getArcana(fusionData.compat.nodes.E.value);
    return {
      heading: `Shared Union ${arc.roman} — ${union.unionTitle}`,
      summary: firstSentence(union.whyYouMet),
      cue: union.conflictRepairScript,
      accent: '#F2D9A2',
    };
  }, [pairLens, fusionData]);

  const isAwaitingUnseal = Boolean(activeInvite && !compatChartFromInvite);
  const demo = !activeInvite && mode === 'pair' && pairPlateTab === 'pair' && activePresetId === 'pair'
    ? COMPATIBILITY_DATA[displayedChart.nodes.E.value] : null;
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

  return (
    <div className="ap-v3-world">
      {(billing.returning || billing.phase === 'failed' || isPersonalUnlocked ||
        ['unknown','refunded','expired'].includes(billing.receiptStatus ?? '')) && (
        <aside className="ap-paid-access no-print" role="status">
          {billing.returning ? 'Waiting for payment confirmation. Please keep this tab open and avoid paying again.'
            : billing.phase === 'failed' ? 'Could not refresh purchase access. Check again before paying.'
            : billing.receiptStatus === 'unknown' ? 'Use the original browser or send your receipt to hello@arcanapair.com.'
            : isPersonalUnlocked ? 'Your edition is available in this browser.' : 'This order is no longer active.'}
          {isPersonalUnlocked && <button type="button" className="ap-btn ap-btn-brass ap-btn-sm" onClick={revealReport}>Open my report</button>}
          {(billing.returning || billing.phase === 'failed') && <>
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
          <strong>ArcanaPair / {compatUnion ? 'Compatibility' : 'Destiny Matrix'} / Rule v1.1</strong>
          {!readingReady ? <p>Complete the dates in the calculator before printing.</p> : (
            <>
              {/* A chart without a name can have its ISO birth date as its label. */}
              <h2>{compatUnion ? 'Our shared reading' : 'My reading'}</h2>
              {includesExample && <p>Includes example data</p>}
              <p>Center {coreEntry.roman} — {coreEntry.title} / Karmic Tail {displayedChart.karmicTail.key}</p>
              <h3>{compatUnion ? compatUnion.unionTitle : personalDossier.maskVsCore.headline}</h3>
              <p>{compatUnion ? compatUnion.gift : personalDossier.maskVsCore.body}</p>
              <h3>For this week</h3>
              <p>{compatUnion ? compatUnion.tenMinuteRitual : personalDossier.weeklyMicroPractice}</p>
              <blockquote>{compatUnion ? compatUnion.conflictRepairScript : personalDossier.maskVsCore.prompt}</blockquote>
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
          <CelestialCanvas pulseNonce={pulseNonce} />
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
            onCast={() => {
              // A valid date already recalculates live; Cast only reveals that result.
              if (!pendingCalculation.current && (!parsedA.valid || (mode === 'pair' && !parsedB.valid))) {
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
        <div className="ap-hero-placard">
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
                        : 'Destiny Matrix Chart Calculator'}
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
          aria-label={demo ? 'Fictional couple compatibility matrix and reading' : 'Live matrix'}>
          <div className="ap-hero-orrery-col">
            <div className="ap-orrery-frame">
              <OrreryAstrolabe
                chart={displayedChart}
                selectedNodeId={selectedNodeId}
                activeZone={activeZone}
                variant={orreryVariant}
                revealKey={revealKey}
                pairUnsealBurst={pairUnsealBurst}
                onSelectNode={(nodeId) => onInspectNode(displayedChart, nodeId)}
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
            ) : demo ? (
              <div className="ap-demo-reading">
                <div className="ap-demo-reading-head">
                  <WaxSealSvg size={48} variant="crimson" monogram={coreEntry.roman} />
                  <div className="ap-demo-reading-title">
                    <div className="ap-demo-badge-row">
                      <span className="ap-demo-specimen-tag">Fictional specimen</span>
                      <span className="ap-demo-center-chip tabular">
                        Center {coreEntry.roman} — {coreEntry.title}
                      </span>
                    </div>
                    <h2>{demo.unionTitle}</h2>
                    <span className="ap-demo-pair-names">{SAMPLE_PAIR.label}</span>
                  </div>
                </div>

                <div className="ap-demo-ledger">
                  <div className="ap-demo-ledger-row">
                    <span className="ap-demo-row-label">Shared center {coreEntry.roman}</span>
                    <p>{demo.gift}</p>
                  </div>
                  <div className="ap-demo-ledger-row is-friction">
                    <span className="ap-demo-row-label">Where they clash</span>
                    <p>{demo.friction}</p>
                  </div>
                </div>

                <blockquote className="ap-demo-cue">
                  <span className="ap-demo-cue-label">Table question</span>
                  <p>{demo.communicationCue}</p>
                </blockquote>

                <div className="ap-demo-actions">
                  <button
                    type="button"
                    className="ap-hairline-link"
                    onClick={() =>
                      document.getElementById('act-fusion')?.scrollIntoView({ block: 'start' })
                    }
                  >
                    Explore their pair reading <ArrowUpRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="ap-demo-math-btn"
                    onClick={() => onInspectNode(displayedChart, 'E')}
                  >
                    Inspect Center {coreEntry.roman} math
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="ap-hero-card-halo">
                  <ArcanaFoilCard
                    arcanaNumber={heroCardSpec.arcanaNumber}
                    finish="obsidian-gold"
                    size="hero"
                    initialTiltDeg={4}
                    subtitle={heroCardSpec.subtitle}
                    backSummary={heroCardSpec.backSummary}
                    backPractice={heroCardSpec.backPractice}
                    backPrompt={heroCardSpec.backPrompt}
                    onInspectMath={() => onInspectNode(displayedChart, heroCardSpec.nodeId)}
                  />
                </div>

                <p className="ap-hero-essence">{heroCardSpec.essence}</p>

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
                    onClick={() => onInspectNode(displayedChart, heroCardSpec.nodeId)}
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
          <div className="ap-mirror-callout">
            <div className="ap-mirror-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <span className="ap-act-eyebrow" style={{ marginBottom: 0 }}>
                  Live cross-synthesis — Outer Mask A ({getArcana(displayedChart.nodes.A.value).roman}) vs. Private Center E ({coreEntry.roman})
                </span>
                <h2 id="mirror-insight-heading" style={{ fontSize: 'clamp(1.55rem, 2.4vw, 2.1rem)', color: 'var(--ivory)' }}>
                  Why Others Misread You: {personalDossier.maskVsCore.headline}
                </h2>
                <p style={{ fontSize: '0.96rem', color: 'var(--ivory-muted)', lineHeight: 1.66 }}>
                  {personalDossier.maskVsCore.body}
                </p>
                <p style={{ fontSize: '0.88rem', fontStyle: 'italic', color: 'var(--gold-bright)' }}>
                  Mirror question: {personalDossier.maskVsCore.prompt}
                </p>
                {!printingReport && <div><PrintButton disabled={!readingReady} /></div>}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {personalDossier.repeatingArcana.length > 0 && (
                  <div className="ap-v3-inlay">
                    <strong style={{ fontSize: '0.82rem', color: 'var(--gold-bright)', display: 'block', marginBottom: '0.45rem' }}>
                      Repeating Arcana Signatures Detected
                    </strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {personalDossier.repeatingArcana.slice(0, 4).map((rep) => {
                        const arc = getArcana(rep.arcana);
                        return (
                          <button
                            key={rep.arcana}
                            type="button"
                            className={rep.tier === 'dominant-signature' ? 'ap-repeat-pill is-dominant' : 'ap-repeat-pill'}
                            onClick={() => onNavigate(`/arcana/${rep.arcana}`)}
                          >
                            <span className="tabular">{arc.roman} {arc.title}</span>
                            <strong className="tabular">{rep.count}x</strong>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="ap-v3-inlay is-emerald">
                  <strong style={{ fontSize: '0.82rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Sparkles size={13} strokeWidth={1.8} />
                    Try This in the Next 7 Days
                  </strong>
                  <p style={{ fontSize: '0.89rem', color: 'var(--ivory)', marginTop: '0.26rem', lineHeight: 1.56 }}>
                    {personalDossier.weeklyMicroPractice}
                  </p>
                </div>
              </div>
            </div>
          </div>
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
          <div className="ap-spread-grid">
            <div className="ap-spread-editorial">
              <div>
                <span className="ap-act-eyebrow">Your collectible Arcana spread</span>
                <h2 id="spread-act-heading" className="ap-spread-title">
                  {spreadData.heading}
                  <span className="ap-spread-numbers">— {spreadData.numbers}</span>
                </h2>
              </div>

              <div className="ap-spread-tabs no-print" role="tablist" aria-label="Select Arcana spread triad">
                {(
                  [
                    { id: 'karmic', label: 'Karmic Tail' },
                    { id: 'talents', label: 'Talents Triad' },
                    { id: 'bridge', label: 'Love & Money Bridge' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSpread === tab.id}
                    className={activeSpread === tab.id ? 'ap-spread-tab is-active' : 'ap-spread-tab'}
                    onClick={() => {
                      playSwitchDetent();
                      setActiveSpread(tab.id);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <p className="ap-spread-prose">{spreadData.prose}</p>

              <div
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem 1.35rem', alignItems: 'center' }}
                className="no-print"
              >
                <button
                  type="button"
                  className="ap-hairline-link"
                  onClick={() => onInspectNode(displayedChart, spreadData.inspectNodeId)}
                >
                  Inspect arithmetic proof
                  <ArrowUpRight size={15} strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  className="ap-hairline-link"
                  style={{ color: 'var(--ivory-muted)', borderBottomColor: 'rgba(217, 179, 114, 0.3)' }}
                  onClick={() => onNavigate('/karmic-tail')}
                >
                  Browse all 26 Karmic Tails
                </button>

                <button
                  type="button"
                  className="ap-hairline-link"
                  onClick={() => {
                    playSwitchDetent();
                    setVaultOpen(true);
                  }}
                >
                  <Grid2x2 size={14} strokeWidth={1.7} />
                  Open 22 Arcana Vault
                </button>
              </div>
            </div>

            <LazyActBoundary minHeight={360} label="Arranging 3-card collectible spread...">
              <div
                className={spreadInView ? 'ap-fanned-trio is-in-view' : 'ap-fanned-trio'}
                aria-label="Interactive three-card gold-foil spread"
              >
                <div className="ap-fan-slot is-left">
                  <ArcanaFoilCard
                    arcanaNumber={spreadData.cards[0].arcana}
                    finish="copper-espresso"
                    size="spread"
                    initialTiltDeg={-7}
                    subtitle={spreadData.cards[0].subtitle}
                    backSummary={spreadData.cards[0].backSummary}
                    backPractice={spreadData.cards[0].backPractice}
                    backPrompt={spreadData.cards[0].backPrompt}
                    onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[0].nodeId)}
                  />
                </div>

                <div className="ap-fan-slot is-center">
                  <ArcanaFoilCard
                    arcanaNumber={spreadData.cards[1].arcana}
                    finish="ivory-gold"
                    size="spread"
                    initialTiltDeg={0}
                    subtitle={spreadData.cards[1].subtitle}
                    backSummary={spreadData.cards[1].backSummary}
                    backPractice={spreadData.cards[1].backPractice}
                    backPrompt={spreadData.cards[1].backPrompt}
                    onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[1].nodeId)}
                  />
                </div>

                <div className="ap-fan-slot is-right">
                  <ArcanaFoilCard
                    arcanaNumber={spreadData.cards[2].arcana}
                    finish="emerald-gold"
                    size="spread"
                    initialTiltDeg={7}
                    subtitle={spreadData.cards[2].subtitle}
                    backSummary={spreadData.cards[2].backSummary}
                    backPractice={spreadData.cards[2].backPractice}
                    backPrompt={spreadData.cards[2].backPrompt}
                    onInspectMath={() => onInspectNode(displayedChart, spreadData.cards[2].nodeId)}
                  />
                </div>
              </div>
            </LazyActBoundary>
          </div>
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

          <LazyActBoundary minHeight={480} label="Loading Harmonic Pair Fusion & Conversation Deck...">
            <div className={fusionInView ? 'ap-fusion-grid is-in-view' : 'ap-fusion-grid'}>
              <div className="ap-fusion-viz-slot">
                <HarmonicFusionViz
                  partnerAChart={fusionData.partnerA}
                  partnerBChart={fusionData.partnerB}
                  compatChart={fusionData.compat}
                  activeLens={pairLens}
                  onSelectPartner={(lens) => {
                    playSwitchDetent();
                    setPairLens(lens);
                  }}
                  onInspectCenter={() => onInspectNode(fusionData.compat, 'E')}
                />
              </div>

              <div className="ap-fusion-deck-slot">
                <CoupleConversationDeck
                  compatChart={fusionData.compat}
                  partnerAChart={fusionData.partnerA}
                  partnerBChart={fusionData.partnerB}
                  partnerALabel={fusionData.labelA}
                  partnerBLabel={fusionData.labelB}
                  onOpenInvite={() => onOpenInvite(soloChartA)}
                />
              </div>
            </div>
          </LazyActBoundary>

          <div className="ap-synastry-lens-card" aria-live="polite">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.26rem', maxWidth: '64ch' }}>
              <strong
                className="font-display"
                style={{ fontSize: '1.26rem', color: synastryFocusCopy.accent, fontWeight: 500 }}
              >
                {synastryFocusCopy.heading}
              </strong>
              <p style={{ fontSize: '0.92rem', color: 'var(--ivory)' }}>{synastryFocusCopy.summary}</p>
              <p style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)', fontStyle: 'italic' }}>
                {synastryFocusCopy.cue}
              </p>
            </div>

            <div className="ap-synastry-lens-pills no-print" role="tablist" aria-label="Synastry lens perspective">
              {(
                [
                  { id: 'A', label: fusionData.labelA.split(' ')[0] || 'Partner A' },
                  { id: 'shared', label: 'Shared Union' },
                  { id: 'B', label: fusionData.labelB.split(' ')[0] || 'Partner B' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={pairLens === opt.id}
                  className={pairLens === opt.id ? 'ap-pair-lens-btn is-active' : 'ap-pair-lens-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setPairLens(opt.id);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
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
          </aside>
          <div style={{ marginTop: '2.2rem' }}>
            {sampleNotice}
            <EmailSummaryCard
              mode={displayedChart.kind === 'compatibility' ? 'pair' : 'solo'}
              coreArcana={displayedChart.nodes.E.value}
              coreRoman={coreEntry.roman}
              coreTitle={coreEntry.title}
              karmicTailKey={displayedChart.karmicTail.key}
              karmicTailTitle={
                describeKarmicTail(
                  displayedChart.karmicTail.inner,
                  displayedChart.karmicTail.middle,
                  displayedChart.karmicTail.outer,
                ).title
              }
              sharedCenter={
                displayedChart.kind === 'compatibility' ? displayedChart.nodes.E.value : undefined
              }
              sharedUnionTitle={
                displayedChart.kind === 'compatibility'
                  ? COMPATIBILITY_DATA[displayedChart.nodes.E.value].unionTitle
                  : undefined
              }
              talentsTriad={[
                displayedChart.nodes.B.value,
                displayedChart.nodes.B1.value,
                displayedChart.nodes.B2.value,
              ]}
              moneyLoveBridge={[
                displayedChart.nodes.L.value,
                displayedChart.nodes.M.value,
                displayedChart.nodes.K.value,
              ]}
              forecastYear={selectedForecastYear}
              personalYearArcana={personalYear.personalYearArcana}
              summaryNote={firstSentence(personalDossier.maskVsCore.headline)}
            />
          </div>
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
