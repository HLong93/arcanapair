import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playCardFlip, playSwitchDetent } from '../lib/atelierAudio';
import { truncateGraphemes } from '../lib/text';
import type { MatrixChart } from '../types/matrix';
import { WaxSealSvg } from './WaxSealSvg';
import '../styles/couple-deck.css';

export interface CoupleConversationDeckProps {
  compatChart: MatrixChart;
  partnerAChart?: MatrixChart;
  partnerBChart?: MatrixChart;
  partnerALabel?: string;
  partnerBLabel?: string;
  onOpenInvite?: () => void;
  className?: string;
}

export type DeckCategory = 'all' | 'love' | 'money' | 'karmic';

export interface CoupleDeckCard {
  id: string;
  category: Exclude<DeckCategory, 'all'>;
  sourceTag: string;
  prompt: string;
  footnote: string;
}

const DECK_CATEGORIES: ReadonlyArray<{ id: DeckCategory; label: string }> = [
  { id: 'all', label: 'All 8' },
  { id: 'love', label: 'Love & Trust' },
  { id: 'money', label: 'Money & Home' },
  { id: 'karmic', label: 'Karmic Growth' },
];

function clampCardLabel(raw: string, max = 16): string {
  return truncateGraphemes(raw, max, '…');
}

export function buildCoupleDeckCards(params: {
  compatChart: MatrixChart;
  partnerAChart?: MatrixChart;
  partnerBChart?: MatrixChart;
  partnerALabel?: string;
  partnerBLabel?: string;
}): CoupleDeckCard[] {
  const { compatChart, partnerAChart, partnerBChart } = params;
  const labelA = clampCardLabel(params.partnerALabel?.trim() || compatChart.partnerALabel || partnerAChart?.label || 'Partner A');
  const labelB = clampCardLabel(params.partnerBLabel?.trim() || compatChart.partnerBLabel || partnerBChart?.label || 'Partner B');

  const centerNum = compatChart.nodes.E.value;
  const centerEntry = getArcana(centerNum);
  const union = COMPATIBILITY_DATA[centerNum];

  const tail = describeKarmicTail(
    compatChart.karmicTail.inner,
    compatChart.karmicTail.middle,
    compatChart.karmicTail.outer
  );

  const loveNum = compatChart.nodes.L.value;
  const moneyNum = compatChart.nodes.K.value;
  const bridgeNum = compatChart.nodes.M.value;
  const loveEntry = getArcana(loveNum);
  const moneyEntry = getArcana(moneyNum);
  const bridgeEntry = getArcana(bridgeNum);

  const talentEntry = getArcana(compatChart.nodes.B.value);
  const purposeEntry = getArcana(compatChart.nodes.spiritualPurpose.value);

  const partnerContrastPrompt = (() => {
    if (partnerAChart && partnerBChart) {
      const aCenter = getArcana(partnerAChart.nodes.E.value);
      const bCenter = getArcana(partnerBChart.nodes.E.value);
      if (aCenter.number === bCenter.number) {
        return {
          tag: `${labelA} (${aCenter.roman}) & ${labelB} (${bCenter.roman})`,
          prompt: `Since we both center on ${aCenter.title}, when does our shared ${aCenter.keyword.toLowerCase()} comfort us most, and when do we welcome gentle contrast?`,
          footnote: `Shared center: ${aCenter.roman} ${aCenter.title}.`,
        };
      }
      return {
        tag: `${labelA} (${aCenter.roman}) & ${labelB} (${bCenter.roman})`,
        prompt: `How does ${labelA}’s ${aCenter.keyword.toLowerCase()} quietly steady ${labelB}’s ${bCenter.keyword.toLowerCase()} during an unscripted week?`,
        footnote: `${aCenter.title} meeting ${bCenter.title} in daily rhythm.`,
      };
    }

    const outerA = getArcana(compatChart.nodes.A.value);
    const outerC = getArcana(compatChart.nodes.C.value);
    return {
      tag: `Horizontal Axis ${outerA.roman} — ${outerC.roman}`,
      prompt: `Where does our outer presence in ${outerA.keyword.toLowerCase()} benefit most from the grounding of ${outerC.keyword.toLowerCase()}?`,
      footnote: `${outerA.title} paired with ${outerC.title} across your axis.`,
    };
  })();

  return [
    {
      id: 'shared-season',
      category: 'love',
      sourceTag: `Shared Center ${centerEntry.roman} — ${union.unionTitle}`,
      prompt: 'What unspoken promise would make next season feel lighter for both of us?',
      footnote: `${centerEntry.roman} ${centerEntry.title} — ${centerEntry.keyword}.`,
    },
    {
      id: 'shared-center',
      category: 'love',
      sourceTag: `Union Reflection ${centerEntry.roman} — ${union.unionTitle}`,
      prompt: union.reflectionQuestion,
      footnote: `Shared union archetype: ${union.unionTitle}.`,
    },
    {
      id: 'karmic-tail',
      category: 'karmic',
      sourceTag: `Karmic Tail ${compatChart.karmicTail.key} — ${tail.title}`,
      prompt: tail.reflectionQuestion,
      footnote: `Karmic triad ${compatChart.karmicTail.key} — ${tail.title}.`,
    },
    {
      id: 'love-money-bridge',
      category: 'money',
      sourceTag: `Love & Money Bridge ${bridgeEntry.roman} — ${bridgeEntry.title}`,
      prompt: `When ${loveEntry.keyword.toLowerCase()} meets ${moneyEntry.keyword.toLowerCase()}, what clear agreement keeps both tenderness and ease intact?`,
      footnote: `Hinged by ${bridgeEntry.roman} ${bridgeEntry.title} (${bridgeEntry.keyword.toLowerCase()}).`,
    },
    {
      id: 'partner-contrast',
      category: 'karmic',
      sourceTag: partnerContrastPrompt.tag,
      prompt: partnerContrastPrompt.prompt,
      footnote: partnerContrastPrompt.footnote,
    },
    {
      id: 'shared-stewardship',
      category: 'money',
      sourceTag: `Resource Flow ${moneyEntry.roman} — ${moneyEntry.title}`,
      prompt: `What one transparent ritual around shared time or money would bring calmer ease to this quarter?`,
      footnote: `Stewarded by ${moneyEntry.roman} ${moneyEntry.title} (${moneyEntry.keyword.toLowerCase()}).`,
    },
    {
      id: 'evening-ritual',
      category: 'love',
      sourceTag: `Evening Ritual — ${union.unionTitle}`,
      prompt: union.dateNightPrompt,
      footnote: `Shared ritual for ${union.unionTitle} (talent ${talentEntry.roman}).`,
    },
    {
      id: 'long-horizon',
      category: 'karmic',
      sourceTag: `Spiritual Horizon ${purposeEntry.roman} — ${purposeEntry.title}`,
      prompt: `A year from tonight, what quiet habit rooted in ${purposeEntry.keyword.toLowerCase()} will we be most grateful we protected together?`,
      footnote: `Spiritual Synthesis: ${purposeEntry.roman} ${purposeEntry.title}.`,
    },
  ];
}

export function CoupleConversationDeck({
  compatChart,
  partnerAChart,
  partnerBChart,
  partnerALabel,
  partnerBLabel,
  onOpenInvite,
  className,
}: CoupleConversationDeckProps) {
  const [category, setCategory] = useState<DeckCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dealDir, setDealDir] = useState<'next' | 'prev' | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingPng, setSavingPng] = useState(false);
  const timerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copyEpochRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const filterTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const clearCopiedFeedback = () => {
    copyEpochRef.current += 1;
    setCopied(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  };

  const handleCategoryKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = DECK_CATEGORIES.length;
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
    const nextCat = DECK_CATEGORIES[nextIndex].id;
    if (category !== nextCat) {
      playSwitchDetent();
      setCategory(nextCat);
    }
    filterTabRefs.current[nextIndex]?.focus();
  };

  const allCards = useMemo(
    () =>
      buildCoupleDeckCards({
        compatChart,
        partnerAChart,
        partnerBChart,
        partnerALabel,
        partnerBLabel,
      }),
    [compatChart, partnerAChart, partnerBChart, partnerALabel, partnerBLabel]
  );

  const cards = useMemo(
    () => (category === 'all' ? allCards : allCards.filter((c) => c.category === category)),
    [allCards, category]
  );

  const chartSignature = `${compatChart.nodes.A.value}-${compatChart.nodes.C.value}-${compatChart.nodes.E.value}-${compatChart.nodes.L.value}-${compatChart.nodes.K.value}-${compatChart.nodes.M.value}-${compatChart.karmicTail.key}-${partnerAChart?.nodes.E.value ?? ''}-${partnerBChart?.nodes.E.value ?? ''}-${partnerALabel ?? ''}-${partnerBLabel ?? ''}`;

  useEffect(() => {
    setActiveIndex(0);
    clearCopiedFeedback();
  }, [chartSignature, category]);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const stepCard = (direction: 'next' | 'prev') => {
    if (dealDir !== null || cards.length <= 1) return;
    playCardFlip();
    clearCopiedFeedback();

    const applyNext = () => {
      setActiveIndex((prev) =>
        direction === 'next'
          ? (prev + 1) % cards.length
          : (prev - 1 + cards.length) % cards.length
      );
      setDealDir(null);
    };

    if (reducedMotionRef.current) {
      applyNext();
      return;
    }

    setDealDir(direction);
    timerRef.current = window.setTimeout(applyNext, 280);
  };

  const currentCard = cards[activeIndex] ?? cards[0];
  const centerRoman = getArcana(compatChart.nodes.E.value).roman;
  const pairDisplayTitle =
    partnerALabel && partnerBLabel
      ? `${partnerALabel} & ${partnerBLabel}`
      : compatChart.label;

  const handleCopyPrompt = async () => {
    const epoch = copyEpochRef.current;
    const text = `“${currentCard.prompt}” — via ArcanaPair`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      if (copyEpochRef.current !== epoch) return;
      playSwitchDetent();
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        if (copyEpochRef.current === epoch) setCopied(false);
      }, 2200);
    } catch {
      // Ignore clipboard permission denials quietly.
    }
  };

  const handleSaveQuotePng = async () => {
    if (savingPng) return;
    setSavingPng(true);
    try {
      const { renderQuoteCardDataUrl, triggerPosterDownload } = await import('../lib/posterCanvas');
      const dataUrl = await renderQuoteCardDataUrl({
        prompt: currentCard.prompt,
        sourceLabel: currentCard.sourceTag,
        pairTitle: pairDisplayTitle,
        footnote: currentCard.footnote,
      });
      triggerPosterDownload(dataUrl, `arcanapair-couple-prompt-${currentCard.id}.png`);
      playSwitchDetent();
    } catch {
      // Graceful no-op on restricted canvas contexts.
    } finally {
      setSavingPng(false);
    }
  };

  return (
    <div
      className={['ap-deck-root', className ?? ''].filter(Boolean).join(' ')}
      data-couple-deck="v4"
    >
      {/* Category Filter Pills */}
      <div className="ap-deck-filters" role="tablist" aria-label="Filter couple reflection prompts">
        {DECK_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.id}
            ref={(el) => {
              filterTabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            tabIndex={category === cat.id ? 0 : -1}
            aria-selected={category === cat.id}
            className={category === cat.id ? 'ap-deck-filter-chip is-active' : 'ap-deck-filter-chip'}
            onKeyDown={(event) => handleCategoryKeyDown(event, idx)}
            onClick={() => {
              if (category !== cat.id) {
                playSwitchDetent();
                setCategory(cat.id);
              }
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="ap-deck-stage">
        {/* Left Tactile Artifact: Open Deckle-Edge Cotton Rag Heirloom Envelope + Embossed Liner + Wax Seal */}
        <div className="ap-deck-envelope-wrap">
          {onOpenInvite ? (
            <button
              type="button"
              className="ap-deck-envelope-btn"
              onClick={onOpenInvite}
              aria-label="Open sealed partner invitation studio"
            >
              <EnvelopeArtwork />
              <div className="ap-deck-envelope-seal-ao" aria-hidden="true" />
              <div className="ap-deck-envelope-seal">
                <WaxSealSvg size={64} variant="crimson" state="intact" monogram={centerRoman} />
              </div>
            </button>
          ) : (
            <div className="ap-deck-envelope-btn" style={{ cursor: 'default' }}>
              <EnvelopeArtwork />
              <div className="ap-deck-envelope-seal-ao" aria-hidden="true" />
              <div className="ap-deck-envelope-seal">
                <WaxSealSvg size={64} variant="crimson" state="intact" monogram={centerRoman} />
              </div>
            </div>
          )}
        </div>

        {/* Right Tactile Artifact: 3D-Stacked Ivory & Gold Couple Reflection Card Deck */}
        <div className={dealDir ? 'ap-deck-stack-zone is-tossing' : 'ap-deck-stack-zone'}>
          <div className="ap-deck-under-card ap-deck-under-3" aria-hidden="true" />
          <div className="ap-deck-under-card ap-deck-under-2" aria-hidden="true" />
          <div className="ap-deck-under-card ap-deck-under-1" aria-hidden="true" />

          <div
            role="button"
            tabIndex={0}
            className={[
              'ap-deck-top-card',
              dealDir === 'next' ? 'is-dealing-next' : '',
              dealDir === 'prev' ? 'is-dealing-prev' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label={`Couple reflection card ${activeIndex + 1} of ${cards.length}: ${currentCard.prompt} Activate to draw next card.`}
            onClick={() => stepCard('next')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
                e.preventDefault();
                stepCard('next');
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepCard('prev');
              }
            }}
          >
            {/* Ornate Antique-Gold Corner Filigree Border */}
            <svg
              viewBox="0 0 268 326"
              className="ap-deck-filigree-svg"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <g fill="none" stroke="#9F7630" strokeLinecap="round" strokeLinejoin="round">
                <rect x="10" y="10" width="248" height="306" rx="8" strokeWidth="1" strokeOpacity="0.72" />
                <rect x="14.5" y="14.5" width="239" height="297" rx="5" strokeWidth="0.55" strokeOpacity="0.48" />
                {/* Delicate corner scrolls tucked cleanly inside the frame away from card copy */}
                <path d="M 15,27 C 20,27 22,23 22,20 C 25,20 27,18 28,15" strokeWidth="0.82" />
                <path d="M 253,27 C 248,27 246,23 246,20 C 243,20 241,18 240,15" strokeWidth="0.82" />
                <path d="M 15,299 C 20,299 22,303 22,306 C 25,306 27,308 28,311" strokeWidth="0.82" />
                <path d="M 253,299 C 248,299 246,303 246,306 C 243,306 241,308 240,311" strokeWidth="0.82" />
                {/* Top & bottom subtle filigree center star flourishes */}
                <path d="M 110,14.5 Q 134,22 158,14.5" strokeWidth="0.65" strokeOpacity="0.55" />
                <path d="M 110,311.5 Q 134,304 158,311.5" strokeWidth="0.65" strokeOpacity="0.55" />
              </g>
              <g fill="#9F7630" opacity="0.78">
                <polygon points="134,11 135.5,14.5 139,16 135.5,17.5 134,21 132.5,17.5 129,16 132.5,14.5" />
                <polygon points="134,305 135.5,308.5 139,310 135.5,311.5 134,315 132.5,311.5 129,310 132.5,308.5" />
              </g>
            </svg>

            <span className="ap-deck-source-tag">{currentCard.sourceTag}</span>

            <div className="ap-deck-prompt-body">
              <p className="ap-deck-prompt-text">“{currentCard.prompt}”</p>
              <p className="ap-deck-footnote">{currentCard.footnote}</p>
            </div>

            <div className="ap-deck-card-foot">
              <span>
                Card {activeIndex + 1} of {cards.length}
              </span>
              <span className="ap-deck-card-cue">Tap to draw</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Deck Action & Share Controls */}
      <div className="ap-deck-controls-stack">
        <div className="ap-deck-controls">
          <button
            type="button"
            className="ap-deck-btn"
            onClick={() => stepCard('prev')}
          >
            Previous
          </button>

          <button
            type="button"
            className="ap-deck-btn ap-deck-btn-primary"
            onClick={() => stepCard('next')}
          >
            Draw next card
          </button>

          {onOpenInvite && (
            <button
              type="button"
              className="ap-deck-hairline-action"
              onClick={onOpenInvite}
            >
              Seal &amp; invite partner
            </button>
          )}
        </div>

        <div className="ap-deck-share-row">
          <button
            type="button"
            className={copied ? 'ap-deck-hairline-action ap-deck-copied-pill' : 'ap-deck-hairline-action'}
            onClick={handleCopyPrompt}
          >
            {copied ? 'Copied' : 'Copy question'}
          </button>

          <button
            type="button"
            className="ap-deck-hairline-action"
            disabled={savingPng}
            onClick={handleSaveQuotePng}
          >
            {savingPng ? 'Saving PNG...' : 'Save Quote PNG'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tactile handmade cotton rag open envelope with embossed gold-diamond inner liner & letterpress insert. */
function EnvelopeArtwork() {
  const uid = useId().replace(/:/g, '');
  const flapId = `ap-env-flap-${uid}`;
  const insideId = `ap-env-inside-${uid}`;
  const leftId = `ap-env-left-${uid}`;
  const bottomId = `ap-env-bottom-${uid}`;
  const linerPatternId = `ap-env-liner-pat-${uid}`;
  const linerClipId = `ap-env-liner-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 240 264"
      width="100%"
      height="100%"
      className="ap-deck-envelope-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={flapId} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#F2EAD8" />
          <stop offset="56%" stopColor="#E5D9C1" />
          <stop offset="100%" stopColor="#D3C4A8" />
        </linearGradient>
        <linearGradient id={insideId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#C4B497" />
          <stop offset="65%" stopColor="#D8C9AE" />
          <stop offset="100%" stopColor="#E6DAC3" />
        </linearGradient>
        <linearGradient id={leftId} x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" stopColor="#EFE7D5" />
          <stop offset="100%" stopColor="#DDD1BA" />
        </linearGradient>
        <linearGradient id={bottomId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#F3EBDA" />
          <stop offset="55%" stopColor="#E7DBC4" />
          <stop offset="100%" stopColor="#D5C6AA" />
        </linearGradient>

        {/* Embossed dark-gold geometric diamond pattern lining the inner open flap */}
        <pattern
          id={linerPatternId}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <rect width="14" height="14" fill="#2A241A" fillOpacity="0.1" />
          <path
            d="M 7,0 L 14,7 L 7,14 L 0,7 Z"
            fill="none"
            stroke="#987131"
            strokeOpacity="0.46"
            strokeWidth="0.65"
          />
          <circle cx="7" cy="7" r="0.9" fill="#987131" fillOpacity="0.48" />
        </pattern>

        <clipPath id={linerClipId}>
          <path d="M 28,106 L 106,31 C 115,24 125,24 134,31 L 212,106 Z" />
        </clipPath>
      </defs>

      {/* Open handmade organic deckle-edge upper flap */}
      <path
        d="M 16,110 L 34,92 L 40,84 L 56,69 L 62,62 L 80,44 L 89,34 L 102,22 C 107,17 113,17 118,14 C 123,12 128,16 134,18 C 141,20 147,27 154,34 L 168,48 L 178,59 L 196,78 L 206,90 L 224,110 Z"
        fill={`url(#${flapId})`}
        stroke="#BCA989"
        strokeWidth="0.95"
      />
      {/* Organic ragged deckle feather highlight along flap rim */}
      <path
        d="M 21,106 L 39,88 L 59,68 L 83,45 L 103,24 C 113,17 125,15 136,21 L 157,40 L 183,68 L 219,106"
        fill="none"
        stroke="#FFFDF6"
        strokeOpacity="0.62"
        strokeWidth="1.15"
      />

      {/* Embossed Dark-Gold Geometric Diamond Inner Flap Liner */}
      <g clipPath={`url(#${linerClipId})`}>
        <rect x="24" y="20" width="192" height="90" fill={`url(#${linerPatternId})`} />
        <path
          d="M 29,105 L 106,32 C 115,25 125,25 134,32 L 211,105"
          fill="none"
          stroke="#9E7634"
          strokeOpacity="0.55"
          strokeWidth="0.75"
        />
      </g>

      {/* Inner envelope cavity */}
      <rect x="16" y="110" width="208" height="136" rx="2" fill={`url(#${insideId})`} />

      {/* Protruding Handmade Letterpress Cotton Note ("For two — break the seal") */}
      <g>
        <rect
          x="32"
          y="78"
          width="176"
          height="98"
          rx="2"
          fill="#F9F4E8"
          stroke="#C8B696"
          strokeWidth="0.85"
        />
        <rect
          x="37"
          y="83"
          width="166"
          height="88"
          rx="1"
          fill="none"
          stroke="#B58E49"
          strokeOpacity="0.4"
          strokeWidth="0.6"
        />
        <line x1="68" y1="96" x2="172" y2="96" stroke="#B58E49" strokeOpacity="0.45" strokeWidth="0.65" />
        <text
          x="120"
          y="112"
          textAnchor="middle"
          fill="#674C1F"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontStyle="italic"
          fontSize="11.8"
          fontWeight="600"
          letterSpacing="0.2"
        >
          For two — break the seal
        </text>
        <line x1="84" y1="122" x2="156" y2="122" stroke="#B58E49" strokeOpacity="0.34" strokeWidth="0.6" />
      </g>

      {/* Left & Right Envelope Side Fold Flaps */}
      <polygon points="16,110 118,179 16,246" fill={`url(#${leftId})`} stroke="#C0AE8E" strokeWidth="0.75" />
      <polygon points="224,110 122,179 224,246" fill="#E1D4BC" stroke="#BAA787" strokeWidth="0.75" />

      {/* Lower Front Triangular Envelope Pocket with Deckle Rim Shadow */}
      <path
        d="M 16,246 L 106,164 C 114,157 126,157 134,164 L 224,246 Z"
        fill={`url(#${bottomId})`}
        stroke="#B8A584"
        strokeWidth="0.9"
      />
      <path
        d="M 22,243 L 108,166 C 115,160 125,160 132,166 L 218,243"
        fill="none"
        stroke="#FFFBF0"
        strokeOpacity="0.62"
        strokeWidth="1"
      />
    </svg>
  );
}
