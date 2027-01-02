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
  applySoulMirrorPaywall,
  buildSoulMirrorInputFromCharts,
  capTeaserWords,
  composeDeterministicSoulMirrorDossier,
  composeEmotionalMirrorPreview,
  getLocalizedLenses,
  normalizeSoulMirrorLocale,
  type SoulMirrorDossier,
  type SoulMirrorLens,
  type SoulMirrorLocale,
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
  locale?: SoulMirrorLocale;
}

type DossierStatus = 'idle' | 'loading' | 'ready';

function getGatedTeaser(body: string, teaser?: string): string {
  return capTeaserWords(teaser || body, 45);
}

interface CouplesUiCopy {
  eyebrow: string;
  heading: (a: string, b: string) => string;
  intro: string;
  privacyBadge: string;
  folioTag: string;
  ruleLabel: string;
  questionLabel: string;
  composingBtn: string;
  refreshBtn: string;
  composeBtn: string;
  copiedBtn: string;
  copyBtn: string;
  copyHeader: (lens: string) => string;
  copyQuestionPrefix: string;
  lensHeading: string;
  lensSub: string;
  lensGroupLabel: string;
  geometryHeading: string;
  geometrySub: string;
  privacyHeading: string;
  privacyBody: string;
  dossierHeading: string;
  aiEngineLabel: (model: string) => string;
  localEngineLabel: string;
  folioWord: string;
  promptLabel: string;
  lockedKicker: (roman: string) => string;
  lockedFallbackTitle: string;
  lockedBody: string;
  trustListLabel: string;
  trustSampleBtn: string;
  trustInstant: string;
  trustPricing: string;
  trustPrivacy: string;
  unlockCta: string;
  sampleCta: string;
  keepExploring: string;
}

const COUPLES_UI_COPY: Record<SoulMirrorLocale, CouplesUiCopy> = {
  en: {
    eyebrow: 'Personalized Soul-Mirror Editorial Synthesis',
    heading: (a, b) => `Your Free Emotional Mirror for ${a} & ${b}`,
    intro:
      'Instead of generic horoscope blurbs or a blank AI chat prompt, ArcanaPair weaves both partners’ Mask, Core, Love, and Shared Karmic Tail numbers into one intimate letterpress mirror — zero birth dates uploaded.',
    privacyBadge: 'Birth dates stay in your browser',
    folioTag: 'FOLIO I — FREE EMOTIONAL MIRROR',
    ruleLabel: 'Rule v1.1',
    questionLabel: 'The unspoken dinner-table question',
    composingBtn: 'Composing 5-Chapter Dossier...',
    refreshBtn: 'Refresh 5-Chapter Soul-Mirror Dossier',
    composeBtn: 'Compose 5-Chapter Soul-Mirror Dossier',
    copiedBtn: 'Mirror copied',
    copyBtn: 'Copy Mirror Excerpt',
    copyHeader: (l) => `ArcanaPair Soul-Mirror (${l})`,
    copyQuestionPrefix: 'Unspoken question:',
    lensHeading: 'Calibrate the Relationship Lens',
    lensSub: 'Choose the season you are actually living in so the mirror names the right tension.',
    lensGroupLabel: 'Relationship lens',
    geometryHeading: 'Exact Arcana Geometry Used',
    geometrySub: 'Every sentence traces directly to these verified Rule v1.1 integers:',
    privacyHeading: 'What you share when you compose',
    privacyBody:
      'The preview runs in your browser. To compose a dossier, we send derived Arcana numbers, tail codes, your relationship lens and target year to ArcanaPair, not names or birth dates. If enabled, an AI provider also processes these details.',
    dossierHeading: 'Five-Chapter Soul-Mirror Deep-Dive Dossier',
    aiEngineLabel: (model) => `Atelier AI Synthesis (${model})`,
    localEngineLabel: 'Local Atelier Synthesis / Rule v1.1',
    folioWord: 'FOLIO',
    promptLabel: 'Conversation prompt:',
    lockedKicker: (roman) => `Locked Folio ${roman}`,
    lockedFallbackTitle: 'Read All Five Folios + Printable A4 Couples Monograph',
    lockedBody:
      'Includes verbatim Partner A and Partner B repair openers, the home and money bridge, 2027 cadence notes, and the printable A4 Couples monograph.',
    trustListLabel: 'Edition details',
    trustSampleBtn: 'Read a real sample monograph before deciding',
    trustInstant: 'Unlock all 5 folios + printable A4 monograph right here after payment confirms.',
    trustPricing:
      'One-time $19.99 USD before tax (Personal $9.99 / Family up to 5 charts $29.99). No recurring subscription.',
    trustPrivacy:
      'Birth dates never leave your browser. Synthesis uses derived Rule v1.1 Arcana numbers only.',
    unlockCta: 'Review Couples Edition — $19.99 once',
    sampleCta: 'Inspect Sample Monograph',
    keepExploring: 'Keep exploring the free chart',
  },
  es: {
    eyebrow: 'Síntesis editorial Soul-Mirror de pareja',
    heading: (a, b) => `Tu espejo emocional gratis para ${a} y ${b}`,
    intro:
      'En lugar de horóscopos genéricos, ArcanaPair cruza la Máscara, el Centro, el Amor y la Cola Kármica compartida de ambos en una lectura directa — sin subir sus fechas de nacimiento.',
    privacyBadge: 'Sin registro — cálculo 100% en tu navegador',
    folioTag: 'FOLIO I — ESPEJO EMOCIONAL GRATIS',
    ruleLabel: 'Regla v1.1',
    questionLabel: 'La pregunta pendiente para conversar hoy',
    composingBtn: 'Redactando dossier de 5 capítulos...',
    refreshBtn: 'Actualizar dossier Soul-Mirror (5 capítulos)',
    composeBtn: 'Generar dossier Soul-Mirror (5 capítulos)',
    copiedBtn: 'Extracto copiado',
    copyBtn: 'Copiar resumen del espejo',
    copyHeader: (l) => `ArcanaPair Soul-Mirror (${l})`,
    copyQuestionPrefix: 'Pregunta para conversar:',
    lensHeading: 'Elige la lente de su relación',
    lensSub: 'Selecciona el momento que viven hoy para enfocar la lectura en la tensión real.',
    lensGroupLabel: 'Lente de relación',
    geometryHeading: 'Números exactos de Los 22 Arcanos Mayores',
    geometrySub: 'Cada párrafo nace solo de estos enteros verificados de la Regla v1.1:',
    privacyHeading: 'Qué se envía al generar el dossier',
    privacyBody:
      'La vista previa corre 100% en tu navegador. Al redactar el dossier de 5 capítulos, solo se envían números derivados de Arcanos, códigos de cola, lente, idioma y año objetivo — nunca nombres ni fechas de nacimiento.',
    dossierHeading: 'Dossier Soul-Mirror de pareja en 5 folios',
    aiEngineLabel: (model) => `Síntesis editorial IA (${model})`,
    localEngineLabel: 'Síntesis editorial local / Regla v1.1',
    folioWord: 'FOLIO',
    promptLabel: 'Pregunta para conversar:',
    lockedKicker: (roman) => `Folio ${roman} reservado`,
    lockedFallbackTitle: 'Abre los 5 folios completos + Informe PDF de Parejas',
    lockedBody:
      'Incluye frases textuales de reparación para Persona A y Persona B, el puente de hogar y Línea del Dinero, ritmo 2027 y el informe imprimible.',
    trustListLabel: 'Detalles de la edición',
    trustSampleBtn: 'Ver un informe de muestra real antes de decidir',
    trustInstant: 'Acceso inmediato a los 5 folios y al informe PDF imprimible al confirmar el pago.',
    trustPricing:
      'Pago único US$19.99 Parejas (US$9.99 Personal / US$29.99 Familia hasta 5 cartas), sin suscripción.',
    trustPrivacy:
      'Tus fechas nunca salen del navegador. La síntesis usa solo números derivados de la Regla v1.1.',
    unlockCta: 'Ver Edición Parejas — US$19.99 pago único',
    sampleCta: 'Ver informe de muestra',
    keepExploring: 'Seguir explorando la matriz gratis',
  },
  'pt-BR': {
    eyebrow: 'Síntese editorial Soul-Mirror do casal',
    heading: (a, b) => `Seu espelho emocional grátis para ${a} e ${b}`,
    intro:
      'Em vez de previsões genéricas, o ArcanaPair cruza Máscara, Centro, Linha do Amor e Cauda Cármica compartilhada dos dois em uma leitura clara — sem enviar datas de nascimento.',
    privacyBadge: 'Sem cadastro — cálculo 100% no seu navegador',
    folioTag: 'FÓLIO I — ESPELHO EMOCIONAL GRÁTIS',
    ruleLabel: 'Regra v1.1',
    questionLabel: 'A pergunta que merece conversa hoje',
    composingBtn: 'Preparando dossiê de 5 capítulos...',
    refreshBtn: 'Atualizar dossiê Soul-Mirror (5 capítulos)',
    composeBtn: 'Gerar dossiê Soul-Mirror (5 capítulos)',
    copiedBtn: 'Trecho copiado',
    copyBtn: 'Copiar trecho do espelho',
    copyHeader: (l) => `ArcanaPair Soul-Mirror (${l})`,
    copyQuestionPrefix: 'Pergunta para conversar:',
    lensHeading: 'Escolha a lente do relacionamento',
    lensSub: 'Marque a fase que vocês vivem agora para o espelho nomear o ponto certo.',
    lensGroupLabel: 'Lente do relacionamento',
    geometryHeading: 'Números exatos dos 22 Arcanos Maiores',
    geometrySub: 'Cada frase sai diretamente destes inteiros verificados pela Regra v1.1:',
    privacyHeading: 'O que é enviado ao gerar o dossiê',
    privacyBody:
      'A prévia roda 100% no seu navegador. Para montar o dossiê de 5 capítulos, enviamos apenas números derivados dos Arcanos, códigos de cauda, lente, idioma e ano de referência — nunca nomes nem datas de nascimento.',
    dossierHeading: 'Dossiê Soul-Mirror do casal em 5 fólios',
    aiEngineLabel: (model) => `Síntese editorial IA (${model})`,
    localEngineLabel: 'Síntese editorial local / Regra v1.1',
    folioWord: 'FÓLIO',
    promptLabel: 'Pergunta para conversar:',
    lockedKicker: (roman) => `Fólio ${roman} bloqueado`,
    lockedFallbackTitle: 'Abra os 5 fólios completos + Relatório PDF de Casal',
    lockedBody:
      'Inclui falas prontas de reparo para Pessoa A e Pessoa B, a ponte de casa e Linha do Dinheiro, ritmo de 2027 e relatório PDF completo para imprimir.',
    trustListLabel: 'Detalhes da edição',
    trustSampleBtn: 'Ver um relatório de exemplo real antes de decidir',
    trustInstant: 'Liberação imediata dos 5 fólios e do relatório PDF completo após a confirmação.',
    trustPricing:
      'Pagamento único US$ 19,99 Casal (US$ 9,99 Individual / US$ 29,99 Família até 5 mapas), sem assinatura.',
    trustPrivacy:
      'Suas datas nunca saem do navegador. A síntese usa somente números derivados da Regra v1.1.',
    unlockCta: 'Ver Edição Casal — US$ 19,99 pagamento único',
    sampleCta: 'Ver relatório de exemplo',
    keepExploring: 'Continuar explorando o mapa grátis',
  },
};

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
  locale = 'en',
}: SoulMirrorSectionProps) {
  const activeLocale = normalizeSoulMirrorLocale(locale);
  const ui = COUPLES_UI_COPY[activeLocale];
  const localizedLensList =
    activeLocale === 'es' || activeLocale === 'pt-BR' ? getLocalizedLenses(activeLocale) : null;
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
        activeLocale,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chartA, chartB, compatChart, sharedArcanaKey, lens, targetYear, activeLocale],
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
      ui.copyHeader(instantPreview.lensLabel),
      displayedHeadline,
      '',
      displayedMirrorParagraph,
      '',
      `${ui.copyQuestionPrefix} "${displayedQuestion}"`,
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
        credentials: unlockedCouples ? 'same-origin' : 'omit',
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
    const localFallback = applySoulMirrorPaywall(
      composeDeterministicSoulMirrorDossier(mirrorInput),
      unlockedCouples ? 'unlocked' : 'free-preview',
    );
    setDossier(result ?? localFallback);
    setDossierStatus('ready');
    setActiveChapterIdx(1);
  };

  const activeChapter = dossier?.chapters[activeChapterIdx] ?? null;
  const chapterIsGated = Boolean(
    activeChapter && (activeChapter.locked || (activeChapter.index >= 3 && !unlockedCouples)),
  );

  return (
    <section
      id="soul-mirror-atelier"
      className={`ap-soul-mirror${readingReady ? '' : ' no-print'}`}
      aria-labelledby={headingId}
    >
      <div className="ap-soul-mirror-head">
        <div className="ap-soul-mirror-head-copy">
          <span className="ap-act-eyebrow">{ui.eyebrow}</span>
          <h2 id={headingId}>
            {ui.heading(chartA.label, chartB.label)}
          </h2>
          <p>{ui.intro}</p>
        </div>

        <span className="ap-soul-mirror-badge">
          <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>{ui.privacyBadge}</span>
        </span>
      </div>

      <div className="ap-soul-mirror-grid">
        {/* Left: Warm Tactile Cotton-Rag Letterpress Folio */}
        <div className="ap-mirror-folio-frame">
          <article className="ap-mirror-sheet" aria-label={ui.folioTag}>
            <div className="ap-mirror-sheet-top">
              <span className="ap-mirror-folio-label">
                {ui.folioTag}
              </span>
              <span className="ap-mirror-folio-meta">
                {instantPreview.lensLabel} / {ui.ruleLabel}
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
                {ui.questionLabel}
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
                    ? ui.composingBtn
                    : dossier
                      ? ui.refreshBtn
                      : ui.composeBtn}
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
                    <span>{ui.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>{ui.copyBtn}</span>
                  </>
                )}
              </button>
            </div>
          </article>
        </div>

        {/* Relationship lens and data disclosure */}
        <aside className="ap-mirror-rail no-print" aria-label={ui.lensGroupLabel}>
          <div className="ap-mirror-rail-card">
            <h3 className="ap-mirror-rail-heading">{ui.lensHeading}</h3>
            <p className="ap-mirror-rail-sub">{ui.lensSub}</p>

            <div className="ap-lens-grid" role="radiogroup" aria-label={ui.lensGroupLabel}>
              {SOUL_MIRROR_LENSES.map((item, idx) => {
                const active = lens === item.id;
                const loc = localizedLensList?.[idx];
                const label = loc ? loc.label : item.label;
                const sub = loc
                  ? loc.subtitle
                  : item.shortLabel === 'Romantic'
                    ? 'Safety & candor'
                    : item.shortLabel === 'Long-Term'
                      ? 'Home & shared weight'
                      : item.shortLabel === 'New Spark'
                        ? 'Pacing & early cues'
                        : 'Craft & money flow';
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
                    <strong>{label}</strong>
                    <span>{sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ap-mirror-rail-card">
            <h3 className="ap-mirror-rail-heading">{ui.geometryHeading}</h3>
            <p className="ap-mirror-rail-sub" style={{ marginBottom: '0.35rem' }}>
              {ui.geometrySub}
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
              <strong>{ui.privacyHeading}</strong>
              <p>{ui.privacyBody}</p>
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
            <h3>{ui.dossierHeading}</h3>
            <span className="ap-mirror-engine-tag">
              <Sparkles size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>
                {dossier.meta.engine === 'llm-atelier'
                  ? ui.aiEngineLabel(dossier.meta.model)
                  : ui.localEngineLabel}
              </span>
            </span>
          </div>

          <div className="ap-mirror-tabs" role="tablist" aria-label={ui.dossierHeading}>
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
                    <span>{ui.folioWord} {chapter.folioRoman}</span>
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
            aria-label={`${ui.folioWord} ${activeChapter.folioRoman}: ${activeChapter.title}`}
          >
            <div className="ap-mirror-chapter-head">
              <div>
                <span className="ap-mirror-chapter-ribbon">
                  {ui.folioWord} {activeChapter.folioRoman} — {activeChapter.arcanaRibbon}
                </span>
                <h4>{activeChapter.title}</h4>
                <p className="ap-mirror-chapter-subtitle">{activeChapter.subtitle}</p>
              </div>
            </div>

            <p className="ap-mirror-chapter-body">
              {chapterIsGated
                ? getGatedTeaser(activeChapter.body, activeChapter.teaser)
                : activeChapter.body}
            </p>

            {!chapterIsGated && (activeChapter.partnerAVoice || activeChapter.partnerBVoice) && (
              <div className="ap-mirror-voices-grid">
                {activeChapter.partnerAVoice && (
                  <div className="ap-mirror-voice-card is-partner-a">
                    {activeChapter.partnerAVoice}
                  </div>
                )}
                {activeChapter.partnerBVoice && (
                  <div className="ap-mirror-voice-card is-partner-b">
                    {activeChapter.partnerBVoice}
                  </div>
                )}
              </div>
            )}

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
                  <strong>{ui.promptLabel}</strong> {activeChapter.dinnerPrompt}
                </span>
              </div>
            )}

            {chapterIsGated && (
              <div className="ap-mirror-unlock-bar no-print">
                <div className="ap-mirror-locked-veil">
                  <span className="ap-mirror-locked-kicker">
                    <Lock size={12} strokeWidth={2} aria-hidden="true" />
                    <span>{ui.lockedKicker(activeChapter.folioRoman)}</span>
                  </span>
                  <strong>
                    {activeChapter.cliffhangerLabel || ui.lockedFallbackTitle}
                  </strong>
                  <p>{ui.lockedBody}</p>
                </div>

                <ul className="ap-mirror-trust-list" aria-label={ui.trustListLabel}>
                  <li>
                    <button
                      type="button"
                      className="ap-mirror-inline-link"
                      onClick={onOpenSample}
                    >
                      {ui.trustSampleBtn}
                    </button>
                  </li>
                  <li>{ui.trustInstant}</li>
                  <li>{ui.trustPricing}</li>
                  <li>{ui.trustPrivacy}</li>
                </ul>

                <div className="ap-mirror-unlock-actions">
                  <button
                    type="button"
                    className="ap-btn ap-btn-wax"
                    onClick={onUnlockCouples}
                  >
                    <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>{ui.unlockCta}</span>
                  </button>
                  <button
                    type="button"
                    className="ap-btn ap-btn-brass"
                    onClick={onOpenSample}
                  >
                    <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span>{ui.sampleCta}</span>
                  </button>
                  <button
                    type="button"
                    className="ap-mirror-escape-btn"
                    onClick={() => {
                      playSwitchDetent();
                      setActiveChapterIdx(0);
                    }}
                  >
                    {ui.keepExploring}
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
