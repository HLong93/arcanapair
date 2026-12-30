import { useId, useState } from 'react';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { describeKarmicTail } from '../data/karmicTails';
import { playBookOpen } from '../lib/atelierAudio';
import type { MatrixChart } from '../types/matrix';
import { ArcanaSigil } from './ArcanaSigils';
import '../styles/book-preview.css';

export interface InteractiveBookPreviewProps {
  chart: MatrixChart;
  onOpenSample?: () => void;
  className?: string;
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
      aria-label={`Rule v1.1 miniature octagram with core ${chart.nodes.E.value}`}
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
                <span className="ap-book-cover-meta">Rule v1.1 — {dateSig}</span>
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
              <span className="ap-book-left-sig">Rule v1.1 — {dateSig}</span>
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
                    Read unedited sample monograph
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
