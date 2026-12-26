import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
  ShieldCheck,
  Sparkles,
  Stamp,
} from 'lucide-react';
import type { CheckoutSku, InvitePayload, MatrixChart, NodeId } from '../types/matrix';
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
import { HarmonicFusionViz } from '../components/HarmonicFusionViz';
import { ArcanaFoilCard } from '../components/ArcanaFoilCard';
import { CoupleConversationDeck } from '../components/CoupleConversationDeck';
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

/**
 * Synthesizes a display MatrixChart for Partner A from an invite's 4 derived vertices
 * (without ever needing Partner A's hidden birth date) for HarmonicFusionViz.
 */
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
  const [activeCycleIdx, setActiveCycleIdx] = useState(2);
  const [openChakraIdx, setOpenChakraIdx] = useState<number | null>(4);
  const [showUnlockedReport, setShowUnlockedReport] = useState(true);
  const [revealKey, setRevealKey] = useState(0);
  const [pulseNonce, setPulseNonce] = useState(0);
  const [isBreakingSeal, setIsBreakingSeal] = useState(false);
  const [pairUnsealBurst, setPairUnsealBurst] = useState(false);

  const prevChartSigRef = useRef<string | null>(null);
  const breakTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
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

  // Sample editorial pair for Act III preview when user is in Solo mode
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

  const handleZoneChange = (nextZone: OrreryZone) => {
    setActiveZone(nextZone);
    setPulseNonce((n) => n + 1);
    if (nextZone === 'karmic') setActiveSpread('karmic');
    if (nextZone === 'talents') setActiveSpread('talents');
    if (nextZone === 'love_money') setActiveSpread('bridge');
  };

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

  // Derive Hero Right Card focus from displayedChart + activeZone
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
    // Default ('all' or 'core')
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
            eyebrow: 'Outer Gift',
            subtitle: aB.title,
            backSummary: aB.upright,
            backPractice: aB.firstAction,
            backPrompt: aB.reflectionPrompt,
          },
          {
            nodeId: 'B1' as NodeId,
            arcana: b1,
            eyebrow: 'Practiced Voice',
            subtitle: aB1.title,
            backSummary: aB1.essence,
            backPractice: aB1.firstAction,
            backPrompt: aB1.reflectionPrompt,
          },
          {
            nodeId: 'B2' as NodeId,
            arcana: b2,
            eyebrow: 'Inner Compass',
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
            eyebrow: 'Partnership Entry',
            subtitle: aL.title,
            backSummary: aL.loveTheme,
            backPractice: aL.firstAction,
            backPrompt: aL.reflectionPrompt,
          },
          {
            nodeId: 'M' as NodeId,
            arcana: m,
            eyebrow: 'Central Hinge',
            subtitle: aM.title,
            backSummary: bridgeNote.integrationCue,
            backPractice: aM.firstAction,
            backPrompt: aM.reflectionPrompt,
          },
          {
            nodeId: 'K' as NodeId,
            arcana: k,
            eyebrow: 'Resource Flow',
            subtitle: aK.title,
            backSummary: aK.moneyTheme,
            backPractice: aK.firstAction,
            backPrompt: aK.reflectionPrompt,
          },
        ],
      };
    }
    // Default: Karmic Tail Triad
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
          eyebrow: 'Inner Shadow',
          subtitle: aInner.title,
          backSummary: aInner.shadow,
          backPractice: aInner.firstAction,
          backPrompt: aInner.reflectionPrompt,
        },
        {
          nodeId: 'D1' as NodeId,
          arcana: middle,
          eyebrow: 'Equilibrium Hinge',
          subtitle: aMiddle.title,
          backSummary: karmicEntry.growthInvitation,
          backPractice: karmicEntry.firstPractice,
          backPrompt: karmicEntry.reflectionQuestion,
        },
        {
          nodeId: 'D' as NodeId,
          arcana: outer,
          eyebrow: 'Root Foundation',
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

  const activeCycle = displayedChart.ageCycles[activeCycleIdx] ?? displayedChart.ageCycles[0];
  const activeCycleArcana = getArcana(activeCycle.arcana);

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
      {/* ================================================================
          ACT I — FULL-BLEED CELESTIAL ORRERY HERO (100dvh)
          ================================================================ */}
      <section id="calculator-top" className="ap-hero-act">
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
            {activeInvite && !compatChartFromInvite ? (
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
                    <span className="ap-act-eyebrow" style={{ marginBottom: '0.2rem' }}>
                      Private Fragment Vault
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
                  <span>Click card to flip in 3D</span>
                </div>
              </>
            )}
          </div>
        </div>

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
          inviteLockedName={compatChartFromInvite ? activeInvite?.name ?? null : null}
          inviteDate={inviteDate}
          onInviteDateChange={setInviteDate}
          inviteError={parsedInviteB.valid ? null : parsedInviteB.error}
        />
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT II — YOUR COLLECTIBLE ARCANA SPREAD (3 Fanned Foil Cards)
          ================================================================ */}
      <section className="ap-act-section" aria-labelledby="spread-act-heading">
        <div className="ap-editorial-shell">
          <div className="ap-spread-grid">
            {/* Left Editorial Column */}
            <div className="ap-spread-editorial">
              <div>
                <span className="ap-act-eyebrow">Your Collectible Arcana Spread</span>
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

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.35rem', alignItems: 'center' }} className="no-print">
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
                  style={{ color: 'var(--ivory-muted)', borderBottomColor: 'rgba(217, 179, 114, 0.28)' }}
                  onClick={() => {
                    playSwitchDetent();
                    handleZoneChange(spreadData.zone);
                    document.getElementById('calculator-top')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Spotlight on Orrery
                </button>
              </div>
            </div>

            {/* Right 3-Card Fanned 3D Gold-Foil Showcase */}
            <div className="ap-fanned-trio" aria-label="Interactive three-card gold-foil spread">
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
      <section className="ap-act-section" aria-labelledby="fusion-act-heading">
        <div className="ap-editorial-shell">
          <div className="ap-fusion-header">
            <div>
              <span className="ap-act-eyebrow">
                {isLivePairFusion ? 'Live Pair Resonance' : 'Couples Compatibility Atelier'}
              </span>
              <h2 id="fusion-act-heading" style={{ color: 'var(--ivory)' }}>
                Harmonic Pair Fusion
              </h2>
              <p style={{ marginTop: '0.45rem', color: 'var(--ivory-muted)', maxWidth: '58ch', fontSize: '0.98rem' }}>
                {isLivePairFusion
                  ? `Showing merged Rule v1.0 orbits for ${fusionData.labelA} & ${fusionData.labelB}. Draw from your deterministic conversation deck or inspect the shared center proof.`
                  : `Previewing editorial specimen ${SAMPLE_PERSONAS.partnerA.name} & ${SAMPLE_PERSONAS.partnerB.name}. Switch to Pair mode or seal a private wax invitation to merge your own birth dates locally.`}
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

          <div className="ap-fusion-grid">
            <div className="ap-fusion-viz-slot">
              <HarmonicFusionViz
                partnerAChart={fusionData.partnerA}
                partnerBChart={fusionData.partnerB}
                compatChart={fusionData.compat}
                onInspectCenter={() => onInspectNode(fusionData.compat, 'E')}
              />
            </div>

            <div>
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
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT IV — 0–80 CELESTIAL HORIZON & 7 LUMINOUS REFLECTION CENTERS
          ================================================================ */}
      <section className="ap-act-section" aria-labelledby="horizon-act-heading">
        <div className="ap-editorial-shell">
          <div style={{ maxWidth: '64ch' }}>
            <span className="ap-act-eyebrow">Orbital Cycles &amp; Reflection Spine</span>
            <h2 id="horizon-act-heading" style={{ color: 'var(--ivory)' }}>
              Celestial Horizon (0–80 Years)
            </h2>
            <p style={{ marginTop: '0.5rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
              Each decade bridges two adjacent outer vertices of your octagram under Rule v1.0. Select any orbital node to read its symbolic reflection theme.
            </p>
          </div>

          {/* Glowing Gold 8-Decade Orbital Rail */}
          <div className="ap-orbital-track-wrap">
            <div className="ap-orbital-rail" role="tablist" aria-label="Age cycles from 0 to 80 years">
              {displayedChart.ageCycles.map((cycle, idx) => {
                const active = idx === activeCycleIdx;
                return (
                  <button
                    key={`${cycle.startAge}-${cycle.endAge}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={active ? 'ap-orbital-node-btn is-active' : 'ap-orbital-node-btn'}
                    onClick={() => {
                      playDialTick();
                      setActiveCycleIdx(idx);
                    }}
                  >
                    <span className="ap-orbital-medallion tabular">{cycle.arcana}</span>
                    <span className="ap-orbital-span tabular">
                      {cycle.startAge}–{cycle.endAge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Decade Obsidian-Gold Reading Vitrine */}
            <div className="ap-decade-vitrine" role="tabpanel">
              <div className="ap-drawer-sigil" style={{ width: 68, height: 68 }} aria-hidden="true">
                <ArcanaSigil number={activeCycle.arcana} size={42} tone="brass" decorative />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.5rem 1.2rem' }}>
                  <h3 style={{ fontSize: '1.55rem', color: 'var(--ivory)' }}>
                    Ages {activeCycle.startAge}–{activeCycle.endAge}: {activeCycleArcana.roman} — {activeCycleArcana.title}
                  </h3>
                  <span className="tabular font-lapidary" style={{ fontSize: '0.8rem', color: 'var(--gold-muted)' }}>
                    {activeCycle.fromNode} ({displayedChart.nodes[activeCycle.fromNode].value}) + {activeCycle.toNode} ({displayedChart.nodes[activeCycle.toNode].value}) → {activeCycle.arcana}
                  </span>
                </div>
                <p style={{ color: 'var(--ivory)', fontSize: '0.98rem' }}>{activeCycle.theme}</p>
                <p style={{ color: 'var(--ivory-muted)', fontSize: '0.92rem' }}>
                  {activeCycleArcana.upright}
                </p>
                <p style={{ color: 'var(--gold-bright)', fontSize: '0.89rem', fontStyle: 'italic' }}>
                  Grounded practice: {activeCycleArcana.firstAction}
                </p>
              </div>
            </div>
          </div>

          {/* 7 Symbolic Reflection Centers Meridian + Live Rule v1.0 Arithmetic Proof */}
          <div className="ap-meridian-grid">
            <div>
              <div style={{ marginBottom: '1.15rem' }}>
                <h3 style={{ fontSize: '1.58rem', color: 'var(--ivory)' }}>
                  Seven luminous reflection centers
                </h3>
                <p style={{ marginTop: '0.32rem', fontSize: '0.9rem', color: 'var(--ivory-muted)' }}>
                  Cultural symbolism for personal journaling only — never medical or physical claims.
                </p>
              </div>

              <div className="ap-meridian-spine">
                {displayedChart.chakras.map((row) => {
                  const open = openChakraIdx === row.index;
                  const synthArcana = getArcana(row.synthesisArcana);
                  return (
                    <div
                      key={row.index}
                      className={open ? 'ap-meridian-item is-open' : 'ap-meridian-item'}
                    >
                      <span className="ap-meridian-dot" aria-hidden="true" />
                      <button
                        type="button"
                        className="ap-meridian-trigger"
                        aria-expanded={open}
                        onClick={() => {
                          playSwitchDetent();
                          setOpenChakraIdx((prev) => (prev === row.index ? null : row.index));
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ color: 'var(--ivory)', fontSize: '0.98rem' }}>
                            {row.sanskrit}
                          </strong>
                          <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--ivory-subtle)' }}>
                            {row.reflectionArea}
                          </span>
                        </div>

                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                          <span className="tabular font-lapidary" style={{ fontSize: '0.92rem', color: 'var(--gold-bright)' }}>
                            {row.physicalArcana} / {row.emotionalArcana} → {row.synthesisArcana}
                          </span>
                          {open ? (
                            <ChevronUp size={16} color="#D9B372" />
                          ) : (
                            <ChevronDown size={16} color="#8F8779" />
                          )}
                        </div>
                      </button>

                      {open && (
                        <div className="ap-meridian-body">
                          <p style={{ paddingTop: '0.68rem', color: 'var(--ivory)' }}>{row.reflectionNote}</p>
                          <p style={{ fontSize: '0.86rem' }}>
                            Synthesis {synthArcana.roman} ({synthArcana.title}): {synthArcana.chakraCue}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Open Rule v1.0 Arithmetic Proof Ledger */}
            <aside className="ap-ledger-card" aria-label="Live Rule v1.0 derivation ledger">
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.35rem' }}>
                  Transparent Arithmetic
                </span>
                <h3 style={{ fontSize: '1.48rem', color: 'var(--ivory)' }}>
                  Every number traceable to the birth date
                </h3>
                <p style={{ marginTop: '0.35rem', fontSize: '0.88rem', color: 'var(--ivory-muted)' }}>
                  Click any vertex below to open its full step-by-step digit reduction trace.
                </p>
              </div>

              <div>
                {(['A', 'B', 'C', 'D', 'E'] as const).map((nid) => {
                  const node = displayedChart.nodes[nid];
                  return (
                    <button
                      key={nid}
                      type="button"
                      className="ap-ledger-row"
                      onClick={() => onInspectNode(displayedChart, nid)}
                    >
                      <span className="ap-ledger-code">{nid}</span>
                      <span style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--ivory)' }}>
                          {node.label}
                        </strong>
                        <span
                          className="tabular"
                          style={{
                            display: 'block',
                            fontSize: '0.79rem',
                            color: 'var(--ivory-subtle)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {node.formula}
                        </span>
                      </span>
                      <strong className="font-lapidary tabular" style={{ fontSize: '1.14rem', color: 'var(--gold-bright)' }}>
                        {node.value}
                      </strong>
                    </button>
                  );
                })}
              </div>

              <div style={{ paddingTop: '0.25rem' }}>
                <a
                  href="/methodology"
                  className="ap-hairline-link"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/methodology');
                  }}
                >
                  Read complete Rule v1.0 methodology
                  <ArrowUpRight size={15} strokeWidth={1.7} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <hr className="ap-horizon-rule" />

      {/* ================================================================
          ACT V — COLLECTOR PRINTED MONOGRAPH EDITIONS ($9.99 & $19.99)
          ================================================================ */}
      <section className="ap-act-section no-print" aria-labelledby="editions-act-heading">
        <div className="ap-editorial-shell">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem 2rem' }}>
            <div style={{ maxWidth: '62ch' }}>
              <span className="ap-act-eyebrow">Archival Monograph Vitrine</span>
              <h2 id="editions-act-heading" style={{ color: 'var(--ivory)' }}>
                Collector Printed Monograph Editions
              </h2>
              <p style={{ marginTop: '0.48rem', color: 'var(--ivory-muted)', fontSize: '0.98rem' }}>
                Every free Orrery calculation and 9:16 poster stays open. Upgrade only when you want the complete typeset A4 PDF monograph with full 31-node prose and open Rule v1.0 appendix.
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

          <div className="ap-editions-showcase">
            {/* 3D-Tilted Physical Book Cover Artifact */}
            <div className="ap-book-stage">
              <a
                href="/sample-report"
                className="ap-book-object"
                style={{ textDecoration: 'none' }}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/sample-report');
                }}
                aria-label="Inspect complete 8-page sample monograph"
              >
                <span className="ap-book-spine" aria-hidden="true" />
                <span
                  className="font-lapidary"
                  style={{ fontSize: '0.62rem', letterSpacing: '0.2em', color: 'var(--gold-muted)' }}
                >
                  ARCANAPAIR FOLIO
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.55rem' }}>
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: '50%',
                      border: '1px solid rgba(217, 179, 114, 0.55)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(6, 11, 10, 0.72)',
                    }}
                  >
                    <ArcanaSigil number={displayedChart.nodes.E.value} size={40} tone="brass" decorative />
                  </div>
                  <strong
                    className="font-display"
                    style={{ fontSize: '1.18rem', color: '#F5EAD5', lineHeight: 1.15 }}
                  >
                    Destiny Matrix Monograph
                  </strong>
                  <span style={{ fontSize: '0.72rem', color: 'var(--ivory-subtle)' }}>
                    8-Page A4 Specimen
                  </span>
                </div>

                <span
                  className="font-lapidary"
                  style={{ fontSize: '0.6rem', letterSpacing: '0.16em', color: 'var(--gold)' }}
                >
                  RULE V1.0 EDITION
                </span>
              </a>

              <span style={{ fontSize: '0.8rem', color: 'var(--ivory-subtle)', textAlign: 'center' }}>
                Typeset for print &amp; archival PDF
              </span>
            </div>

            {/* Personal Folio ($9.99) — Radiant Ivory & Gold Collector Slab */}
            <article className="ap-edition-slab ap-edition-ivory">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <div>
                    <span
                      className="font-lapidary"
                      style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--gold-deep)' }}
                    >
                      EDITION I
                    </span>
                    <h3 style={{ fontSize: '1.78rem', color: 'var(--etch-ink)', marginTop: '0.14rem' }}>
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

            {/* Couples Edition ($19.99) — Deep Obsidian & Crimson Wax Collector Slab */}
            <article className="ap-edition-slab ap-edition-obsidian">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <div>
                    <span
                      className="font-lapidary"
                      style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--gold)' }}
                    >
                      EDITION II
                    </span>
                    <h3 style={{ fontSize: '1.78rem', color: 'var(--ivory)', marginTop: '0.14rem' }}>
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
    </div>
  );
}
