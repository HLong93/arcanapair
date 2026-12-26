import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playCardFlip, playSwitchDetent } from '../lib/atelierAudio';
import { renderQuoteCardDataUrl, triggerPosterDownload } from '../lib/posterCanvas';
import type { MatrixChart } from '../types/matrix';
import { WaxSealSvg } from './WaxSealSvg';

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

const DECK_STYLE_ID = 'ap-couple-deck-v4-styles';

const COUPLE_DECK_CSS = `
.ap-deck-root {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.05rem;
  width: 100%;
  max-width: 568px;
  margin-inline: auto;
}

/* Category Filter Chips */
.ap-deck-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
}

.ap-deck-filter-chip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0.3rem 0.78rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.24);
  background: rgba(14, 22, 19, 0.72);
  color: #bdb4a4;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.78rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 160ms ease, background 160ms ease, color 160ms ease;
}

.ap-deck-filter-chip:hover {
  border-color: rgba(230, 196, 132, 0.5);
  color: #f4ece0;
}

.ap-deck-filter-chip.is-active {
  border-color: rgba(235, 202, 136, 0.68);
  background: linear-gradient(180deg, rgba(217, 179, 114, 0.22) 0%, rgba(168, 128, 62, 0.14) 100%);
  color: #f8e7be;
  font-weight: 600;
}

.ap-deck-stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(156px, 0.9fr) minmax(234px, 1.18fr);
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  padding: 0.95rem 0.45rem 1.25rem;
  isolation: isolate;
}

@media (max-width: 520px) {
  .ap-deck-stage {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 0.75rem;
    padding: 0.35rem 0 0.95rem;
  }
}

/* Open Handmade Deckle-Edge Cotton Rag Envelope */
.ap-deck-envelope-wrap {
  position: relative;
  width: 100%;
  max-width: 252px;
  aspect-ratio: 240 / 264;
  transform: rotate(-14deg) translate(10px, 6px);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 320ms ease;
  filter: drop-shadow(0 26px 38px rgba(0, 0, 0, 0.76));
  z-index: 1;
}

.ap-deck-envelope-btn {
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  width: 100%;
  height: 100%;
  display: block;
  position: relative;
  cursor: pointer;
  border-radius: 10px;
}

.ap-deck-envelope-btn:hover .ap-deck-envelope-svg,
.ap-deck-envelope-btn:focus-visible .ap-deck-envelope-svg {
  filter: brightness(1.03);
}

.ap-deck-envelope-wrap:hover {
  transform: rotate(-11deg) translate(8px, 1px);
}

/* Deep realistic ambient occlusion contact well under the crimson wax seal */
.ap-deck-envelope-seal-ao {
  position: absolute;
  right: 15.5%;
  bottom: 20.5%;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 46% 48%,
    rgba(28, 12, 6, 0.62) 0%,
    rgba(38, 22, 12, 0.34) 48%,
    transparent 74%
  );
  transform: translate(3px, 5px);
  pointer-events: none;
}

.ap-deck-envelope-seal {
  position: absolute;
  right: 16.5%;
  bottom: 22.5%;
  width: 64px;
  height: 64px;
  pointer-events: none;
  filter: drop-shadow(0 6px 10px rgba(24, 7, 4, 0.56));
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ap-deck-envelope-wrap:hover .ap-deck-envelope-seal {
  transform: scale(1.05) rotate(3deg);
}

@media (max-width: 520px) {
  .ap-deck-envelope-wrap {
    max-width: 192px;
    transform: rotate(-7deg);
    margin-bottom: -1rem;
  }

  .ap-deck-envelope-wrap:hover {
    transform: rotate(-5deg);
  }

  .ap-deck-envelope-seal {
    width: 52px;
    height: 52px;
  }

  .ap-deck-envelope-seal-ao {
    width: 56px;
    height: 56px;
  }
}

/* Physical 3D-Stacked Ivory & Gold Cotton Card Deck */
.ap-deck-stack-zone {
  position: relative;
  width: 100%;
  max-width: 288px;
  aspect-ratio: 268 / 326;
  margin-inline: auto;
  perspective: 1100px;
  transform: rotate(4.2deg);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 2;
}

.ap-deck-stack-zone:hover {
  transform: rotate(2deg) translateY(-2px);
}

@media (max-width: 520px) {
  .ap-deck-stack-zone {
    max-width: 276px;
    transform: rotate(1.4deg);
  }
}

/* Realistic stacked thick gilded-ivory card deck base layers */
.ap-deck-under-card {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: linear-gradient(160deg, #ede3ce 0%, #ddd0b5 58%, #cbbba0 100%);
  border: 1px solid rgba(182, 146, 78, 0.42);
  pointer-events: none;
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ap-deck-under-3 {
  transform: translate(8px, 16px) rotate(1.4deg);
  background: linear-gradient(160deg, #c9b99c 0%, #b4a285 100%);
  box-shadow:
    0 26px 46px -10px rgba(0, 0, 0, 0.86),
    0 12px 22px -6px rgba(0, 0, 0, 0.65);
}

.ap-deck-under-2 {
  transform: translate(5px, 10.5px) rotate(0.9deg);
  background: linear-gradient(160deg, #ded1b8 0%, #c8b89b 100%);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.24);
}

.ap-deck-under-1 {
  transform: translate(2.5px, 5px) rotate(0.35deg);
  background: linear-gradient(160deg, #efe5d1 0%, #ded1b8 100%);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.ap-deck-stack-zone.is-tossing .ap-deck-under-1 {
  transform: translate(0.5px, 1px) rotate(0deg);
}

/* Active Top Interactive Cotton Card with 3D Spring Toss */
.ap-deck-top-card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background: linear-gradient(155deg, #f8f2e4 0%, #efe5d1 55%, #e4d6bb 100%);
  color: #1f1a16;
  border: 1px solid rgba(176, 136, 66, 0.54);
  box-shadow:
    0 14px 30px -10px rgba(0, 0, 0, 0.48),
    inset 0 1px 0 rgba(255, 255, 255, 0.76),
    inset 0 -1px 0 rgba(154, 118, 54, 0.26);
  cursor: pointer;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.72rem 2.05rem 1.82rem;
  box-sizing: border-box;
  text-align: center;
  transform-style: preserve-3d;
  transition:
    transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 320ms ease,
    box-shadow 260ms ease;
  will-change: transform, opacity;
  outline: none;
}

.ap-deck-top-card:hover {
  box-shadow:
    0 18px 36px -10px rgba(0, 0, 0, 0.54),
    0 0 24px -6px rgba(217, 179, 114, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.86);
}

.ap-deck-top-card:focus-visible {
  box-shadow:
    0 0 0 2px #0b1210,
    0 0 0 4px #e4c17a,
    0 18px 36px -10px rgba(0, 0, 0, 0.56);
}

.ap-deck-top-card.is-dealing-next {
  transform: translate3d(78px, -22px, 34px) rotateZ(9.5deg) rotateY(-19deg) scale(0.96);
  opacity: 0;
}

.ap-deck-top-card.is-dealing-prev {
  transform: translate3d(-72px, -16px, 26px) rotateZ(-8.5deg) rotateY(16deg) scale(0.96);
  opacity: 0;
}

.ap-deck-filigree-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.ap-deck-source-tag {
  position: relative;
  z-index: 1;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.71rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: #70511e;
  line-height: 1.3;
  padding-inline: 0.35rem;
}

.ap-deck-prompt-body {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding-block: 0.6rem;
}

.ap-deck-prompt-text {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-size: clamp(1.1rem, 2.2vw, 1.3rem);
  font-weight: 500;
  line-height: 1.34;
  letter-spacing: -0.008em;
  color: #1f1914;
  margin: 0;
}

.ap-deck-footnote {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.73rem;
  line-height: 1.36;
  color: #615241;
  margin: 0;
}

.ap-deck-card-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.28rem 0;
  border-top: 1px solid rgba(164, 126, 60, 0.3);
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.71rem;
  color: #725626;
  font-variant-numeric: lining-nums tabular-nums;
}

.ap-deck-card-cue {
  font-weight: 600;
  color: #825b1f;
}

/* Controls & Viral Share Bar underneath envelope & stack */
.ap-deck-controls-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.ap-deck-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem 0.7rem;
  width: 100%;
}

.ap-deck-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 38px;
  padding: 0.4rem 0.92rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.36);
  background: rgba(18, 28, 24, 0.86);
  color: #efe7d8;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.83rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 160ms ease, background 160ms ease, color 160ms ease, transform 120ms ease;
}

.ap-deck-btn:hover {
  border-color: #e6c684;
  background: rgba(28, 42, 36, 0.96);
  color: #fbf3e2;
}

.ap-deck-btn:active {
  transform: translateY(1px);
}

.ap-deck-btn-primary {
  border-color: rgba(232, 198, 132, 0.62);
  background: linear-gradient(180deg, rgba(217, 179, 114, 0.22) 0%, rgba(168, 128, 62, 0.16) 100%);
  color: #f6e4bc;
  font-weight: 600;
}

.ap-deck-btn-primary:hover {
  border-color: #f1d79d;
  background: linear-gradient(180deg, rgba(217, 179, 114, 0.34) 0%, rgba(168, 128, 62, 0.24) 100%);
  color: #ffffff;
}

.ap-deck-share-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.35rem 0.95rem;
}

.ap-deck-hairline-action {
  appearance: none;
  border: none;
  background: transparent;
  min-height: 36px;
  padding: 0.3rem 0.35rem;
  color: #d7b778;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.81rem;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: rgba(217, 179, 114, 0.42);
  cursor: pointer;
  transition: color 160ms ease, text-decoration-color 160ms ease;
}

.ap-deck-hairline-action:hover {
  color: #faf0d7;
  text-decoration-color: #f1d79d;
}

.ap-deck-hairline-action:disabled {
  opacity: 0.55;
  cursor: wait;
}

.ap-deck-copied-pill {
  color: #a4e4cb;
  text-decoration-color: rgba(164, 228, 203, 0.5);
}

@media (prefers-reduced-motion: reduce) {
  .ap-deck-envelope-wrap,
  .ap-deck-envelope-wrap:hover,
  .ap-deck-envelope-seal,
  .ap-deck-stack-zone,
  .ap-deck-stack-zone:hover,
  .ap-deck-under-card,
  .ap-deck-top-card,
  .ap-deck-top-card.is-dealing-next,
  .ap-deck-top-card.is-dealing-prev {
    transition: none;
  }

  .ap-deck-top-card.is-dealing-next,
  .ap-deck-top-card.is-dealing-prev {
    transform: none;
    opacity: 0.72;
  }
}
`;

function ensureDeckStyles(): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(DECK_STYLE_ID)) {
    const style = document.createElement('style');
    style.id = DECK_STYLE_ID;
    style.textContent = COUPLE_DECK_CSS;
    document.head.appendChild(style);
  }
}

if (typeof document !== 'undefined') {
  ensureDeckStyles();
}

export function buildCoupleDeckCards(params: {
  compatChart: MatrixChart;
  partnerAChart?: MatrixChart;
  partnerBChart?: MatrixChart;
  partnerALabel?: string;
  partnerBLabel?: string;
}): CoupleDeckCard[] {
  const { compatChart, partnerAChart, partnerBChart } = params;
  const labelA = params.partnerALabel?.trim() || compatChart.partnerALabel || partnerAChart?.label || 'Partner A';
  const labelB = params.partnerBLabel?.trim() || compatChart.partnerBLabel || partnerBChart?.label || 'Partner B';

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
  const reducedMotionRef = useRef(false);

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

  const chartSignature = `${compatChart.nodes.E.value}-${compatChart.karmicTail.key}-${compatChart.nodes.M.value}-${partnerALabel ?? ''}-${partnerBLabel ?? ''}`;

  useEffect(() => {
    setActiveIndex(0);
  }, [chartSignature, category]);

  useEffect(() => {
    ensureDeckStyles();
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
    const text = `“${currentCard.prompt}” — via ArcanaPair`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      playSwitchDetent();
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission denials quietly.
    }
  };

  const handleSaveQuotePng = async () => {
    if (savingPng) return;
    setSavingPng(true);
    try {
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
        {DECK_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={category === cat.id ? 'ap-deck-filter-chip is-active' : 'ap-deck-filter-chip'}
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
