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

export interface PersonalSoulMirrorCardProps {
  chart: MatrixChart;
  targetYear: 2026 | 2027;
  readingReady: boolean;
  unlockedPersonal: boolean;
  onUnlockPersonal: () => void;
  onOpenSample: () => void;
  locale?: SoulMirrorLocale;
}

type DossierStatus = 'idle' | 'loading' | 'ready';

interface PersonalUiCopy {
  eyebrow: string;
  heading: string;
  intro: (maskRoman: string, coreRoman: string) => string;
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
  lockedBody: (year: number) => string;
  trustListLabel: string;
  trustSampleBtn: string;
  trustInstant: string;
  trustPricing: string;
  trustPrivacy: string;
  unlockCta: string;
  sampleCta: string;
  keepExploring: string;
}

const PERSONAL_UI_COPY: Record<SoulMirrorLocale, PersonalUiCopy> = {
  en: {
    eyebrow: 'Solo Soul-Mirror Editorial Reading',
    heading: 'Mask vs. Private Core — Your Free Personal Soul-Mirror',
    intro: (maskRoman, coreRoman) =>
      `Read how strangers meet your Outer Mask (${maskRoman}) versus what your private center (${coreRoman}) quietly needs. Zero birth dates leave your browser.`,
    privacyBadge: 'Birth dates stay in your browser',
    folioTag: 'SOLO FOLIO I — FREE EMOTIONAL MIRROR',
    ruleLabel: 'Rule v1.1',
    questionLabel: 'One quiet question for tonight',
    composingBtn: 'Composing 4-Folio Personal Mirror...',
    refreshBtn: 'Refresh 4-Folio Personal Soul-Mirror',
    composeBtn: 'Compose 4-Folio Personal Soul-Mirror',
    copiedBtn: 'Mirror copied',
    copyBtn: 'Copy Mirror Excerpt',
    copyHeader: (l) => `ArcanaPair Solo Soul-Mirror (${l})`,
    copyQuestionPrefix: 'Quiet self-question:',
    lensHeading: 'Choose Your Focus Lens',
    lensSub: 'Aim the reading at the chapter of life asking for honesty right now.',
    lensGroupLabel: 'Personal reflection lens',
    geometryHeading: 'Exact Arcana Geometry Used',
    geometrySub: 'Every line traces to these Rule v1.1 integers only:',
    privacyHeading: 'Zero birth dates sent',
    privacyBody:
      'Only derived Arcana numbers, tail codes, lens, and target year are used when you compose a dossier — never your name or birthday.',
    dossierHeading: 'Four-Folio Personal Soul-Mirror Dossier',
    aiEngineLabel: (model) => `Atelier AI Synthesis (${model})`,
    localEngineLabel: 'Local Atelier Synthesis / Rule v1.1',
    folioWord: 'FOLIO',
    promptLabel: 'Reflection prompt:',
    lockedKicker: (roman) => `Locked Folio ${roman}`,
    lockedFallbackTitle: 'Unlock All Four Personal Folios + Printable A4 Monograph',
    lockedBody: (year) =>
      `Read your Love Node attachment reflex, Karmic Tail blind spot, Money Channel K rhythm, and ${year} 10-minute weekly reset inside the Personal Folio.`,
    trustListLabel: 'Personal Folio details',
    trustSampleBtn: 'Read a real sample monograph before deciding',
    trustInstant:
      'Unlock all 4 personal folios + printable A4 monograph right here after payment confirms.',
    trustPricing:
      'One-time $9.99 USD before tax (Couples $19.99 / Family up to 5 charts $29.99). No recurring subscription.',
    trustPrivacy:
      'Birth dates never leave your browser. Synthesis uses derived Rule v1.1 Arcana numbers only.',
    unlockCta: 'Review Personal Folio — $9.99 once',
    sampleCta: 'Inspect Sample Monograph',
    keepExploring: 'Keep exploring the free chart',
  },
  es: {
    eyebrow: 'Lectura editorial Soul-Mirror individual',
    heading: 'Máscara externa vs. centro privado — Tu espejo personal gratis',
    intro: (maskRoman, coreRoman) =>
      `Descubre cómo perciben tu Máscara externa (${maskRoman}) frente a lo que tu centro privado (${coreRoman}) pide en silencio. Tu fecha nunca sale del navegador.`,
    privacyBadge: 'Sin registro — cálculo 100% en tu navegador',
    folioTag: 'FOLIO INDIVIDUAL I — ESPEJO EMOCIONAL GRATIS',
    ruleLabel: 'Regla v1.1',
    questionLabel: 'Una pregunta directa para esta noche',
    composingBtn: 'Redactando espejo personal en 4 folios...',
    refreshBtn: 'Actualizar espejo personal (4 folios)',
    composeBtn: 'Generar espejo personal (4 folios)',
    copiedBtn: 'Extracto copiado',
    copyBtn: 'Copiar resumen del espejo',
    copyHeader: (l) => `ArcanaPair Espejo Personal (${l})`,
    copyQuestionPrefix: 'Pregunta de reflexión:',
    lensHeading: 'Elige tu lente de enfoque',
    lensSub: 'Orienta la lectura al área que hoy pide claridad y honestidad.',
    lensGroupLabel: 'Lente personal',
    geometryHeading: 'Números exactos de Los 22 Arcanos Mayores',
    geometrySub: 'Cada frase nace únicamente de estos enteros de la Regla v1.1:',
    privacyHeading: 'Nunca enviamos tu fecha de nacimiento',
    privacyBody:
      'Al redactar el dossier solo se usan números derivados de Arcanos, códigos de cola, lente, idioma y año objetivo — jamás tu nombre ni tu fecha.',
    dossierHeading: 'Dossier personal Soul-Mirror en 4 folios',
    aiEngineLabel: (model) => `Síntesis editorial IA (${model})`,
    localEngineLabel: 'Síntesis editorial local / Regla v1.1',
    folioWord: 'FOLIO',
    promptLabel: 'Pregunta de reflexión:',
    lockedKicker: (roman) => `Folio ${roman} reservado`,
    lockedFallbackTitle: 'Desbloquea los 4 folios personales + Informe PDF completo',
    lockedBody: (year) =>
      `Lee tu reflejo en la Línea del Amor, el punto ciego de tu Cola Kármica, el ritmo de tu Línea del Dinero K y tu reinicio semanal de 10 minutos para ${year}.`,
    trustListLabel: 'Detalles de la edición Personal',
    trustSampleBtn: 'Ver un informe de muestra real antes de decidir',
    trustInstant: 'Acceso inmediato a los 4 folios personales y al informe PDF imprimible.',
    trustPricing:
      'Pago único US$9.99 Personal (US$19.99 Parejas / US$29.99 Familia hasta 5 cartas), sin suscripción.',
    trustPrivacy:
      'Tu fecha nunca sale de tu navegador. Solo se procesan números derivados de la Regla v1.1.',
    unlockCta: 'Ver Edición Personal — US$9.99 pago único',
    sampleCta: 'Ver informe de muestra',
    keepExploring: 'Seguir explorando mi matriz gratis',
  },
  'pt-BR': {
    eyebrow: 'Leitura editorial Soul-Mirror individual',
    heading: 'Máscara externa vs. centro íntimo — Seu espelho pessoal grátis',
    intro: (maskRoman, coreRoman) =>
      `Veja como as pessoas leem sua Máscara externa (${maskRoman}) frente ao que seu centro íntimo (${coreRoman}) precisa de verdade. Sua data nunca sai do navegador.`,
    privacyBadge: 'Sem cadastro — cálculo 100% no seu navegador',
    folioTag: 'FÓLIO INDIVIDUAL I — ESPELHO EMOCIONAL GRÁTIS',
    ruleLabel: 'Regra v1.1',
    questionLabel: 'Uma pergunta direta para hoje',
    composingBtn: 'Preparando espelho pessoal em 4 fólios...',
    refreshBtn: 'Atualizar espelho pessoal (4 fólios)',
    composeBtn: 'Gerar espelho pessoal (4 fólios)',
    copiedBtn: 'Trecho copiado',
    copyBtn: 'Copiar trecho do espelho',
    copyHeader: (l) => `ArcanaPair Espelho Individual (${l})`,
    copyQuestionPrefix: 'Pergunta de reflexão:',
    lensHeading: 'Escolha sua lente de foco',
    lensSub: 'Direcione a leitura para a área da vida que pede mais clareza agora.',
    lensGroupLabel: 'Lente individual',
    geometryHeading: 'Números exatos dos 22 Arcanos Maiores',
    geometrySub: 'Cada linha nasce apenas destes inteiros da Regra v1.1:',
    privacyHeading: 'Zero datas de nascimento enviadas',
    privacyBody:
      'Ao gerar o dossiê, enviamos apenas números derivados dos Arcanos, códigos de cauda, lente, idioma e ano de referência — nunca seu nome nem sua data.',
    dossierHeading: 'Dossiê individual Soul-Mirror em 4 fólios',
    aiEngineLabel: (model) => `Síntese editorial IA (${model})`,
    localEngineLabel: 'Síntese editorial local / Regra v1.1',
    folioWord: 'FÓLIO',
    promptLabel: 'Pergunta de reflexão:',
    lockedKicker: (roman) => `Fólio ${roman} bloqueado`,
    lockedFallbackTitle: 'Desbloqueie os 4 fólios individuais + Relatório PDF completo',
    lockedBody: (year) =>
      `Leia seu reflexo na Linha do Amor, o ponto cego da sua Cauda Cármica, o ritmo da sua Linha do Dinheiro K e seu ajuste semanal de 10 minutos para ${year}.`,
    trustListLabel: 'Detalhes da edição Individual',
    trustSampleBtn: 'Ver um relatório de exemplo real antes de decidir',
    trustInstant: 'Acesso imediato aos 4 fólios individuais e ao relatório PDF completo.',
    trustPricing:
      'Pagamento único US$ 9,99 Individual (US$ 19,99 Casal / US$ 29,99 Família até 5 mapas), sem assinatura.',
    trustPrivacy:
      'Sua data nunca sai do navegador. A síntese usa apenas números derivados da Regra v1.1.',
    unlockCta: 'Ver Edição Individual — US$ 9,99 pagamento único',
    sampleCta: 'Ver relatório de exemplo',
    keepExploring: 'Continuar explorando meu mapa grátis',
  },
};

export function PersonalSoulMirrorCard({
  chart,
  targetYear,
  readingReady,
  unlockedPersonal,
  onUnlockPersonal,
  onOpenSample,
  locale = 'en',
}: PersonalSoulMirrorCardProps) {
  const activeLocale = normalizeSoulMirrorLocale(locale);
  const ui = PERSONAL_UI_COPY[activeLocale];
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
  const requestId = useRef(0);

  const personalInput = useMemo(
    () => buildPersonalSoulMirrorInputFromChart(chart, lens, targetYear, activeLocale),
    [chart, lens, targetYear, activeLocale],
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
          <span className="ap-act-eyebrow">{ui.eyebrow}</span>
          <h3 id={headingId} className="ap-soul-mirror-subheading">
            {ui.heading}
          </h3>
          <p>{ui.intro(getArcana(chart.nodes.A.value).roman, coreEntry.roman)}</p>
        </div>

        <span className="ap-soul-mirror-badge">
          <ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>{ui.privacyBadge}</span>
        </span>
      </div>

      <div className="ap-soul-mirror-grid">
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
                {ui.questionLabel}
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

        <aside className="ap-mirror-rail no-print" aria-label={ui.lensGroupLabel}>
          <div className="ap-mirror-rail-card">
            <h4 className="ap-mirror-rail-heading">{ui.lensHeading}</h4>
            <p className="ap-mirror-rail-sub">{ui.lensSub}</p>

            <div className="ap-lens-grid" role="radiogroup" aria-label={ui.lensGroupLabel}>
              {SOUL_MIRROR_LENSES.map((item, idx) => {
                const active = lens === item.id;
                const loc = localizedLensList?.[idx];
                const label = loc ? loc.label : item.label;
                const sub = loc
                  ? loc.personalSubtitle
                  : item.shortLabel === 'Romantic'
                    ? 'Affection & trust'
                    : item.shortLabel === 'Long-Term'
                      ? 'Daily boundaries'
                      : item.shortLabel === 'New Spark'
                        ? 'Early pacing'
                        : 'Focus & money';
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
            <h4 className="ap-mirror-rail-heading">{ui.geometryHeading}</h4>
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

      {dossier && activeChapter && (
        <div
          className="ap-mirror-dossier-drawer"
          data-personal-soul-mirror-dossier
          aria-live="polite"
        >
          <div className="ap-mirror-dossier-bar">
            <h4>{ui.dossierHeading}</h4>
            <span className="ap-mirror-engine-tag">
              <Sparkles size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>
                {dossier.meta.engine === 'llm-atelier'
                  ? ui.aiEngineLabel(dossier.meta.model)
                  : ui.localEngineLabel}
              </span>
            </span>
          </div>

          <div className="ap-mirror-tabs is-four" role="tablist" aria-label={ui.dossierHeading}>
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
                  <p>{ui.lockedBody(targetYear)}</p>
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
                    onClick={onUnlockPersonal}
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
