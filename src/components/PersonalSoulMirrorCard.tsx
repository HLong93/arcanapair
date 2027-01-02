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
import type { MatrixChart } from '../types/matrix';
import { getArcana } from '../data/arcana';
import {
  SOUL_MIRROR_LENSES,
  applySoulMirrorPaywall,
  buildPersonalSoulMirrorInputFromChart,
  capTeaserWords,
  composeDeterministicPersonalDossier,
  composePersonalMirrorPreview,
  type SoulMirrorDossier,
  type SoulMirrorLens,
} from '../lib/soulMirrorEngine';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { trackTelemetryEvent } from '../lib/telemetry';
import { WaxSealSvg } from './WaxSealSvg';
import '../styles/soul-mirror.css';

export interface PersonalSoulMirrorCardProps {
  chart: MatrixChart;
  targetYear: 2026 | 2027;
  readingReady: boolean;
  unlockedPersonal: boolean;
  onUnlockPersonal: () => void;
  onOpenSample: () => void;
}

type DossierStatus = 'idle' | 'loading' | 'ready';

export function PersonalSoulMirrorCard({
  chart,
  targetYear,
  readingReady,
  unlockedPersonal,
  onUnlockPersonal,
  onOpenSample,
}: PersonalSoulMirrorCardProps) {
  const headingId = useId();
  const dossierPanelId = useId();
  const [lens, setLens] = useState<SoulMirrorLens>('romantic');
  const [copied, setCopied] = useState(false);
  const [dossierStatus, setDossierStatus] = useState<DossierStatus>('idle');
  const [dossier, setDossier] = useState<SoulMirrorDossier | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const lensRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chapterTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const requestId = useRef(0);

  const personalInput = useMemo(
    () => buildPersonalSoulMirrorInputFromChart(chart, lens, targetYear),
    [chart, lens, targetYear],
  );

  const instantPreview = useMemo(
    () => composePersonalMirrorPreview(personalInput),
    [personalInput],
  );

  useLayoutEffect(() => {
    setDossier(null);
    setDossierStatus('idle');
    setActiveChapterIdx(0);
    return () => {
      requestId.current += 1;
    };
  }, [personalInput, readingReady]);

  const coreEntry = getArcana(chart.nodes.E.value);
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
    const count = dossier?.chapters.length ?? 4;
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
      `ArcanaPair Solo Soul-Mirror (${instantPreview.lensLabel})`,
      displayedHeadline,
      '',
      displayedMirrorParagraph,
      '',
      `Quiet self-question: "${displayedQuestion}"`,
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
      mode: 'personal',
      lens,
      core: personalInput.self.e,
      target_year: targetYear,
    });

    try {
      const response = await fetch('/api/soul-mirror', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: unlockedPersonal ? 'same-origin' : 'omit',
        body: JSON.stringify(personalInput),
      });
      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && contentType.includes('application/json')) {
        const payload = (await response.json()) as {
          ok?: boolean;
          dossier?: SoulMirrorDossier;
        };
        if (payload?.ok && payload.dossier?.meta?.mode === 'personal') {
          result = payload.dossier;
        }
      }
    } catch {
      // Fall back cleanly to local deterministic dossier when offline or in static preview.
    }

    if (id !== requestId.current) return;
    const localFallback = applySoulMirrorPaywall(
      composeDeterministicPersonalDossier(personalInput),
      unlockedPersonal ? 'unlocked' : 'free-preview',
    );
    setDossier(result ?? localFallback);
    setDossierStatus('ready');
    setActiveChapterIdx(0);
  };

  const activeChapter = dossier?.chapters[activeChapterIdx] ?? null;
  const chapterIsGated = Boolean(
    activeChapter && (activeChapter.locked || (activeChapter.index >= 2 && !unlockedPersonal)),
  );

  return (
    <section
      id="personal-soul-mirror"
      className={`ap-soul-mirror ap-soul-mirror-personal${readingReady ? '' : ' no-print'}`}
      aria-labelledby={headingId}
      style={{ marginTop: '1.6rem' }}
    >
      <div className="ap-soul-mirror-head">
        <div className="ap-soul-mirror-head-copy">
          <span className="ap-act-eyebrow">Solo Soul-Mirror Editorial Reading</span>
          <h3 id={headingId} className="ap-soul-mirror-subheading">
            Mask vs. Private Core — Your Free Personal Soul-Mirror
          </h3>
          <p>
            Read how strangers meet your Outer Mask ({getArcana(chart.nodes.A.value).roman}) versus
            what your private center ({coreEntry.roman}) quietly needs. Zero birth dates leave your
            browser.
          </p>
        </div>

        <span className="ap-soul-mirror-badge">
          <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>Birth dates stay in your browser</span>
        </span>
      </div>

      <div className="ap-soul-mirror-grid">
        <div className="ap-mirror-folio-frame">
          <article className="ap-mirror-sheet" aria-label="Free solo Soul-Mirror emotional preview">
            <div className="ap-mirror-sheet-top">
              <span className="ap-mirror-folio-label">
                SOLO FOLIO I — FREE EMOTIONAL MIRROR
              </span>
              <span className="ap-mirror-folio-meta">
                {instantPreview.lensLabel} / Rule v1.1
              </span>
            </div>

            <div className="ap-mirror-crest-head">
              <WaxSealSvg size={48} variant="crimson" monogram={coreEntry.roman} />
              <div className="ap-mirror-crest-titles">
                <span className="ap-mirror-kicker-line">{instantPreview.subhead}</span>
                <h4 className="ap-mirror-title">{displayedHeadline}</h4>
              </div>
            </div>

            <p className="ap-mirror-prose" data-personal-soul-mirror-paragraph>
              {displayedMirrorParagraph}
            </p>

            <div className="ap-mirror-question-box">
              <span className="ap-mirror-question-label">
                One quiet question for tonight
              </span>
              <p className="ap-mirror-question-text">“{displayedQuestion}”</p>
            </div>

            <div className="ap-mirror-sheet-actions no-print">
              <button
                type="button"
                className="ap-btn ap-btn-wax"
                data-personal-soul-mirror-generate
                disabled={!readingReady || dossierStatus === 'loading'}
                onClick={handleComposeDossier}
              >
                <Feather size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>
                  {dossierStatus === 'loading'
                    ? 'Composing 4-Folio Personal Mirror...'
                    : dossier
                      ? 'Refresh 4-Folio Personal Soul-Mirror'
                      : 'Compose 4-Folio Personal Soul-Mirror'}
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

        <aside className="ap-mirror-rail no-print" aria-label="Solo Soul-Mirror lens and privacy controls">
          <div className="ap-mirror-rail-card">
            <h4 className="ap-mirror-rail-heading">Choose Your Focus Lens</h4>
            <p className="ap-mirror-rail-sub">
              Aim the reading at the chapter of life asking for honesty right now.
            </p>

            <div className="ap-lens-grid" role="radiogroup" aria-label="Personal reflection lens">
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
                    <span>
                      {item.shortLabel === 'Romantic'
                        ? 'Affection & trust'
                        : item.shortLabel === 'Long-Term'
                          ? 'Daily boundaries'
                          : item.shortLabel === 'New Spark'
                            ? 'Early pacing'
                            : 'Focus & money'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ap-mirror-rail-card">
            <h4 className="ap-mirror-rail-heading">Exact Arcana Geometry Used</h4>
            <p className="ap-mirror-rail-sub" style={{ marginBottom: '0.35rem' }}>
              Every line traces to these Rule v1.1 integers only:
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
              <strong>Zero birth dates sent</strong>
              <p>
                Only derived Arcana numbers, tail codes, lens, and target year are used when you
                compose a dossier — never your name or birthday.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {dossier && activeChapter && (
        <div
          className="ap-mirror-dossier-drawer"
          data-personal-soul-mirror-dossier
          aria-live="polite"
        >
          <div className="ap-mirror-dossier-bar">
            <h4>Four-Folio Personal Soul-Mirror Dossier</h4>
            <span className="ap-mirror-engine-tag">
              <Sparkles size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>
                {dossier.meta.engine === 'llm-atelier'
                  ? `Atelier AI Synthesis (${dossier.meta.model})`
                  : 'Local Atelier Synthesis / Rule v1.1'}
              </span>
            </span>
          </div>

          <div className="ap-mirror-tabs is-four" role="tablist" aria-label="Personal Soul-Mirror folios">
            {dossier.chapters.map((chapter, idx) => {
              const isActive = idx === activeChapterIdx;
              const isLockedPreview = chapter.locked || (chapter.index >= 2 && !unlockedPersonal);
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
              {chapterIsGated
                ? capTeaserWords(activeChapter.teaser || activeChapter.body, 45)
                : activeChapter.body}
            </p>

            {!chapterIsGated && activeChapter.dinnerPrompt && (
              <div className="ap-mirror-prompt-strip">
                <MessageSquareQuote
                  size={18}
                  color="#204a3f"
                  strokeWidth={1.8}
                  style={{ flexShrink: 0, marginTop: '0.1rem' }}
                  aria-hidden="true"
                />
                <span>
                  <strong>Reflection prompt:</strong> {activeChapter.dinnerPrompt}
                </span>
              </div>
            )}

            {chapterIsGated && (
              <div className="ap-mirror-unlock-bar no-print">
                <div className="ap-mirror-locked-veil">
                  <span className="ap-mirror-locked-kicker">
                    <Lock size={12} strokeWidth={2} aria-hidden="true" />
                    <span>Locked Folio {activeChapter.folioRoman}</span>
                  </span>
                  <strong>
                    {activeChapter.cliffhangerLabel ||
                      'Unlock All Four Personal Folios + Printable A4 Monograph'}
                  </strong>
                  <p>
                    Read your Love Node attachment reflex, Karmic Tail blind spot, Money Channel K
                    rhythm, and {targetYear} 10-minute weekly reset inside the Personal Folio.
                  </p>
                </div>

                <ul className="ap-mirror-trust-list" aria-label="Personal Folio details">
                  <li>
                    <button
                      type="button"
                      className="ap-mirror-inline-link"
                      onClick={onOpenSample}
                    >
                      Read a real sample monograph before deciding
                    </button>
                  </li>
                  <li>
                    Unlock all 4 personal folios + printable A4 monograph right here after payment
                    confirms.
                  </li>
                  <li>
                    One-time $9.99 USD before tax (Couples $19.99 / Family up to 5 charts $29.99).
                    No recurring subscription.
                  </li>
                  <li>
                    Birth dates never leave your browser. Synthesis uses derived Rule v1.1 Arcana
                    numbers only.
                  </li>
                </ul>

                <div className="ap-mirror-unlock-actions">
                  <button
                    type="button"
                    className="ap-btn ap-btn-wax"
                    onClick={onUnlockPersonal}
                  >
                    <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Review Personal Folio — $9.99 once</span>
                  </button>
                  <button
                    type="button"
                    className="ap-btn ap-btn-brass"
                    onClick={onOpenSample}
                  >
                    <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>Inspect Sample Monograph</span>
                  </button>
                  <button
                    type="button"
                    className="ap-mirror-escape-btn"
                    onClick={() => {
                      playSwitchDetent();
                      setActiveChapterIdx(0);
                    }}
                  >
                    Keep exploring the free chart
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
