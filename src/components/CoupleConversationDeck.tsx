import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA, describeBalanceBridge } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playCardFlip } from '../lib/atelierAudio';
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

export interface CoupleDeckCard {
  id: string;
  sourceTag: string;
  prompt: string;
  footnote: string;
}

const DECK_STYLE_ID = 'ap-couple-deck-v3-styles';

const COUPLE_DECK_CSS = `
.ap-deck-root {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  width: 100%;
  max-width: 560px;
  margin-inline: auto;
}

.ap-deck-stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(150px, 0.88fr) minmax(230px, 1.18fr);
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  padding: 1.1rem 0.5rem 1.35rem;
  isolation: isolate;
}

@media (max-width: 520px) {
  .ap-deck-stage {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 0.75rem;
    padding: 0.5rem 0 1rem;
  }
}

/* Open Handmade Deckle-Edge Cotton Rag Envelope */
.ap-deck-envelope-wrap {
  position: relative;
  width: 100%;
  max-width: 248px;
  aspect-ratio: 240 / 260;
  transform: rotate(-14deg) translate(10px, 8px);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 320ms ease;
  filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.72));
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
  transform: rotate(-11deg) translate(8px, 3px);
}

.ap-deck-envelope-seal {
  position: absolute;
  right: 17%;
  bottom: 24%;
  width: 62px;
  height: 62px;
  pointer-events: none;
  filter: drop-shadow(0 8px 14px rgba(24, 8, 5, 0.45));
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ap-deck-envelope-wrap:hover .ap-deck-envelope-seal {
  transform: scale(1.05) rotate(3deg);
}

@media (max-width: 520px) {
  .ap-deck-envelope-wrap {
    max-width: 184px;
    transform: rotate(-7deg);
    margin-bottom: -1.1rem;
  }

  .ap-deck-envelope-wrap:hover {
    transform: rotate(-5deg);
  }

  .ap-deck-envelope-seal {
    width: 50px;
    height: 50px;
  }
}

/* Physical 3D-Stacked Ivory & Gold Cotton Card Deck */
.ap-deck-stack-zone {
  position: relative;
  width: 100%;
  max-width: 286px;
  aspect-ratio: 268 / 326;
  margin-inline: auto;
  transform: rotate(4.5deg);
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 2;
}

.ap-deck-stack-zone:hover {
  transform: rotate(2.2deg) translateY(-2px);
}

@media (max-width: 520px) {
  .ap-deck-stack-zone {
    max-width: 274px;
    transform: rotate(1.5deg);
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

/* Active Top Interactive Cotton Card */
.ap-deck-top-card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background: linear-gradient(155deg, #fdf9f0 0%, #f6efe0 55%, #ece2cc 100%);
  color: #1f1a16;
  border: 1px solid rgba(184, 144, 72, 0.52);
  box-shadow:
    0 14px 30px -10px rgba(0, 0, 0, 0.46),
    inset 0 1px 0 rgba(255, 255, 255, 0.82),
    inset 0 -1px 0 rgba(160, 124, 62, 0.25);
  cursor: pointer;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.5rem 1.45rem 1.35rem;
  box-sizing: border-box;
  text-align: center;
  transition:
    transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 320ms ease,
    box-shadow 260ms ease;
  will-change: transform, opacity;
  outline: none;
}

.ap-deck-top-card:hover {
  box-shadow:
    0 18px 36px -10px rgba(0, 0, 0, 0.52),
    0 0 22px -6px rgba(217, 179, 114, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.ap-deck-top-card:focus-visible {
  box-shadow:
    0 0 0 2px #0b1210,
    0 0 0 4px #e4c17a,
    0 18px 36px -10px rgba(0, 0, 0, 0.56);
}

.ap-deck-top-card.is-dealing-next {
  transform: translate(54px, -16px) rotate(8.5deg) scale(0.97);
  opacity: 0;
}

.ap-deck-top-card.is-dealing-prev {
  transform: translate(-48px, -12px) rotate(-7deg) scale(0.97);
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
  color: #7c5c26;
  line-height: 1.3;
  padding-inline: 0.4rem;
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
  padding-block: 0.65rem;
}

.ap-deck-prompt-text {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-size: clamp(1.12rem, 2.2vw, 1.32rem);
  font-weight: 500;
  line-height: 1.34;
  letter-spacing: -0.008em;
  color: #1f1a15;
  margin: 0;
}

.ap-deck-footnote {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.73rem;
  line-height: 1.36;
  color: #675a49;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ap-deck-card-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.45rem;
  border-top: 1px solid rgba(176, 138, 70, 0.28);
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.71rem;
  color: #7a6030;
  font-variant-numeric: lining-nums tabular-nums;
}

.ap-deck-card-cue {
  font-weight: 600;
  color: #8c6324;
}

/* Controls bar underneath envelope & stack */
.ap-deck-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.55rem 0.75rem;
  width: 100%;
}

.ap-deck-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 38px;
  padding: 0.42rem 0.95rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.36);
  background: rgba(18, 28, 24, 0.86);
  color: #efe7d8;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.84rem;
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

.ap-deck-invite-link {
  appearance: none;
  border: none;
  background: transparent;
  min-height: 38px;
  padding: 0.35rem 0.45rem;
  color: #dfbe7e;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.84rem;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: rgba(217, 179, 114, 0.44);
  cursor: pointer;
  transition: color 160ms ease, text-decoration-color 160ms ease;
}

.ap-deck-invite-link:hover {
  color: #faf0d7;
  text-decoration-color: #f1d79d;
}

@media (prefers-reduced-motion: reduce) {
  .ap-deck-envelope-wrap,
  .ap-deck-envelope-wrap:hover,
  .ap-deck-envelope-seal,
  .ap-deck-stack-zone,
  .ap-deck-stack-zone:hover,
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
  const bridgeNote = describeBalanceBridge(loveNum, moneyNum, bridgeNum);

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
          footnote: `Shared personal center through ${aCenter.roman} ${aCenter.title}.`,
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
      footnote: `${outerA.title} paired with ${outerC.title} across your shared horizon.`,
    };
  })();

  return [
    {
      id: 'shared-season',
      sourceTag: `Shared Center ${centerEntry.roman} — ${union.unionTitle}`,
      prompt: 'What unspoken promise would make next season feel lighter for both of us?',
      footnote: `Rooted in ${centerEntry.roman} ${centerEntry.title}: ${centerEntry.keyword}.`,
    },
    {
      id: 'shared-center',
      sourceTag: `Union Reflection ${centerEntry.roman} — ${union.unionTitle}`,
      prompt: union.reflectionQuestion,
      footnote: union.communicationCue,
    },
    {
      id: 'karmic-tail',
      sourceTag: `Karmic Tail ${compatChart.karmicTail.key} — ${tail.title}`,
      prompt: tail.reflectionQuestion,
      footnote: `Shared practice: ${tail.firstPractice}`,
    },
    {
      id: 'love-money-bridge',
      sourceTag: `Love & Money Bridge ${bridgeEntry.roman} — ${bridgeEntry.title}`,
      prompt: `When ${loveEntry.keyword.toLowerCase()} meets ${moneyEntry.keyword.toLowerCase()}, what clear agreement keeps both tenderness and ease intact?`,
      footnote: bridgeNote.headline,
    },
    {
      id: 'partner-contrast',
      sourceTag: partnerContrastPrompt.tag,
      prompt: partnerContrastPrompt.prompt,
      footnote: partnerContrastPrompt.footnote,
    },
    {
      id: 'shared-stewardship',
      sourceTag: `Resource Flow ${moneyEntry.roman} — ${moneyEntry.title}`,
      prompt: `What one transparent ritual around shared time or money would bring calmer ease to this quarter?`,
      footnote: union.sharedMoneyStyle,
    },
    {
      id: 'evening-ritual',
      sourceTag: `Evening Ritual — ${union.unionTitle}`,
      prompt: union.dateNightPrompt,
      footnote: `Inspired by shared center ${centerEntry.roman} ${centerEntry.title} and talent ${talentEntry.roman}.`,
    },
    {
      id: 'long-horizon',
      sourceTag: `Spiritual Horizon ${purposeEntry.roman} — ${purposeEntry.title}`,
      prompt: `A year from tonight, what quiet habit rooted in ${purposeEntry.keyword.toLowerCase()} will we be most grateful we protected together?`,
      footnote: `Derived from Rule v1.0 Spiritual Synthesis ${purposeEntry.roman} ${purposeEntry.title}.`,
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [dealDir, setDealDir] = useState<'next' | 'prev' | null>(null);
  const timerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);

  const cards = useMemo(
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

  const chartSignature = `${compatChart.nodes.E.value}-${compatChart.karmicTail.key}-${compatChart.nodes.M.value}-${partnerALabel ?? ''}-${partnerBLabel ?? ''}`;

  useEffect(() => {
    setActiveIndex(0);
  }, [chartSignature]);

  useEffect(() => {
    ensureDeckStyles();
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const stepCard = (direction: 'next' | 'prev') => {
    if (dealDir !== null) return;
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
    timerRef.current = window.setTimeout(applyNext, 260);
  };

  const currentCard = cards[activeIndex] ?? cards[0];
  const centerRoman = getArcana(compatChart.nodes.E.value).roman;

  return (
    <div
      className={['ap-deck-root', className ?? ''].filter(Boolean).join(' ')}
      data-couple-deck="v3"
    >
      <div className="ap-deck-stage">
        {/* Left Tactile Artifact: Open Deckle-Edge Cotton Rag Heirloom Envelope + Crimson Wax Seal */}
        <div className="ap-deck-envelope-wrap">
          {onOpenInvite ? (
            <button
              type="button"
              className="ap-deck-envelope-btn"
              onClick={onOpenInvite}
              aria-label="Open sealed partner invitation studio"
            >
              <EnvelopeArtwork />
              <div className="ap-deck-envelope-seal">
                <WaxSealSvg size={62} variant="crimson" state="intact" monogram={centerRoman} />
              </div>
            </button>
          ) : (
            <div className="ap-deck-envelope-btn" style={{ cursor: 'default' }}>
              <EnvelopeArtwork />
              <div className="ap-deck-envelope-seal">
                <WaxSealSvg size={62} variant="crimson" state="intact" monogram={centerRoman} />
              </div>
            </div>
          )}
        </div>

        {/* Right Tactile Artifact: 3D-Stacked Ivory & Gold Couple Reflection Card Deck */}
        <div className="ap-deck-stack-zone">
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
              <g fill="none" stroke="#B68B40" strokeLinecap="round" strokeLinejoin="round">
                <rect x="10" y="10" width="248" height="306" rx="8" strokeWidth="1" strokeOpacity="0.72" />
                <rect x="14.5" y="14.5" width="239" height="297" rx="5" strokeWidth="0.55" strokeOpacity="0.48" />
                {/* Ornate corner scroll curls matching benchmark deck card */}
                <path d="M 15,34 C 23,34 26,28 26,23 C 31,23 36,21 38,15" strokeWidth="0.85" />
                <path d="M 253,34 C 245,34 242,28 242,23 C 237,23 232,21 230,15" strokeWidth="0.85" />
                <path d="M 15,292 C 23,292 26,298 26,303 C 31,303 36,305 38,311" strokeWidth="0.85" />
                <path d="M 253,292 C 245,292 242,298 242,303 C 237,303 232,305 230,311" strokeWidth="0.85" />
                {/* Top & bottom subtle filigree center star flourishes */}
                <path d="M 110,14.5 Q 134,22 158,14.5" strokeWidth="0.65" strokeOpacity="0.55" />
                <path d="M 110,311.5 Q 134,304 158,311.5" strokeWidth="0.65" strokeOpacity="0.55" />
              </g>
              <g fill="#B68B40" opacity="0.76">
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

      {/* Tactile Deck Action Controls */}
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
            className="ap-deck-invite-link"
            onClick={onOpenInvite}
          >
            Seal &amp; invite partner
          </button>
        )}
      </div>
    </div>
  );
}

/** Tactile handmade cotton rag open envelope with authentic deckle top flap & folded pocket shadows. */
function EnvelopeArtwork() {
  const uid = useId().replace(/:/g, '');
  const flapId = `ap-env-flap-${uid}`;
  const insideId = `ap-env-inside-${uid}`;
  const leftId = `ap-env-left-${uid}`;
  const bottomId = `ap-env-bottom-${uid}`;

  return (
    <svg
      viewBox="0 0 240 260"
      width="100%"
      height="100%"
      className="ap-deck-envelope-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={flapId} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#F6F0E3" />
          <stop offset="56%" stopColor="#EAE0CB" />
          <stop offset="100%" stopColor="#D7C9AF" />
        </linearGradient>
        <linearGradient id={insideId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#CFC0A4" />
          <stop offset="65%" stopColor="#E1D5BE" />
          <stop offset="100%" stopColor="#ECE3D0" />
        </linearGradient>
        <linearGradient id={leftId} x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" stopColor="#F4EDE0" />
          <stop offset="100%" stopColor="#E1D5BE" />
        </linearGradient>
        <linearGradient id={bottomId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#F7F1E4" />
          <stop offset="55%" stopColor="#ECE2CE" />
          <stop offset="100%" stopColor="#D8CAB0" />
        </linearGradient>
      </defs>

      {/* Open handmade organic deckle-edge upper flap */}
      <path
        d="M 18,108 L 36,90 L 42,83 L 58,68 L 64,61 L 82,44 L 91,34 L 103,22 C 108,18 113,18 118,15 C 123,13 128,17 134,19 C 140,21 146,28 153,35 L 166,48 L 176,59 L 194,77 L 204,89 L 222,108 Z"
        fill={`url(#${flapId})`}
        stroke="#C5B496"
        strokeWidth="0.9"
      />
      {/* Organic ragged deckle feather highlight along flap rim */}
      <path
        d="M 22,105 L 40,87 L 60,67 L 84,44 L 104,24 C 113,17 125,15 136,21 L 156,40 L 182,67 L 218,105"
        fill="none"
        stroke="#FFFDF7"
        strokeOpacity="0.68"
        strokeWidth="1.2"
      />

      {/* Inner envelope cavity */}
      <rect x="18" y="108" width="204" height="134" rx="2" fill={`url(#${insideId})`} />

      {/* Inner heirloom correspondence insert peeking subtly inside */}
      <rect
        x="30"
        y="96"
        width="180"
        height="76"
        rx="2"
        fill="#FAF6EC"
        stroke="#D4C5A8"
        strokeWidth="0.7"
      />
      <line x1="68" y1="112" x2="172" y2="112" stroke="#C4A66E" strokeOpacity="0.45" strokeWidth="0.8" />
      <line x1="84" y1="122" x2="156" y2="122" stroke="#C4A66E" strokeOpacity="0.34" strokeWidth="0.7" />

      {/* Left & Right Envelope Side Fold Flaps */}
      <polygon points="18,108 118,176 18,242" fill={`url(#${leftId})`} stroke="#C8B89A" strokeWidth="0.7" />
      <polygon points="222,108 122,176 222,242" fill="#E6DAC3" stroke="#C2B192" strokeWidth="0.7" />

      {/* Lower Front Triangular Envelope Pocket with Deckle Rim Shadow */}
      <path
        d="M 18,242 L 106,162 C 114,155 126,155 134,162 L 222,242 Z"
        fill={`url(#${bottomId})`}
        stroke="#C2B090"
        strokeWidth="0.85"
      />
      <path
        d="M 24,239 L 108,164 C 115,158 125,158 132,164 L 216,239"
        fill="none"
        stroke="#FFFBF0"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
    </svg>
  );
}
