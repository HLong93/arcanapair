import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Feather,
  Lock,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { getArcana } from '../data/arcana';
import {
  SOUL_MIRROR_LENSES,
  buildSoulMirrorInputFromCharts,
  composeDeterministicSoulMirrorDossier,
  composeEmotionalMirrorPreview,
  type SoulMirrorDossier,
  type SoulMirrorLens,
} from '../lib/soulMirrorEngine';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { trackTelemetryEvent } from '../lib/telemetry';
import { WaxSealSvg } from './WaxSealSvg';
import '../styles/soul-mirror.css';

export interface SoulMirrorSectionProps {
  chartA: MatrixChart;
  chartB: MatrixChart;
  compatChart: MatrixChart;
  sharedArcanaNumbers: ArcanaNumber[];
  targetYear: 2026 | 2027;
  readingReady: boolean;
  unlockedCouples: boolean;
  onUnlockCouples: () => void;
  onOpenSample: () => void;
}

type DossierStatus = 'idle' | 'loading' | 'ready';

function trimToSentence(text: string, maxChars = 260): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('— '));
  if (lastPeriod > 120) return `${slice.slice(0, lastPeriod + 1).trim()}`;
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 120 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\s]+$/, '')}...`;
}

export function SoulMirrorSection({
  chartA,
  chartB,
  compatChart,
  sharedArcanaNumbers,
  targetYear,
  readingReady,
  unlockedCouples,
  onUnlockCouples,
  onOpenSample,
}: SoulMirrorSectionProps) {
  const headingId = useId();
  const dossierPanelId = useId();
  const [lens, setLens] = useState<SoulMirrorLens>('romantic');
  const [copied, setCopied] = useState(false);
  const [dossierStatus, setDossierStatus] = useState<DossierStatus>('idle');
  const [dossier, setDossier] = useState<SoulMirrorDossier | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const lensRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chapterTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const sharedArcanaKey = sharedArcanaNumbers.join(',');

  const mirrorInput = useMemo(
    () =>
      buildSoulMirrorInputFromCharts(
        chartA,
        chartB,
        compatChart,
        sharedArcanaNumbers,
        lens,
        targetYear,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chartA, chartB, compatChart, sharedArcanaKey, lens, targetYear],
  );

  const instantPreview = useMemo(
    () => composeEmotionalMirrorPreview(mirrorInput),
    [mirrorInput],
  );

  // Invalidate pending work before paint, even for A → B → A or unmount.
  const requestId = useRef(0);
  useLayoutEffect(() => {
    setDossier(null);
    setDossierStatus('idle');
    setActiveChapterIdx(0);
    return () => { requestId.current += 1; };
  }, [mirrorInput, readingReady]);

  const sharedCore = getArcana(compatChart.nodes.E.value);
  const displayedMirrorParagraph = dossier?.emotionalMirror ?? instantPreview.paragraph;
  const displayedHeadline = dossier?.headline ?? instantPreview.headline;
  const displayedQuestion = dossier?.unspokenQuestion ?? instantPreview.unspokenQuestion;

  const handleLensKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = SOUL_MIRROR_LENSES.length;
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
    playSwitchDetent();
    setLens(SOUL_MIRROR_LENSES[nextIndex].id);
    lensRefs.current[nextIndex]?.focus();
  };

  const handleChapterKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = 5;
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
    playSwitchDetent();
    setActiveChapterIdx(nextIndex);
    chapterTabRefs.current[nextIndex]?.focus();
  };

  const handleCopyMirror = async () => {
    const excerpt = [
      `ArcanaPair Soul-Mirror (${instantPreview.lensLabel})`,
      displayedHeadline,
      '',
      displayedMirrorParagraph,
      '',
      `Unspoken question: "${displayedQuestion}"`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(excerpt);
      setCopied(true);
      playSwitchDetent();
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleComposeDossier = async () => {
    if (!readingReady || dossierStatus === 'loading') return;
    const id = ++requestId.current;
    let result: SoulMirrorDossier | undefined;
    playPlateReveal();
    setDossierStatus('loading');
    trackTelemetryEvent('soul_mirror_generate', {
      lens,
      shared_center: mirrorInput.shared.e,
      target_year: targetYear,
    });

    try {
      const response = await fetch('/api/soul-mirror', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify(mirrorInput),
      });
      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && contentType.includes('application/json')) {
        const payload = (await response.json()) as {
          ok?: boolean;
          dossier?: SoulMirrorDossier;
        };
        if (payload?.ok) result = payload.dossier;
      }
    } catch {
      // Fall back cleanly to local deterministic dossier when offline or in static preview.
    }

    if (id !== requestId.current) return;
    setDossier(result ?? composeDeterministicSoulMirrorDossier(mirrorInput));
    setDossierStatus('ready');
    setActiveChapterIdx(1);
  };

  const activeChapter = dossier?.chapters[activeChapterIdx] ?? null;
  const chapterIsGated = Boolean(activeChapter && activeChapter.index >= 3 && !unlockedCouples);

  return (
    <section
      id="soul-mirror-atelier"
      className={`ap-soul-mirror${readingReady ? '' : ' no-print'}`}
      aria-labelledby={headingId}
    >
      <div className="ap-soul-mirror-head">
        <div className="ap-soul-mirror-head-copy">
          <span className="ap-act-eyebrow">Personalized Soul-Mirror Editorial Synthesis</span>
          <h2 id={headingId}>
            Your Free Emotional Mirror for {chartA.label} &amp; {chartB.label}
          </h2>
          <p>
            Instead of generic horoscope blurbs or a blank AI chat prompt, ArcanaPair weaves both
            partners’ Mask, Core, Love, and Shared Karmic Tail numbers into one intimate letterpress
            mirror — zero birth dates uploaded.
          </p>
        </div>

        <span className="ap-soul-mirror-badge">
          <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>Birth dates stay in your browser</span>
        </span>
      </div>

      <div className="ap-soul-mirror-grid">
        {/* Left: Warm Tactile Cotton-Rag Letterpress Folio */}
        <div className="ap-mirror-folio-frame">
          <article className="ap-mirror-sheet" aria-label="Free one-paragraph Soul-Mirror emotional preview">
            <div className="ap-mirror-sheet-top">
              <span className="ap-mirror-folio-label">
                FOLIO I — FREE EMOTIONAL MIRROR
              </span>
              <span className="ap-mirror-folio-meta">
                {instantPreview.lensLabel} / Rule v1.1
              </span>
            </div>

            <div className="ap-mirror-crest-head">
              <WaxSealSvg size={50} variant="crimson" monogram={sharedCore.roman} />
              <div className="ap-mirror-crest-titles">
                <span className="ap-mirror-kicker-line">{instantPreview.subhead}</span>
                <h3 className="ap-mirror-title">{displayedHeadline}</h3>
              </div>
            </div>

            <p className="ap-mirror-prose" data-soul-mirror-paragraph>
              {displayedMirrorParagraph}
            </p>

            <div className="ap-mirror-question-box">
              <span className="ap-mirror-question-label">
                The unspoken dinner-table question
              </span>
              <p className="ap-mirror-question-text">“{displayedQuestion}”</p>
            </div>

            <div className="ap-mirror-sheet-actions no-print">
              <button
                type="button"
                className="ap-btn ap-btn-wax"
                data-soul-mirror-generate
                disabled={!readingReady || dossierStatus === 'loading'}
                onClick={handleComposeDossier}
              >
                <Feather size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>
                  {dossierStatus === 'loading'
                    ? 'Composing 5-Chapter Dossier...'
                    : dossier
                      ? 'Refresh 5-Chapter Soul-Mirror Dossier'
                      : 'Compose 5-Chapter Soul-Mirror Dossier'}
                </span>
              </button>

              <button
                type="button"
                className="ap-mirror-copy-btn"
                onClick={handleCopyMirror}
              >
                {copied ? (
                  <>
                    <Check size={15} strokeWidth={2.1} aria-hidden="true" />
                    <span>Mirror copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Copy Mirror Excerpt</span>
                  </>
                )}
              </button>
            </div>
          </article>
        </div>

        {/* Relationship lens and data disclosure */}
        <aside className="ap-mirror-rail no-print" aria-label="Soul-Mirror lens and privacy controls">
          <div className="ap-mirror-rail-card">
            <h3 className="ap-mirror-rail-heading">Calibrate the Relationship Lens</h3>
            <p className="ap-mirror-rail-sub">
              Choose the season you are actually living in so the mirror names the right tension.
            </p>

            <div className="ap-lens-grid" role="radiogroup" aria-label="Relationship lens">
              {SOUL_MIRROR_LENSES.map((item, idx) => {
                const active = lens === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      lensRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    tabIndex={active ? 0 : -1}
                    aria-checked={active}
                    className={active ? 'ap-lens-option is-active' : 'ap-lens-option'}
                    onKeyDown={(event) => handleLensKeyDown(event, idx)}
                    onClick={() => {
                      playSwitchDetent();
                      setLens(item.id);
                    }}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.shortLabel === 'Romantic' ? 'Safety & candor' : item.shortLabel === 'Long-Term' ? 'Home & shared weight' : item.shortLabel === 'New Spark' ? 'Pacing & early cues' : 'Craft & money flow'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ap-mirror-rail-card">
            <h3 className="ap-mirror-rail-heading">Exact Arcana Geometry Used</h3>
            <p className="ap-mirror-rail-sub" style={{ marginBottom: '0.35rem' }}>
              Every sentence traces directly to these verified Rule v1.1 integers:
            </p>
            <div className="ap-mirror-signature-list">
              {instantPreview.signatureTokens.map((token) => (
                <span key={token} className="ap-mirror-sig-pill">
                  {token}
                </span>
              ))}
            </div>
          </div>

          <div className="ap-mirror-privacy-box">
            <ShieldCheck
              size={18}
              color="var(--emerald-glow)"
              strokeWidth={1.85}
              style={{ flexShrink: 0, marginTop: '0.1rem' }}
              aria-hidden="true"
            />
            <div>
              <strong>What you share when you compose</strong>
              <p>
                The preview runs in your browser. To compose a dossier, we send derived Arcana numbers,
                tail codes, your relationship lens and target year to ArcanaPair, not names or birth dates.
                If enabled, an AI provider also processes these details.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Expanded 5-Chapter Structured Soul-Mirror Dossier Reader */}
      {dossier && activeChapter && (
        <div
          className="ap-mirror-dossier-drawer"
          data-soul-mirror-dossier
          aria-live="polite"
        >
          <div className="ap-mirror-dossier-bar">
            <h3>Five-Chapter Soul-Mirror Deep-Dive Dossier</h3>
            <span className="ap-mirror-engine-tag">
              <Sparkles size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>
                {dossier.meta.engine === 'llm-atelier'
                  ? `Atelier AI Synthesis (${dossier.meta.model})`
                  : 'Local Atelier Synthesis / Rule v1.1'}
              </span>
            </span>
          </div>

          <div className="ap-mirror-tabs" role="tablist" aria-label="Soul-Mirror dossier chapters">
            {dossier.chapters.map((chapter, idx) => {
              const isActive = idx === activeChapterIdx;
              const isLockedPreview = chapter.index >= 3 && !unlockedCouples;
              return (
                <button
                  key={chapter.slug}
                  ref={(el) => {
                    chapterTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isActive}
                  aria-controls={dossierPanelId}
                  className={isActive ? 'ap-mirror-tab is-active' : 'ap-mirror-tab'}
                  onKeyDown={(event) => handleChapterKeyDown(event, idx)}
                  onClick={() => {
                    playSwitchDetent();
                    setActiveChapterIdx(idx);
                  }}
                >
                  <span className="ap-mirror-tab-folio">
                    <span>FOLIO {chapter.folioRoman}</span>
                    {isLockedPreview && <Lock size={11} strokeWidth={2} aria-hidden="true" />}
                  </span>
                  <span className="ap-mirror-tab-name">{chapter.title}</span>
                </button>
              );
            })}
          </div>

          <article
            id={dossierPanelId}
            role="tabpanel"
            className="ap-mirror-chapter-panel"
            aria-label={`Folio ${activeChapter.folioRoman}: ${activeChapter.title}`}
          >
            <div className="ap-mirror-chapter-head">
              <div>
                <span className="ap-mirror-chapter-ribbon">
                  FOLIO {activeChapter.folioRoman} — {activeChapter.arcanaRibbon}
                </span>
                <h4>{activeChapter.title}</h4>
                <p className="ap-mirror-chapter-subtitle">{activeChapter.subtitle}</p>
              </div>
            </div>

            <p className="ap-mirror-chapter-body">
              {chapterIsGated ? trimToSentence(activeChapter.body, 380) : activeChapter.body}
            </p>

            {(activeChapter.partnerAVoice || activeChapter.partnerBVoice) && (
              <div className="ap-mirror-voices-grid">
                {activeChapter.partnerAVoice && (
                  <div className="ap-mirror-voice-card is-partner-a">
                    {activeChapter.partnerAVoice}
                  </div>
                )}
                {activeChapter.partnerBVoice && !chapterIsGated && (
                  <div className="ap-mirror-voice-card is-partner-b">
                    {activeChapter.partnerBVoice}
                  </div>
                )}
                {activeChapter.partnerBVoice && chapterIsGated && (
                  <div className="ap-mirror-voice-card is-partner-b">
                    Partner B’s paired repair line and shared home-rhythm workbook unlock inside the
                    full Couples Edition monograph.
                  </div>
                )}
              </div>
            )}

            <div className="ap-mirror-prompt-strip">
              <MessageSquareQuote
                size={18}
                color="#204a3f"
                strokeWidth={1.8}
                style={{ flexShrink: 0, marginTop: '0.1rem' }}
                aria-hidden="true"
              />
              <span>
                <strong>Conversation prompt:</strong> {activeChapter.dinnerPrompt}
              </span>
            </div>

            {chapterIsGated && (
              <div className="ap-mirror-unlock-bar no-print">
                <div className="ap-mirror-unlock-copy">
                  <strong>Read All Five Folios + Printable A4 Couples Monograph</strong>
                  <p>
                    Unlock the complete Couples Edition ($19.99 once — includes two 12-chapter
                    personal folios, all five synastry chapters, and the printable 21-day workbook).
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <button
                    type="button"
                    className="ap-btn ap-btn-wax"
                    onClick={onUnlockCouples}
                  >
                    <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Unlock Couples Edition — $19.99</span>
                  </button>
                  <button
                    type="button"
                    className="ap-btn ap-btn-brass"
                    onClick={onOpenSample}
                  >
                    <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Inspect Sample Monograph</span>
                  </button>
                </div>
              </div>
            )}
          </article>

          <p className="ap-mirror-closing">{dossier.closingNote}</p>
        </div>
      )}
    </section>
  );
}
