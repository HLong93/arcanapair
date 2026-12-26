import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  Grid2x2,
  Lock,
  ShieldCheck,
  Sparkles,
  Stamp,
} from 'lucide-react';
import type {
  ArcanaNumber,
  CheckoutSku,
  InvitePayload,
  MatrixChart,
  NodeId,
} from '../types/matrix';
import {
  computeCompatibilityFromCharts,
  computeCompatibilityFromInvite,
  computeSoloMatrix,
  MAX_BIRTH_YEAR,
  MIN_BIRTH_YEAR,
  reduce22,
  validateBirthDate,
} from '../lib/matrix';
import type { ParseInviteResult } from '../lib/invite';
import { trackEvent } from '../lib/analytics';
import { isReportUnlocked, SKU_CATALOG } from '../lib/checkout';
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
import {
  HarmonicFusionViz,
  type HarmonicLens,
} from '../components/HarmonicFusionViz';
import { CelestialHorizonArc } from '../components/CelestialHorizonArc';
import { ReflectionMeridian } from '../components/ReflectionMeridian';
import { ArcanaFoilCard } from '../components/ArcanaFoilCard';
import { ArcanaVaultModal } from '../components/ArcanaVaultModal';
import { CoupleConversationDeck } from '../components/CoupleConversationDeck';
import { InteractiveBookPreview } from '../components/InteractiveBookPreview';
import {
  GuidedReadingTour,
  TOUR_STOP_IDS,
} from '../components/GuidedReadingTour';
import { ChapterRail } from '../components/ChapterRail';
import {
  CommandDock,
  MONTHS,
  type ArchivePreset,
  type DateFields,
} from '../components/CommandDock';
import { ArcanaSigil } from '../components/ArcanaSigils';
import { WaxSealSvg } from '../components/WaxSealSvg';
import { ReportView } from '../components/ReportView';
import type { AppRoute } from '../components/Header';
import type { PosterEdition } from '../lib/posterCanvas';

const DEFAULT_SOLO: DateFields = { name: '', day: '14', month: '7', year: '1988' };
const DEFAULT_PARTNER_B: DateFields = { name: 'Partner B', day: '22', month: '11', year: '1991' };
const CURRENT_REFERENCE_YEAR = 2026;

type SpreadKey = 'karmic' | 'talents' | 'bridge';

export interface HomePageProps {
  inviteState: ParseInviteResult;
  onDismissInvite: () => void;
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  selectedNodeId: NodeId | null;
  onOpenInvite: (chart: MatrixChart) => void;
  onOpenPoster: (chart: MatrixChart, edition?: PosterEdition) => void;
  onOpenCheckout: (sku: CheckoutSku, contextLabel: string) => void;
  onActiveChartChange?: (displayed: MatrixChart, soloA: MatrixChart, edition: PosterEdition) => void;
  unlockVersion: number;
  pairModeNonce?: number;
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

function clampInt(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function daysInMonth(year: number, month: number): number {
  const safeYear = Number.isInteger(year) && year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR ? year : 2000;
  const safeMonth = clampInt(Number.isInteger(month) ? month : 1, 1, 12);
  return new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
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
    'personalPurpose', 'socialPurpose', 'spiritualPurpose',
  ];
  for (const id of priority) {
    if (chart.nodes[id]?.value === arcanaNum) return id;
  }
  return 'E';
}

/**
 * Compact sculptural date input inside the Wax-Sealed Unseal Envelope (ZERO native <select>).
 */
function UnsealDateEntry({
  fields,
  onChange,
  error,
}: {
  fields: DateFields;
  onChange: (next: DateFields) => void;
  error?: string | null;
}) {
  const [monthOpen, setMonthOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!monthOpen) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMonthOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMonthOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [monthOpen]);

  const monthNum = clampInt(Number(fields.month) || 11, 1, 12);
  const currentMonth = MONTHS[monthNum - 1] ?? MONTHS[10];

  const handleSelectMonth = (num: number) => {
    const yearNum = Number(fields.year) || 1991;
    const maxDay = daysInMonth(yearNum, num);
    const curDay = Number(fields.day) || 1;
    playDialTick();
    onChange({
      ...fields,
      month: String(num),
      day: curDay > maxDay ? String(maxDay) : fields.day,
    });
    setMonthOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div className="ap-unseal-date-row">
        <input
          type="text"
          inputMode="numeric"
          maxLength={2}
          className="ap-dock-num-input is-day"
          aria-label="Your birth day"
          value={fields.day}
          onChange={(e) =>
            onChange({ ...fields, day: e.target.value.replace(/\D/g, '').slice(0, 2) })
          }
        />
        <span className="ap-dock-slash" aria-hidden="true">/</span>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="ap-dock-month-trigger"
            aria-haspopup="dialog"
            aria-expanded={monthOpen}
            aria-label={`Your birth month ${currentMonth.name}`}
            onClick={() => {
              playSwitchDetent();
              setMonthOpen((prev) => !prev);
            }}
          >
            {currentMonth.name}
          </button>
          {monthOpen && (
            <div className="ap-dock-popover" role="dialog" aria-label="Select your birth month">
              <div className="ap-month-grid">
                {MONTHS.map((m) => (
                  <button
                    key={m.num}
                    type="button"
                    className={m.num === monthNum ? 'ap-month-cell is-active' : 'ap-month-cell'}
                    onClick={() => handleSelectMonth(m.num)}
                  >
                    <span className="ap-month-cell-name">{m.short}</span>
                    <span className="ap-month-cell-roman">{m.roman}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <span className="ap-dock-slash" aria-hidden="true">/</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={4}
          className="ap-dock-num-input is-year"
          aria-label="Your birth year"
          value={fields.year}
          onChange={(e) =>
            onChange({ ...fields, year: e.target.value.replace(/\D/g, '').slice(0, 4) })
          }
        />
      </div>

      <input
        type="text"
        maxLength={36}
        className="ap-input"
        style={{ minHeight: '38px', fontSize: '0.88rem' }}
        aria-label="Your name or initials (optional)"
        placeholder="Your first name or initials (optional)"
        value={fields.name}
        onChange={(e) => onChange({ ...fields, name: e.target.value })}
      />

      {error && (
        <p role="alert" style={{ fontSize: '0.82rem', color: '#F6B092', textAlign: 'center' }}>
          {error}
        </p>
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
  onActiveChartChange,
  unlockVersion,
  pairModeNonce = 0,
}: HomePageProps) {
  const activeInvite: InvitePayload | null =
    inviteState.status === 'valid' ? inviteState.payload : null;

  const [mode, setMode] = useState<'solo' | 'pair'>('solo');
  const [dateA, setDateA] = useState<DateFields>(DEFAULT_SOLO);
  const [dateB, setDateB] = useState<DateFields>(DEFAULT_PARTNER_B);
  const [inviteDate, setInviteDate] = useState<DateFields>({
    name: '',
    day: '22',
    month: '11',
    year: '1991',
  });
  const [hasEditedA, setHasEditedA] = useState(false);
  const [activePresetId, setActivePresetId] = useState<ArchivePreset['id'] | null>(null);
  const [hasSubmittedInvite, setHasSubmittedInvite] = useState(false);
  const [pairPlateTab, setPairPlateTab] = useState<'pair' | 'A' | 'B'>('pair');
  const [activeZone, setActiveZone] = useState<OrreryZone>('all');
  const [orreryVariant, setOrreryVariant] = useState<OrreryVariant>('orrery');
  const [activeSpread, setActiveSpread] = useState<SpreadKey>('karmic');
  const [pairLens, setPairLens] = useState<HarmonicLens>('shared');
  const [activeCycleIdx, setActiveCycleIdx] = useState(3);
  const [selectedMeridianIdx, setSelectedMeridianIdx] = useState(3);
  const [showUnlockedReport, setShowUnlockedReport] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [tourStopIndex, setTourStopIndex] = useState(0);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [spreadInView, setSpreadInView] = useState(false);
  const [fusionInView, setFusionInView] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [pulseNonce, setPulseNonce] = useState(0);
  const [isBreakingSeal, setIsBreakingSeal] = useState(false);
  const [pairUnsealBurst, setPairUnsealBurst] = useState(false);

  const prevChartSigRef = useRef<string | null>(null);
  const breakTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const spreadSectionRef = useRef<HTMLElement | null>(null);
  const fusionSectionRef = useRef<HTMLElement | null>(null);
  const candleHaloRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  // Scroll-choreographed entrances for Act II (fan-open) and Act III (inward convergence)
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

  // Subtle GPU-composited Candlelight Cursor Halo (desktop pointer-fine only, zero React re-renders)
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
  }, []);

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
  const displayedChart: MatrixChart = useMemo(() => {
    if (compatChartFromInvite) return compatChartFromInvite;
    if (mode === 'pair' && activeCompatChart) {
      if (pairPlateTab === 'A') return soloChartA;
      if (pairPlateTab === 'B' && soloChartB) return soloChartB;
      return activeCompatChart;
    }
    return soloChartA;
  }, [compatChartFromInvite, mode, activeCompatChart, pairPlateTab, soloChartA, soloChartB]);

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

  // Compute current age deterministically against 2026 when viewing a solo chart
  const currentAge = useMemo(() => {
    if (displayedChart.kind !== 'solo') return null;
    const birthYear =
      mode === 'pair' && pairPlateTab === 'B' && parsedB.valid
        ? parsedB.year
        : parsedA.valid
          ? parsedA.year
          : 1988;
    const age = CURRENT_REFERENCE_YEAR - birthYear;
    return age >= 0 && age <= 80 ? age : null;
  }, [displayedChart.kind, mode, pairPlateTab, parsedA, parsedB]);

  // Sync default selected decade index to match currentAge when birth year changes
  useEffect(() => {
    if (currentAge === null) return;
    const bucket = clampInt(Math.floor(currentAge / 10), 0, 7);
    setActiveCycleIdx(bucket);
  }, [currentAge]);

  const isPersonalUnlocked = useMemo(
    () => isReportUnlocked('personal'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unlockVersion]
  );
  const isCouplesUnlocked = useMemo(
    () => isReportUnlocked('couples'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unlockVersion]
  );

  const handleDateAChange = (next: DateFields) => {
    setDateA(next);
    setHasEditedA(true);
    setActivePresetId(null);
    if (parseFields(next).valid) {
      trackEvent('chart_completed', { kind: 'solo' });
    }
  };

  const handleDateBChange = (next: DateFields) => {
    setDateB(next);
    setActivePresetId(null);
    if (parseFields(next).valid) {
      trackEvent('compat_completed', { source: 'manual_pair' });
    }
  };

  const handleZoneChange = useCallback((nextZone: OrreryZone) => {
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
    setActivePresetId(preset.id);
    setHasEditedA(true);
    setDateA(preset.dateA);
    setPulseNonce((n) => n + 1);
    if (preset.kind === 'pair' && preset.dateB) {
      setDateB(preset.dateB);
      setMode('pair');
      setPairPlateTab('pair');
      trackEvent('compat_completed', { source: 'preset_pair' });
    } else {
      setMode('solo');
      setPairPlateTab('pair');
      trackEvent('chart_completed', { kind: 'preset_solo' });
    }
  };

  const handleResetSolo = () => {
    playPlateReveal();
    setDateA(DEFAULT_SOLO);
    setDateB(DEFAULT_PARTNER_B);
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
    if (activeZone === 'karmic') {
      return {
        nodeId: 'D1' as NodeId,
        arcanaNumber: displayedChart.karmicTail.middle,
        subtitle: karmicEntry.title,
        essence: firstSentence(karmicEntry.corePattern),
        backSummary: karmicEntry.corePattern,
        backPractice: karmicEntry.firstPractice,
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
        backPractice: bArcana.firstAction,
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
        essence: firstSentence(compatUnion.gift),
        backSummary: compatUnion.gift,
        backPractice: compatUnion.communicationCue,
        backPrompt: compatUnion.reflectionQuestion,
      };
    }
    return {
      nodeId: 'E' as NodeId,
      arcanaNumber: displayedChart.nodes.E.value,
      subtitle: undefined,
      essence: firstSentence(coreEntry.essence),
      backSummary: coreEntry.essence,
      backPractice: coreEntry.firstAction,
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
            backPractice: aB.firstAction,
            backPrompt: aB.reflectionPrompt,
          },
          {
            nodeId: 'B1' as NodeId,
            arcana: b1,
            subtitle: aB1.title,
            backSummary: aB1.essence,
            backPractice: aB1.firstAction,
            backPrompt: aB1.reflectionPrompt,
          },
          {
            nodeId: 'B2' as NodeId,
            arcana: b2,
            subtitle: aB2.title,
            backSummary: aB2.purposeTheme,
            backPractice: aB2.firstAction,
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
            backSummary: aL.loveTheme,
            backPractice: aL.firstAction,
            backPrompt: aL.reflectionPrompt,
          },
          {
            nodeId: 'M' as NodeId,
            arcana: m,
            subtitle: aM.title,
            backSummary: bridgeNote.integrationCue,
            backPractice: aM.firstAction,
            backPrompt: aM.reflectionPrompt,
          },
          {
            nodeId: 'K' as NodeId,
            arcana: k,
            subtitle: aK.title,
            backSummary: aK.moneyTheme,
            backPractice: aK.firstAction,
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
          backSummary: aInner.shadow,
          backPractice: aInner.firstAction,
          backPrompt: aInner.reflectionPrompt,
        },
        {
          nodeId: 'D1' as NodeId,
          arcana: middle,
          subtitle: aMiddle.title,
          backSummary: karmicEntry.growthInvitation,
          backPractice: karmicEntry.firstPractice,
          backPrompt: karmicEntry.reflectionQuestion,
        },
        {
          nodeId: 'D' as NodeId,
          arcana: outer,
          subtitle: aOuter.title,
          backSummary: karmicEntry.relationalEcho,
          backPractice: aOuter.firstAction,
          backPrompt: aOuter.reflectionPrompt,
        },
      ],
    };
  }, [activeSpread, displayedChart, karmicEntry, bridgeNote]);

  // Act III — Active Pair Fusion Charts (live pair/invite or Claire & Julian showcase)
  const isLivePairFusion = Boolean(compatChartFromInvite || (mode === 'pair' && compatChartManual && soloChartB));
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
    return {
      partnerA: sampleFusion.a,
      partnerB: sampleFusion.b,
      compat: sampleFusion.compat,
      labelA: SAMPLE_PERSONAS.partnerA.name,
      labelB: SAMPLE_PERSONAS.partnerB.name,
    };
  }, [compatChartFromInvite, activeInvite, inviteSelfChart, mode, compatChartManual, soloChartA, soloChartB, sampleFusion]);

  const synastryFocusCopy = useMemo(() => {
    if (pairLens === 'A') {
      const arc = getArcana(fusionData.partnerA.nodes.E.value);
      return {
        heading: `${fusionData.labelA} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.loveTheme),
        cue: arc.firstAction,
        accent: '#E58558',
      };
    }
    if (pairLens === 'B') {
      const arc = getArcana(fusionData.partnerB.nodes.E.value);
      return {
        heading: `${fusionData.labelB} — Core ${arc.roman} (${arc.title})`,
        summary: firstSentence(arc.loveTheme),
        cue: arc.firstAction,
        accent: '#6AC2A8',
      };
    }
    const union = COMPATIBILITY_DATA[fusionData.compat.nodes.E.value];
    const arc = getArcana(fusionData.compat.nodes.E.value);
    return {
      heading: `Shared Union ${arc.roman} — ${union.unionTitle}`,
      summary: firstSentence(union.gift),
      cue: union.communicationCue,
      accent: '#F2D9A2',
    };
  }, [pairLens, fusionData]);

  const isAwaitingUnseal = Boolean(activeInvite && !compatChartFromInvite);

  const heroSubtitleLine = isAwaitingUnseal
    ? 'Rule v1.0 — Awaiting Partner B'
    : compatChartFromInvite
      ? `Rule v1.0 Merged Pair — ${compatChartFromInvite.label}`
      : mode === 'pair' && activeCompatChart
        ? `Rule v1.0 Merged Pair — ${displayedChart.label}`
        : `Rule v1.0 — ${displayedChart.birthDateSummary ?? displayedChart.label}`;

  return (
    <div className="ap-v3-world">
      {/* Subtle GPU-composited Candlelight Cursor Halo */}
      <div ref={candleHaloRef} className="ap-candle-halo no-print" aria-hidden="true" />

      {/* Far-Right Desktop Chapter Meridian Rail (I - V) */}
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

        {/* Invite status error banner (expired / revoked / invalid) */}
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

        {/* Quiet Museum Placard H1 (Never crowds the colossal Orrery) */}
        <div className="ap-hero-placard">
          <h1 className="ap-hero-h1">
            {isAwaitingUnseal
              ? 'Sealed Partner Invitation'
              : compatChartFromInvite
                ? 'Your Shared Celestial Matrix'
                : mode === 'pair'
                  ? 'Couples Celestial Matrix'
                  : 'Your Celestial Matrix'}
          </h1>
          <span className="ap-hero-subcaption tabular">{heroSubtitleLine}</span>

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

        {/* Two-Artifact Open Celestial Stage */}
        <div className="ap-hero-stage">
          {/* Left-Center: Colossal Floating 3D-Lit Orrery Astrolabe */}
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

          {/* Right: Hovering 3D Gold-Foil Card OR Wax-Sealed Unseal Envelope Ceremony */}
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

                <UnsealDateEntry
                  fields={inviteDate}
                  onChange={setInviteDate}
                  error={parsedInviteB.valid ? null : parsedInviteB.error}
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
                    className={
                      activeZone === 'karmic'
                        ? 'ap-zone-pill is-karmic is-active'
                        : 'ap-zone-pill is-karmic'
                    }
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'karmic' ? 'all' : 'karmic');
                    }}
                  >
                    Karmic Tail {displayedChart.karmicTail.key}
                  </button>

                  <button
                    type="button"
                    className={
                      activeZone === 'love_money'
                        ? 'ap-zone-pill is-bridge is-active'
                        : 'ap-zone-pill is-bridge'
                    }
                    onClick={() => {
                      playSwitchDetent();
                      handleZoneChange(activeZone === 'love_money' ? 'all' : 'love_money');
                    }}
                  >
                    Love &amp; Money {displayedChart.nodes.L.value}-{displayedChart.nodes.M.value}-{displayedChart.nodes.K.value}
                  </button>

                  <button
                    type="button"
                    className={
                      activeZone === 'purposes'
                        ? 'ap-zone-pill is-active'
                        : 'ap-zone-pill'
                    }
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
                    Open 22 Arcana Vault
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* In-Flow Cinematic 5-Stop Guided Reading Tour Ribbon (directly above CommandDock, zero overlap) */}
        {tourActive && (
          <div className="ap-tour-stage-slot no-print">
            <GuidedReadingTour
              active={tourActive}
              stopIndex={tourStopIndex}
              chart={displayedChart}
              onChangeStop={handleChangeTourStop}
              onClose={handleCloseTour}
              onInspectNode={(nid) => onInspectNode(displayedChart, nid)}
            />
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
          onOpenPoster={() => onOpenPoster(displayedChart, defaultPosterEdition)}
          showReset={hasEditedA || mode === 'pair'}
          onReset={handleResetSolo}
          isDefaultPreview={!hasEditedA && mode === 'solo' && !activeInvite}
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
            {/* Left Editorial Column */}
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
                  onClick={() => {
                    playSwitchDetent();
                    handleZoneChange(spreadData.zone);
                    document.getElementById('calculator-top')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Spotlight on Orrery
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

            {/* Right 3-Card Fanned 3D Gold-Foil Showcase */}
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
          </div>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT III — HARMONIC PAIR FUSION & COUPLE CONVERSATION DECK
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
                  ? `Showing merged Rule v1.0 orbits for ${fusionData.labelA} & ${fusionData.labelB}. Select either ring or the shared center, or draw from your conversation deck.`
                  : `Previewing editorial specimen ${SAMPLE_PERSONAS.partnerA.name} & ${SAMPLE_PERSONAS.partnerB.name}. Click either ring to shift perspective, or load your own pair dates.`}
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
                className="ap-btn ap-btn-sm ap-btn-wax"
                onClick={() => onOpenInvite(soloChartA)}
              >
                <Stamp size={14} strokeWidth={1.7} />
                Seal private invitation
              </button>
            </div>
          </div>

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

          {/* Interactive Synastry Spotlight Strip synced with HarmonicFusionViz rings */}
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
                Practice cue: {synastryFocusCopy.cue}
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
          ACT IV — CURVED CELESTIAL HORIZON ARC & 7-CENTER MERIDIAN
          ================================================================ */}
      <section id="act-horizon" className="ap-act-section" aria-labelledby="horizon-act-heading">
        <div className="ap-editorial-shell">
          <div style={{ maxWidth: '64ch', marginBottom: '1.8rem' }}>
            <span className="ap-act-eyebrow">Orbital cycles &amp; reflection meridian</span>
            <h2 id="horizon-act-heading" style={{ color: 'var(--ivory)' }}>
              Celestial Horizon (0–80 Years)
            </h2>
            <p style={{ marginTop: '0.48rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
              Each decade bridges two adjacent outer vertices of your octagram under Rule v1.0. Sweep the curved astronomical horizon to read each season.
            </p>
          </div>

          <CelestialHorizonArc
            chart={displayedChart}
            selectedIndex={activeCycleIdx}
            onSelectIndex={(idx) => {
              playDialTick();
              setActiveCycleIdx(idx);
            }}
            currentAge={currentAge}
            onInspectVertex={(nid) => onInspectNode(displayedChart, nid)}
          />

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

          {/* Transparent 5-Vertex Rule v1.0 Proof Strip */}
          <aside className="ap-proof-strip" aria-label="Live Rule v1.0 derivation ledger">
            <div className="ap-proof-strip-head">
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.2rem' }}>
                  Transparent arithmetic
                </span>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--ivory)' }}>
                  Every number traceable to the birth date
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
                Read complete Rule v1.0 methodology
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
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT V — OPENABLE 3D HARDCOVER MONOGRAPH & COLLECTOR EDITIONS
          ================================================================ */}
      <section id="act-editions" className="ap-act-section no-print" aria-labelledby="editions-act-heading">
        <div className="ap-editorial-shell">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem 2rem' }}>
            <div style={{ maxWidth: '62ch' }}>
              <span className="ap-act-eyebrow">Archival monograph vitrine</span>
              <h2 id="editions-act-heading" style={{ color: 'var(--ivory)' }}>
                Collector Printed Monograph Editions
              </h2>
              <p style={{ marginTop: '0.48rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
                Every free Orrery calculation and 9:16 poster stays open. Click the cloth-bound specimen below to swing open your live 2-page monograph preview, or inspect the complete 8-page A4 sample.
              </p>
            </div>

            <a
              href="/sample-report"
              className="ap-hairline-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/sample-report');
              }}
            >
              Inspect complete 8-page sample monograph
              <ArrowUpRight size={15} strokeWidth={1.7} />
            </a>
          </div>

          {/* Spacious Pedestal for the Openable 3D Hardcover Monograph */}
          <div className="ap-book-vitrine-grid">
            <InteractiveBookPreview
              chart={displayedChart}
              onOpenSample={() => onNavigate('/sample-report')}
            />
          </div>

          {/* Balanced 2-Column Collector Edition Slabs */}
          <div className="ap-editions-pair-grid">
            {/* Personal Folio ($9.99) — Harmonized Aged Museum Cotton Parchment */}
            <article className="ap-edition-slab ap-edition-ivory">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <div>
                    <span
                      className="font-display"
                      style={{ fontStyle: 'italic', fontSize: '0.98rem', color: 'var(--gold-deep)' }}
                    >
                      Edition I — Solo Monograph
                    </span>
                    <h3 style={{ fontSize: '1.82rem', color: 'var(--etch-ink)', marginTop: '0.1rem' }}>
                      {SKU_CATALOG.personal.title}
                    </h3>
                  </div>
                  <div className="ap-sigil-cartouche" style={{ width: 52, height: 52 }} aria-hidden="true">
                    <ArcanaSigil number={coreEntry.number} size={32} tone="copper" decorative />
                  </div>
                </div>

                <div className="ap-edition-price-stack">
                  <strong className="ap-edition-price" style={{ color: 'var(--etch-ink)' }}>
                    {SKU_CATALOG.personal.formattedPrice}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--etch-muted)' }}>
                    {SKU_CATALOG.personal.billingNote}
                  </span>
                </div>

                <p style={{ fontSize: '0.92rem', color: 'var(--etch-muted)' }}>
                  {SKU_CATALOG.personal.summary}
                </p>

                <ul className="ap-edition-list" style={{ color: 'var(--etch-ink)' }}>
                  {SKU_CATALOG.personal.includes.map((line) => (
                    <li key={line}>
                      <Check size={16} strokeWidth={2} color="#204A3F" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="ap-btn ap-btn-ink"
                style={{ width: '100%' }}
                onClick={() => onOpenCheckout('personal', soloChartA.label)}
              >
                {isPersonalUnlocked ? 'View unlocked Personal Folio' : 'Unlock Personal Folio ($9.99)'}
              </button>
            </article>

            {/* Couples Edition ($19.99) — Deep Obsidian & Crimson Wax */}
            <article className="ap-edition-slab ap-edition-obsidian">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <div>
                    <span
                      className="font-display"
                      style={{ fontStyle: 'italic', fontSize: '0.98rem', color: 'var(--gold)' }}
                    >
                      Edition II — Combined Folio
                    </span>
                    <h3 style={{ fontSize: '1.82rem', color: 'var(--ivory)', marginTop: '0.1rem' }}>
                      {SKU_CATALOG.couples.title}
                    </h3>
                  </div>
                  <WaxSealSvg size={50} variant="crimson" monogram="II" />
                </div>

                <div className="ap-edition-price-stack">
                  <strong className="ap-edition-price" style={{ color: 'var(--gold-bright)' }}>
                    {SKU_CATALOG.couples.formattedPrice}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)' }}>
                    {SKU_CATALOG.couples.billingNote}
                  </span>
                </div>

                <p style={{ fontSize: '0.92rem', color: 'var(--ivory-muted)' }}>
                  {SKU_CATALOG.couples.summary}
                </p>

                <ul className="ap-edition-list" style={{ color: 'var(--ivory)' }}>
                  {SKU_CATALOG.couples.includes.map((line) => (
                    <li key={line}>
                      <Check size={16} strokeWidth={2} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="ap-btn ap-btn-wax"
                style={{ width: '100%' }}
                onClick={() =>
                  onOpenCheckout('couples', (activeCompatChart ?? fusionData.compat).label)
                }
              >
                {isCouplesUnlocked ? 'View unlocked Couples Edition' : 'Unlock Couples Edition ($19.99)'}
              </button>
            </article>
          </div>

          <div
            style={{
              marginTop: '1.85rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem 1.8rem',
              fontSize: '0.86rem',
              color: 'var(--ivory-muted)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} strokeWidth={1.8} color="#6AC2A8" />
              One-time purchase with a 7-day refund policy
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={15} strokeWidth={1.8} color="#D9B372" />
              100% browser-local calculation — zero birth date storage
            </span>
          </div>
        </div>
      </section>

      {/* ================================================================
          LOCALLY UNLOCKED ARCHIVAL MONOGRAPH VIEW (AFTER CHECKOUT UNLOCK)
          ================================================================ */}
      {(isPersonalUnlocked || isCouplesUnlocked) && (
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
                {isCouplesUnlocked ? 'Unlocked Couples Edition Monograph' : 'Unlocked Personal Folio Monograph'}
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
              <div className="ap-monograph-sheet">
                <ReportView
                  soloChartA={soloChartA}
                  soloChartB={isCouplesUnlocked ? soloChartB ?? fusionData.partnerB : null}
                  compatibilityChart={isCouplesUnlocked ? activeCompatChart ?? fusionData.compat : null}
                  editionLabel={
                    isCouplesUnlocked
                      ? 'Couples Edition monograph (unlocked locally)'
                      : 'Personal Folio monograph (unlocked locally)'
                  }
                  selectedNodeId={selectedNodeId}
                  onSelectNode={onInspectNode}
                  onOpenPoster={(c) => onOpenPoster(c, defaultPosterEdition)}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full 22-Arcana Collector Gallery Cabinet Modal */}
      <ArcanaVaultModal
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        chart={displayedChart}
        onInspectArcana={(num) => {
          setVaultOpen(false);
          onInspectNode(displayedChart, findChartNodeByArcana(displayedChart, num));
        }}
      />
    </div>
  );
}
