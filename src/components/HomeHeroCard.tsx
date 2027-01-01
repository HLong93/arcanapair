import { lazy, memo, Suspense, useEffect, useId, useMemo, useState } from 'react';
import type { ArcanaNumber, MatrixChart, NodeId } from '../types/matrix';
import type { OrreryZone } from './OrreryAstrolabe';
import { getArcanaMeta } from '../data/arcanaMeta';

const ArcanaFoilCard = lazy(() =>
  import('./ArcanaFoilCard').then((m) => ({ default: m.ArcanaFoilCard }))
);

interface RichHeroData {
  arcana: typeof import('../data/arcana');
  karmic: typeof import('../data/karmicTails');
  compat: typeof import('../data/compatibility');
}

let richDataPromise: Promise<RichHeroData> | null = null;
function loadRichHeroData(): Promise<RichHeroData> {
  if (!richDataPromise) {
    richDataPromise = Promise.all([
      import('../data/arcana'),
      import('../data/karmicTails'),
      import('../data/compatibility'),
    ]).then(([arcana, karmic, compat]) => ({ arcana, karmic, compat }));
  }
  return richDataPromise;
}

function firstSentence(prose: string): string {
  const match = prose.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : prose;
}

/**
 * Lightweight (< 1.5 KB) obsidian-gold engraved frontispiece matching ArcanaCardArt's exact
 * 260/360 aspect ratio and gilded frame so first paint has 0 CLS and 0 eager chunk-arcana-art load.
 */
function HeroCardFacade({
  roman,
  title,
  onPreload,
  onActivate,
}: {
  roman: string;
  title: string;
  onPreload: () => void;
  onActivate: () => void;
}) {
  const uid = useId().replace(/:/g, '');
  const banner = `${roman} — ${title.toUpperCase()}`;
  const fontSize = banner.length > 22 ? 8.1 : banner.length > 18 ? 9.1 : 10.2;

  return (
    <div className="ap-foil-wrap ap-hero-facade-wrap" data-size="hero">
      <div
        className="ap-hero-facade-scene"
        role="button"
        tabIndex={0}
        aria-label={`${roman} ${title} collectible card. Activate to flip for reading notes.`}
        onPointerEnter={onPreload}
        onFocus={onPreload}
        onClick={onActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onActivate();
          }
        }}
      >
        <svg
          viewBox="0 0 260 360"
          width="100%"
          height="100%"
          className="ap-hero-facade-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`ap-hf-bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#212320" />
              <stop offset="52%" stopColor="#161816" />
              <stop offset="100%" stopColor="#0E100F" />
            </linearGradient>
            <linearGradient id={`ap-hf-foil-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EAD19A" />
              <stop offset="48%" stopColor="#FBF0CB" />
              <stop offset="100%" stopColor="#B88F4C" />
            </linearGradient>
            <radialGradient id={`ap-hf-glow-${uid}`} cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#F3DC9F" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#F3DC9F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0.5" y="0.5" width="259" height="359" rx="12" fill={`url(#ap-hf-bg-${uid})`} stroke="rgba(229,198,136,0.36)" strokeWidth="1" />
          <rect x="14" y="14" width="232" height="332" rx="6" fill={`url(#ap-hf-glow-${uid})`} />
          <rect x="13" y="13" width="234" height="334" rx="5" fill="none" stroke={`url(#ap-hf-foil-${uid})`} strokeWidth="1.05" />
          <rect x="17.5" y="17.5" width="225" height="325" rx="3" fill="none" stroke={`url(#ap-hf-foil-${uid})`} strokeWidth="0.58" strokeOpacity="0.78" />
          <rect x="22" y="22" width="216" height="26" rx="2" fill="rgba(14,16,15,0.72)" stroke={`url(#ap-hf-foil-${uid})`} strokeWidth="0.9" />
          <text
            x="130"
            y="35.6"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#F3DFB0"
            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
            fontWeight="600"
            fontSize={fontSize}
            letterSpacing="1.35"
          >
            {banner}
          </text>
          <g fill="none" stroke={`url(#ap-hf-foil-${uid})`} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="130" cy="186" r="68" strokeWidth="0.7" opacity="0.58" />
            <circle cx="130" cy="186" r="52" strokeWidth="0.55" strokeDasharray="2 3.5" opacity="0.52" />
            <polygon points="130,118 198,186 130,254 62,186" strokeWidth="0.85" opacity="0.72" />
            <rect x="82" y="138" width="96" height="96" strokeWidth="0.75" opacity="0.52" />
            <path d="M130,154 L137,179 L162,186 L137,193 L130,218 L123,193 L98,186 L123,179 Z" strokeWidth="1.25" fill="#F2DDA8" fillOpacity="0.14" />
            <circle cx="130" cy="186" r="4.5" fill="#F2DDA8" />
            <circle cx="130" cy="322" r="13" strokeWidth="0.9" />
            <circle cx="130" cy="322" r="9.5" strokeWidth="0.5" opacity="0.7" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export interface HomeHeroCardProps {
  chart: MatrixChart;
  activeZone: OrreryZone;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
}

function HomeHeroCardImpl({ chart, activeZone, onInspectNode }: HomeHeroCardProps) {
  const [interactive, setInteractive] = useState(false);
  const [flipOnMount, setFlipOnMount] = useState(false);
  const [richData, setRichData] = useState<RichHeroData | null>(null);

  const needsRichData = activeZone !== 'all' || chart.kind === 'compatibility';
  const isCustomChart = chart.nodes.E.value !== 4 || chart.label !== 'Preview plate';

  useEffect(() => {
    if (!needsRichData || richData) return;
    let cancelled = false;
    void loadRichHeroData().then((loaded) => {
      if (!cancelled) setRichData(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [needsRichData, richData]);

  // Upgrade to the full interactive 3D foil card on zone focus, custom birth date,
  // pair mode, or direct hover/focus/tap — keeping initial `/` paint free of heavy art/data chunks.
  useEffect(() => {
    if (!interactive && (needsRichData || isCustomChart)) {
      setInteractive(true);
    }
  }, [interactive, needsRichData, isCustomChart]);

  const spec = useMemo(() => {
    const coreMeta = getArcanaMeta(chart.nodes.E.value);

    if (richData) {
      const { getArcana } = richData.arcana;
      const { describeKarmicTail } = richData.karmic;
      const { COMPATIBILITY_DATA, describeBalanceBridge } = richData.compat;

      if (activeZone === 'ancestral') {
        const sArc = getArcana(chart.nodes.S.value);
        return {
          nodeId: 'S' as NodeId,
          arcanaNumber: chart.nodes.S.value,
          roman: sArc.roman,
          title: sArc.title,
          subtitle: `${sArc.title} — Lineage S`,
          essence: firstSentence(sArc.essence),
          backSummary: chart.ancestralTriads.alternateAncestralNote.explanation,
          backPractice: sArc.weeklyMicroPractice,
          backPrompt: sArc.reflectionPrompt,
        };
      }
      if (activeZone === 'karmic') {
        const karmicEntry = describeKarmicTail(
          chart.karmicTail.inner,
          chart.karmicTail.middle,
          chart.karmicTail.outer
        );
        const midMeta = getArcanaMeta(chart.karmicTail.middle);
        return {
          nodeId: 'D1' as NodeId,
          arcanaNumber: chart.karmicTail.middle,
          roman: midMeta.roman,
          title: karmicEntry.title,
          subtitle: karmicEntry.title,
          essence: firstSentence(karmicEntry.corePattern),
          backSummary: karmicEntry.corePattern,
          backPractice: karmicEntry.weeklyStep,
          backPrompt: karmicEntry.reflectionQuestion,
        };
      }
      if (activeZone === 'love_money') {
        const mArcana = getArcana(chart.nodes.M.value);
        const bridgeNote = describeBalanceBridge(
          chart.nodes.L.value,
          chart.nodes.K.value,
          chart.nodes.M.value
        );
        return {
          nodeId: 'M' as NodeId,
          arcanaNumber: chart.nodes.M.value,
          roman: mArcana.roman,
          title: mArcana.title,
          subtitle: `${mArcana.title} — Bridge`,
          essence: firstSentence(bridgeNote.tensionNote),
          backSummary: bridgeNote.tensionNote,
          backPractice: bridgeNote.integrationCue,
          backPrompt: mArcana.reflectionPrompt,
        };
      }
      if (activeZone === 'talents') {
        const bArcana = getArcana(chart.nodes.B.value);
        return {
          nodeId: 'B' as NodeId,
          arcanaNumber: chart.nodes.B.value,
          roman: bArcana.roman,
          title: bArcana.title,
          subtitle: undefined,
          essence: firstSentence(bArcana.essence),
          backSummary: bArcana.upright,
          backPractice: bArcana.weeklyMicroPractice,
          backPrompt: bArcana.reflectionPrompt,
        };
      }
      if (activeZone === 'purposes') {
        const pArcana = getArcana(chart.nodes.personalPurpose.value);
        return {
          nodeId: 'personalPurpose' as NodeId,
          arcanaNumber: chart.nodes.personalPurpose.value,
          roman: pArcana.roman,
          title: pArcana.title,
          subtitle: `${pArcana.title} — Purpose`,
          essence: firstSentence(pArcana.purposeTheme),
          backSummary: pArcana.purposeTheme,
          backPractice: pArcana.firstAction,
          backPrompt: pArcana.reflectionPrompt,
        };
      }
      if (chart.kind === 'compatibility') {
        const compatUnion = COMPATIBILITY_DATA[chart.nodes.E.value];
        return {
          nodeId: 'E' as NodeId,
          arcanaNumber: chart.nodes.E.value,
          roman: coreMeta.roman,
          title: compatUnion.unionTitle,
          subtitle: compatUnion.unionTitle,
          essence: firstSentence(compatUnion.whyYouMet),
          backSummary: compatUnion.whyYouMet,
          backPractice: compatUnion.tenMinuteRitual,
          backPrompt: compatUnion.reflectionQuestion,
        };
      }
    }

    // Lightweight immediate fallback using arcanaMeta (0 heavy data chunks required on initial load)
    const zoneNode: { id: NodeId; num: ArcanaNumber; suffix?: string } =
      activeZone === 'ancestral'
        ? { id: 'S', num: chart.nodes.S.value, suffix: 'Lineage S' }
        : activeZone === 'karmic'
          ? { id: 'D1', num: chart.karmicTail.middle }
          : activeZone === 'love_money'
            ? { id: 'M', num: chart.nodes.M.value, suffix: 'Bridge' }
            : activeZone === 'talents'
              ? { id: 'B', num: chart.nodes.B.value }
              : activeZone === 'purposes'
                ? { id: 'personalPurpose', num: chart.nodes.personalPurpose.value, suffix: 'Purpose' }
                : { id: 'E', num: chart.nodes.E.value };
    const meta = getArcanaMeta(zoneNode.num);
    return {
      nodeId: zoneNode.id,
      arcanaNumber: zoneNode.num,
      roman: meta.roman,
      title: meta.title,
      subtitle: zoneNode.suffix ? `${meta.title} — ${zoneNode.suffix}` : undefined,
      essence: meta.essence,
      backSummary: undefined,
      backPractice: undefined,
      backPrompt: undefined,
    };
  }, [activeZone, chart, richData]);

  const facade = (
    <HeroCardFacade
      roman={spec.roman}
      title={spec.subtitle ?? spec.title}
      onPreload={() => setInteractive(true)}
      onActivate={() => {
        setFlipOnMount(true);
        setInteractive(true);
      }}
    />
  );

  return (
    <>
      <div className="ap-hero-card-halo">
        {interactive ? (
          <Suspense fallback={facade}>
            <ArcanaFoilCard
              arcanaNumber={spec.arcanaNumber}
              finish="obsidian-gold"
              size="hero"
              initialTiltDeg={4}
              initialFlipped={flipOnMount}
              subtitle={spec.subtitle}
              backSummary={spec.backSummary}
              backPractice={spec.backPractice}
              backPrompt={spec.backPrompt}
              onInspectMath={() => onInspectNode(chart, spec.nodeId)}
            />
          </Suspense>
        ) : (
          facade
        )}
      </div>

      <p className="ap-hero-essence">{spec.essence}</p>
    </>
  );
}

export const HomeHeroCard = memo(HomeHeroCardImpl);
