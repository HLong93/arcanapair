import { useEffect, useId, useState } from 'react';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playBookOpen } from '../lib/atelierAudio';
import type { MatrixChart } from '../types/matrix';
import { ArcanaSigil } from './ArcanaSigils';

export interface InteractiveBookPreviewProps {
  chart: MatrixChart;
  onOpenSample?: () => void;
  className?: string;
}

const BOOK_STYLE_ID = 'ap-v4-book-preview-styles';

const BOOK_CSS = `
.ap-book-root {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  width: 100%;
  perspective: 1400px;
}

/* Closed 3D Hardcover Cloth-and-Gold Monograph */
.ap-book-closed-btn {
  appearance: none;
  border: none;
  background: transparent;
  padding: 0.6rem;
  cursor: pointer;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 0.95rem;
  color: inherit;
  outline: none;
}

.ap-book-closed-btn:focus-visible .ap-book-volume {
  box-shadow:
    0 0 0 2px #070d0b,
    0 0 0 4px #e5c47f,
    0 34px 66px -14px rgba(0, 0, 0, 0.85);
}

.ap-book-volume {
  position: relative;
  width: 224px;
  height: 304px;
  transform-style: preserve-3d;
  transform: rotateY(-18deg) rotateX(4deg);
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms ease;
  border-radius: 3px 10px 10px 3px;
  box-shadow:
    -14px 26px 46px -10px rgba(0, 0, 0, 0.84),
    -4px 10px 22px -6px rgba(0, 0, 0, 0.66),
    0 0 36px -10px rgba(217, 179, 114, 0.2);
}

.ap-book-closed-btn:hover .ap-book-volume {
  transform: rotateY(-10deg) rotateX(2deg) translateY(-6px);
  box-shadow:
    -18px 34px 62px -12px rgba(0, 0, 0, 0.88),
    -4px 12px 26px -6px rgba(0, 0, 0, 0.68),
    0 0 44px -8px rgba(217, 179, 114, 0.32);
}

/* Layered cream cotton page block peeking behind right & bottom edges */
.ap-book-page-block {
  position: absolute;
  top: 5px;
  bottom: 5px;
  right: -11px;
  width: 14px;
  border-radius: 0 4px 4px 0;
  background: repeating-linear-gradient(
    90deg,
    #efe5d1 0px,
    #e2d4b8 1.5px,
    #cbb894 2.5px
  );
  border-top: 1px solid rgba(186, 148, 82, 0.55);
  border-bottom: 1px solid rgba(140, 108, 54, 0.6);
  border-right: 1px solid rgba(178, 142, 78, 0.65);
  box-shadow: inset 3px 0 6px rgba(28, 18, 8, 0.36);
}

.ap-book-back-board {
  position: absolute;
  inset: 2px -13px -5px 6px;
  border-radius: 3px 9px 9px 4px;
  background: #08110e;
  border: 1px solid rgba(217, 179, 114, 0.25);
  z-index: -1;
}

/* Buckram Linen Hardcover Face */
.ap-book-cover {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 3px 10px 10px 3px;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(255, 248, 228, 0.016) 0px,
      rgba(255, 248, 228, 0.016) 1px,
      transparent 1px,
      transparent 3px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255, 248, 228, 0.014) 0px,
      rgba(255, 248, 228, 0.014) 1px,
      transparent 1px,
      transparent 3px
    ),
    linear-gradient(148deg, #172a23 0%, #0e1c17 52%, #08100d 100%);
  border: 1px solid rgba(217, 179, 114, 0.44);
  box-shadow:
    inset 0 1px 0 rgba(255, 244, 214, 0.2),
    inset -2px 0 8px rgba(0, 0, 0, 0.42);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 1.35rem 1.25rem 1.25rem 1.85rem;
  box-sizing: border-box;
  overflow: hidden;
  transform-origin: left center;
}

/* Sculpted cloth spine ridge & gilded raised bands */
.ap-book-spine {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 22px;
  background: linear-gradient(
    90deg,
    #060d0b 0%,
    #192d25 32%,
    #0d1915 74%,
    rgba(0, 0, 0, 0.55) 100%
  );
  border-right: 1px solid rgba(217, 179, 114, 0.24);
}

.ap-book-spine-band {
  position: absolute;
  left: 2px;
  right: 2px;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(226, 191, 124, 0.65), transparent);
}

.ap-book-cover-frame {
  position: absolute;
  inset: 10px 10px 10px 28px;
  border: 1px solid rgba(217, 179, 114, 0.34);
  border-radius: 3px;
  pointer-events: none;
}

.ap-book-cover-frame::before {
  content: '';
  position: absolute;
  inset: 3px;
  border: 1px solid rgba(217, 179, 114, 0.16);
  border-radius: 2px;
}

.ap-book-cover-top {
  position: relative;
  z-index: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
}

.ap-book-cover-brand {
  font-family: var(--font-lapidary, 'Cinzel', 'Cormorant Garamond', Georgia, serif);
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #f0d79e;
  text-transform: uppercase;
}

.ap-book-cover-sub {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.84rem;
  color: rgba(232, 212, 170, 0.78);
}

.ap-book-cover-emblem {
  position: relative;
  z-index: 1;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  border: 1px solid rgba(217, 179, 114, 0.34);
  background: radial-gradient(circle, rgba(217, 179, 114, 0.12) 0%, rgba(10, 18, 15, 0.5) 74%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ap-book-cover-bottom {
  position: relative;
  z-index: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.ap-book-cover-arcana {
  font-family: var(--font-lapidary, 'Cinzel', 'Cormorant Garamond', Georgia, serif);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.09em;
  color: #e6c684;
}

.ap-book-cover-meta {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.68rem;
  color: rgba(212, 198, 174, 0.72);
  font-variant-numeric: lining-nums tabular-nums;
}

.ap-book-caption {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.92rem;
  color: #d6ba84;
  transition: color 180ms ease;
}

.ap-book-closed-btn:hover .ap-book-caption {
  color: #f4dfb0;
}

/* Open 2-Page Cotton-Rag Specimen Spread */
.ap-book-spread-shell {
  width: 100%;
  max-width: 580px;
  padding: 8px;
  border-radius: 10px;
  background: linear-gradient(145deg, #152620 0%, #0b1512 100%);
  border: 1px solid rgba(217, 179, 114, 0.42);
  box-shadow:
    0 32px 68px -14px rgba(0, 0, 0, 0.86),
    0 0 36px -10px rgba(217, 179, 114, 0.22);
  transform-origin: center center;
  animation: apBookSwingOpen 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes apBookSwingOpen {
  0% {
    opacity: 0.4;
    transform: rotateY(-38deg) scale(0.92);
  }
  100% {
    opacity: 1;
    transform: rotateY(0deg) scale(1);
  }
}

.ap-book-spread-pages {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-radius: 5px;
  background: linear-gradient(90deg, #ede4d0 0%, #f4eddd 44%, #dfd2b7 49.5%, #d6c6a6 50.5%, #f5eee0 56%, #ebe1cc 100%);
  color: #1f1914;
  border: 1px solid rgba(154, 118, 52, 0.4);
  overflow: hidden;
}

@media (max-width: 540px) {
  .ap-book-spread-pages {
    grid-template-columns: 1fr;
    background: linear-gradient(180deg, #f3ecdc 0%, #eae0cb 100%);
  }
}

.ap-book-page {
  position: relative;
  padding: 1.25rem 1.2rem 1.1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.65rem;
  min-height: 296px;
}

.ap-book-page-left {
  border-right: 1px solid rgba(128, 96, 42, 0.22);
  align-items: center;
  text-align: center;
}

@media (max-width: 540px) {
  .ap-book-page {
    min-height: auto;
  }

  .ap-book-page-left {
    border-right: none;
    border-bottom: 1px solid rgba(128, 96, 42, 0.22);
  }
}

.ap-book-folio-head {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.8rem;
  color: #7c5c26;
  width: 100%;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid rgba(154, 118, 52, 0.24);
}

.ap-book-left-title {
  font-family: var(--font-lapidary, 'Cinzel', 'Cormorant Garamond', Georgia, serif);
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #4f350f;
  margin: 0;
}

.ap-book-left-sub {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.94rem;
  color: #5b4d3c;
  margin: 0;
}

.ap-book-left-sig {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.72rem;
  color: #71614c;
  font-variant-numeric: lining-nums tabular-nums;
}

.ap-book-right-section {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.ap-book-right-label {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.67rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: #7c581e;
}

.ap-book-right-heading {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-size: 1.02rem;
  font-weight: 600;
  color: #211a14;
  line-height: 1.2;
}

.ap-book-right-copy {
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.77rem;
  line-height: 1.42;
  color: #41372c;
  margin: 0;
}

.ap-book-right-quote {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.88rem;
  line-height: 1.35;
  color: #654819;
  padding-left: 0.65rem;
  border-left: 2px solid rgba(156, 114, 46, 0.5);
  margin: 0;
}

.ap-book-spread-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(154, 118, 52, 0.24);
}

.ap-book-link-btn {
  appearance: none;
  border: none;
  background: transparent;
  padding: 0.25rem 0;
  min-height: 36px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.78rem;
  font-weight: 600;
  color: #7c471b;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.ap-book-link-btn:hover {
  color: #261b12;
}

.ap-book-close-cover-btn {
  appearance: none;
  border: 1px solid rgba(140, 102, 40, 0.45);
  background: rgba(156, 114, 46, 0.12);
  color: #553911;
  border-radius: 999px;
  padding: 0.3rem 0.78rem;
  min-height: 36px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease;
}

.ap-book-close-cover-btn:hover {
  background: rgba(156, 114, 46, 0.24);
}

@media (prefers-reduced-motion: reduce) {
  .ap-book-volume,
  .ap-book-closed-btn:hover .ap-book-volume,
  .ap-book-spread-shell {
    transition: none;
    animation: none;
  }
}
`;

function ensureBookStyles(): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(BOOK_STYLE_ID)) {
    const style = document.createElement('style');
    style.id = BOOK_STYLE_ID;
    style.textContent = BOOK_CSS;
    document.head.appendChild(style);
  }
}

if (typeof document !== 'undefined') {
  ensureBookStyles();
}

function MiniBrassOctagram({ chart }: { chart: MatrixChart }) {
  const uid = useId().replace(/:/g, '');
  const brassId = `ap-mini-oct-brass-${uid}`;
  return (
    <svg
      viewBox="0 0 132 132"
      width="118"
      height="118"
      role="img"
      aria-label={`Rule v1.0 miniature octagram with core ${chart.nodes.E.value}`}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={brassId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C581E" />
          <stop offset="50%" stopColor="#B68A3E" />
          <stop offset="100%" stopColor="#6B4A17" />
        </linearGradient>
      </defs>
      <circle cx="66" cy="66" r="56" fill="none" stroke={`url(#${brassId})`} strokeWidth="1.2" />
      <circle cx="66" cy="66" r="49" fill="none" stroke="#9B7534" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.7" />
      <polygon points="66,18 114,66 66,114 18,66" fill="none" stroke={`url(#${brassId})`} strokeWidth="1.25" />
      <rect x="32" y="32" width="68" height="68" fill="none" stroke="#8C672A" strokeWidth="1" opacity="0.85" />
      <line x1="18" y1="66" x2="114" y2="66" stroke="#9A7435" strokeWidth="0.65" opacity="0.55" />
      <line x1="66" y1="18" x2="66" y2="114" stroke="#9A7435" strokeWidth="0.65" opacity="0.55" />

      {/* Outer vertex medallions A/B/C/D */}
      {(
        [
          [18, 66, chart.nodes.A.value],
          [66, 18, chart.nodes.B.value],
          [114, 66, chart.nodes.C.value],
          [66, 114, chart.nodes.D.value],
        ] as const
      ).map(([x, y, val], idx) => (
        <g key={idx}>
          <circle cx={x} cy={y} r="9.5" fill="#F4ECDA" stroke={`url(#${brassId})`} strokeWidth="1.15" />
          <text
            x={x}
            y={y + 0.5}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#4E3510"
            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
            fontSize="8.8"
            fontWeight="600"
          >
            {val}
          </text>
        </g>
      ))}

      {/* Core Center E medallion */}
      <circle cx="66" cy="66" r="14.5" fill="#182722" stroke={`url(#${brassId})`} strokeWidth="1.6" />
      <text
        x="66"
        y="66.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#F2DDA7"
        fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
        fontSize="12"
        fontWeight="600"
      >
        {chart.nodes.E.value}
      </text>
    </svg>
  );
}

export function InteractiveBookPreview({
  chart,
  onOpenSample,
  className,
}: InteractiveBookPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    ensureBookStyles();
  }, []);

  const coreNum = chart.nodes.E.value;
  const coreEntry = getArcana(coreNum);
  const unionEntry = chart.kind === 'compatibility' ? COMPATIBILITY_DATA[coreNum] : null;
  const displayTitle = unionEntry ? unionEntry.unionTitle : coreEntry.title;
  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );
  const dateSig =
    chart.kind === 'compatibility'
      ? chart.label
      : chart.birthDateSummary ?? chart.label;

  const firstTailSentence =
    (tail.corePattern.match(/[^.!?]+[.!?]+/)?.[0] ?? tail.corePattern).trim();

  const toggleBook = () => {
    playBookOpen();
    setIsOpen((prev) => !prev);
  };

  return (
    <div
      className={['ap-book-root', className ?? ''].filter(Boolean).join(' ')}
      data-book-open={isOpen ? 'true' : 'false'}
    >
      {!isOpen ? (
        <button
          type="button"
          className="ap-book-closed-btn"
          onClick={toggleBook}
          aria-expanded={false}
          aria-label={`Open ArcanaPair Monograph hardcover preview for ${coreEntry.roman} ${displayTitle}`}
        >
          <div className="ap-book-volume">
            <div className="ap-book-back-board" aria-hidden="true" />
            <div className="ap-book-page-block" aria-hidden="true" />
            <div className="ap-book-cover">
              <div className="ap-book-spine" aria-hidden="true">
                <span className="ap-book-spine-band" style={{ top: '42px' }} />
                <span className="ap-book-spine-band" style={{ top: '148px' }} />
                <span className="ap-book-spine-band" style={{ bottom: '42px' }} />
              </div>
              <div className="ap-book-cover-frame" aria-hidden="true" />

              <div className="ap-book-cover-top">
                <span className="ap-book-cover-brand">ArcanaPair</span>
                <span className="ap-book-cover-sub">Archival Monograph</span>
              </div>

              <div className="ap-book-cover-emblem">
                <ArcanaSigil number={coreNum} size={86} tone="brass" decorative />
              </div>

              <div className="ap-book-cover-bottom">
                <span className="ap-book-cover-arcana">
                  {coreEntry.roman} — {displayTitle}
                </span>
                <span className="ap-book-cover-meta">Rule v1.0 — {dateSig}</span>
              </div>
            </div>
          </div>

          <span className="ap-book-caption">Click book to open specimen spread</span>
        </button>
      ) : (
        <div className="ap-book-spread-shell" role="region" aria-label="Open ArcanaPair Monograph Specimen Spread">
          <div className="ap-book-spread-pages">
            {/* Left Page: Engraved Octagram Frontispiece */}
            <div className="ap-book-page ap-book-page-left">
              <div className="ap-book-folio-head">Plate I — Live Specimen</div>
              <MiniBrassOctagram chart={chart} />
              <div>
                <h3 className="ap-book-left-title">
                  {coreEntry.roman} — {displayTitle}
                </h3>
                <p className="ap-book-left-sub">{coreEntry.keyword}</p>
              </div>
              <span className="ap-book-left-sig">Rule v1.0 — {dateSig}</span>
            </div>

            {/* Right Page: Live Karmic Tail, Love & Money Bridge & Reflection */}
            <div className="ap-book-page">
              <div className="ap-book-folio-head">Plate II — Synthesis Notes</div>

              <div className="ap-book-right-section">
                <span className="ap-book-right-label">
                  Karmic Tail {chart.karmicTail.key}
                </span>
                <span className="ap-book-right-heading">{tail.title}</span>
                <p className="ap-book-right-copy">{firstTailSentence}</p>
              </div>

              <div className="ap-book-right-section">
                <span className="ap-book-right-label">Love &amp; Money Bridge</span>
                <p className="ap-book-right-copy">
                  Love {chart.nodes.L.value} meets Money {chart.nodes.K.value} across hinge{' '}
                  {chart.nodes.M.value} ({getArcana(chart.nodes.M.value).title}).
                </p>
              </div>

              <blockquote className="ap-book-right-quote">
                “{unionEntry ? unionEntry.reflectionQuestion : coreEntry.reflectionPrompt}”
              </blockquote>

              <div className="ap-book-spread-actions">
                {onOpenSample && (
                  <button
                    type="button"
                    className="ap-book-link-btn"
                    onClick={onOpenSample}
                  >
                    Read full 8-page sample
                  </button>
                )}
                <button
                  type="button"
                  className="ap-book-close-cover-btn"
                  onClick={toggleBook}
                >
                  Close cover
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
