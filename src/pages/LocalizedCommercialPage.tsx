import { useMemo, useState } from 'react';
import { Check, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { CheckoutDialog } from '../components/CheckoutDialog';
import { BrandMark } from '../components/Header';
import { FooterLanguages, LanguageLinks, LocaleHint } from '../components/LanguageLinks';
import { PersonalSoulMirrorCard } from '../components/PersonalSoulMirrorCard';
import { SoulMirrorSection } from '../components/SoulMirrorSection';
import { describeLocalizedKarmicTail, getLocalizedArcana } from '../../edge/data/arcanaI18n';
import { COMMERCIAL_PAGE_SPECS } from '../i18n/commercialPages';
import { decodeTail } from '../lib/karmicDecoder';
import type { FolioDraft } from '../lib/folio';
import {
  computeCompatibilityFromCharts,
  computePersonalYear,
  computeSoloMatrix,
  parseBirthDateIso,
} from '../lib/matrix';
import { computeMoneyLineReading, decodeMoneyLineIso, MONEY_LINE_PRESETS } from '../lib/moneyLine';
import {
  homePaths,
  localizedSubpageClusters,
  type LocalizedSubpageKind,
  type LocalizedSubpagePath,
  type Wave1RouteLang,
} from '../lib/routes';
import { synthesizePairDossier } from '../lib/synthesis';
import type { CheckoutSku } from '../types/matrix';
import '../styles/landings.css';
import '../styles/localized-commercial.css';

export interface LocalizedCommercialPageProps {
  path: LocalizedSubpagePath;
}

function isoToFields(iso: string, label: string) {
  const [year = '1993', month = '05', day = '14'] = iso.split('-');
  return { name: label, year, month, day };
}

function PricingStrip({
  locale,
  onSelectSku,
}: {
  locale: 'es' | 'pt-BR';
  onSelectSku: (sku: CheckoutSku) => void;
}) {
  const isEs = locale === 'es';
  const tiers: Array<{
    sku: CheckoutSku;
    title: string;
    price: string;
    note: string;
    cta: string;
    featured?: boolean;
  }> = isEs
    ? [
        {
          sku: 'personal',
          title: 'Personal',
          price: 'US$9.99',
          note: 'Pago único en USD, sin suscripción. 12 capítulos, 39 nodos, Cola Kármica, Línea del Dinero y PDF imprimible.',
          cta: 'Ver Personal — US$9.99',
        },
        {
          sku: 'couples',
          title: 'Parejas',
          price: 'US$19.99',
          note: 'Pago único en USD, sin suscripción. Incluye 2 informes personales + matriz de pareja y guiones de diálogo.',
          cta: 'Ver Parejas — US$19.99',
          featured: true,
        },
        {
          sku: 'family',
          title: 'Familia',
          price: 'US$29.99',
          note: 'Pago único en USD, sin suscripción. Hasta 5 cartas en tu bóveda local con Personal, Parejas y Matriz Infantil.',
          cta: 'Ver Familia — US$29.99',
        },
      ]
    : [
        {
          sku: 'personal',
          title: 'Individual',
          price: 'US$ 9,99',
          note: 'Pagamento único em dólar, sem assinatura. 12 capítulos, 39 nós, Cauda Cármica, Linha do Dinheiro e PDF.',
          cta: 'Ver Individual — US$ 9,99',
        },
        {
          sku: 'couples',
          title: 'Casal',
          price: 'US$ 19,99',
          note: 'Pagamento único em dólar, sem assinatura. Inclui 2 relatórios individuais + matriz do casal e roteiros de conversa.',
          cta: 'Ver Casal — US$ 19,99',
          featured: true,
        },
        {
          sku: 'family',
          title: 'Família',
          price: 'US$ 29,99',
          note: 'Pagamento único em dólar, sem assinatura. Até 5 mapas no cofre local com Individual, Casal e Matriz Infantil.',
          cta: 'Ver Família — US$ 29,99',
        },
      ];

  return (
    <section className="ap-local-section">
      <h2>
        {isEs
          ? 'Informes PDF completos (pago único)'
          : 'Relatórios PDF completos (pagamento único)'}
      </h2>
      <div>
        <p>
          {isEs
            ? 'La calculadora y las muestras son gratuitas. Si quieres el informe digital completo, paga una sola vez en dólares estadounidenses, sin renovación automática y con política de reembolso de 7 días.'
            : 'A calculadora e as amostras são grátis. Se quiser o relatório digital completo, o pagamento é único em dólar, sem assinatura mensal e com garantia de reembolso de 7 dias.'}
        </p>
        <div className="ap-w1-pricing-grid">
          {tiers.map((tier) => (
            <div
              key={tier.sku}
              className={tier.featured ? 'ap-w1-tier-card is-featured' : 'ap-w1-tier-card'}
            >
              <strong>{tier.title}</strong>
              <span className="ap-w1-tier-price">{tier.price}</span>
              <p>{tier.note}</p>
              <button
                type="button"
                className={tier.featured ? 'ap-btn ap-btn-gold' : 'ap-btn'}
                onClick={() => onSelectSku(tier.sku)}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
        <p style={{ marginTop: '0.9rem' }}>
          <a href="/sample-report" hrefLang="en">
            {isEs ? 'Ver informe de muestra completo' : 'Ver relatório de exemplo completo'}
          </a>
        </p>
      </div>
    </section>
  );
}

function ClusterSwitcher({
  kind,
  lang,
}: {
  kind: LocalizedSubpageKind;
  lang: Wave1RouteLang;
}) {
  const cluster = localizedSubpageClusters[kind];
  const label = lang === 'es' ? 'Idioma de esta herramienta:' : 'Idioma desta ferramenta:';
  return (
    <nav className="ap-w1-lang-strip" aria-label={label}>
      <span>{label}</span>
      <a href={cluster.en} lang="en" hrefLang="en">
        English
      </a>
      <a
        href={cluster.es}
        lang="es"
        hrefLang="es"
        aria-current={lang === 'es' ? 'page' : undefined}
      >
        Español
      </a>
      <a
        href={cluster.pt}
        lang="pt-BR"
        hrefLang="pt-BR"
        aria-current={lang === 'pt' ? 'page' : undefined}
      >
        Português (BR)
      </a>
    </nav>
  );
}

function SiblingToolNav({
  lang,
  currentPath,
}: {
  lang: Wave1RouteLang;
  currentPath: LocalizedSubpagePath;
}) {
  const items =
    lang === 'es'
      ? [
          { href: '/es/', label: 'Inicio Matriz del Destino' },
          { href: '/es/compatibilidad/', label: 'Compatibilidad de pareja' },
          { href: '/es/cola-karmica/', label: 'Cola Kármica' },
          { href: '/es/linea-del-dinero/', label: 'Línea del Dinero' },
        ]
      : [
          { href: '/pt/', label: 'Início Matriz do Destino' },
          { href: '/pt/compatibilidade/', label: 'Compatibilidade de casal' },
          { href: '/pt/cauda-carmica/', label: 'Cauda Cármica' },
          { href: '/pt/linha-do-dinheiro/', label: 'Linha do Dinheiro' },
        ];
  return (
    <nav
      className="ap-w1-subnav"
      aria-label={lang === 'es' ? 'Calculadoras en español' : 'Calculadoras em português'}
    >
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={item.href === currentPath ? 'page' : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function CompatibilityCalculatorBlock({
  locale,
  onOpenCheckout,
}: {
  locale: 'es' | 'pt-BR';
  onOpenCheckout: (sku: CheckoutSku, label: string, draft: FolioDraft) => void;
}) {
  const isEs = locale === 'es';
  const [dateA, setDateA] = useState('1993-05-14');
  const [dateB, setDateB] = useState('1991-11-22');
  const [targetYear, setTargetYear] = useState<2026 | 2027>(2027);

  const parsedA = useMemo(() => parseBirthDateIso(dateA), [dateA]);
  const parsedB = useMemo(() => parseBirthDateIso(dateB), [dateB]);
  const readingReady = Boolean(parsedA && parsedB);

  const chartA = useMemo(
    () =>
      computeSoloMatrix({
        ...(parsedA ?? { year: 1993, month: 5, day: 14 }),
        label: isEs ? 'Persona A' : 'Pessoa A',
      }),
    [parsedA, isEs],
  );
  const chartB = useMemo(
    () =>
      computeSoloMatrix({
        ...(parsedB ?? { year: 1991, month: 11, day: 22 }),
        label: isEs ? 'Persona B' : 'Pessoa B',
      }),
    [parsedB, isEs],
  );
  const compatChart = useMemo(
    () => computeCompatibilityFromCharts(chartA, chartB),
    [chartA, chartB],
  );
  const pairDossier = useMemo(
    () => synthesizePairDossier(chartA, chartB, compatChart, targetYear),
    [chartA, chartB, compatChart, targetYear],
  );

  const arcA = getLocalizedArcana(chartA.nodes.E.value, locale);
  const arcB = getLocalizedArcana(chartB.nodes.E.value, locale);
  const arcShared = getLocalizedArcana(compatChart.nodes.E.value, locale);
  const arcLove = getLocalizedArcana(compatChart.nodes.L.value, locale);
  const arcMoney = getLocalizedArcana(compatChart.nodes.K.value, locale);
  const pyA = computePersonalYear(chartA, targetYear);
  const pyB = computePersonalYear(chartB, targetYear);

  const buildDraft = (sku: CheckoutSku): FolioDraft => ({
    dateA: isoToFields(dateA, isEs ? 'Persona A' : 'Pessoa A'),
    dateB: isoToFields(dateB, isEs ? 'Persona B' : 'Pessoa B'),
    view: sku === 'personal' ? 'personal' : 'couples',
    confirmedA: true,
    confirmedB: true,
  });

  return (
    <>
      <section className="ap-w1-calc-card" aria-label={isEs ? 'Calculadora local de pareja' : 'Calculadora local de casal'}>
        <div className="ap-w1-calc-head">
          <div>
            <h2>
              {isEs
                ? 'Calcula su matriz de pareja ahora mismo'
                : 'Calcule a matriz do casal agora mesmo'}
            </h2>
            <p>
              {isEs
                ? 'Ingresa ambas fechas de nacimiento (o explora primero las fechas de ejemplo). Todas las sumas corren en tu navegador.'
                : 'Digite as duas datas de nascimento (ou explore primeiro o exemplo pronto). Todas as somas rodam no seu navegador.'}
            </p>
          </div>
          <div className="ap-w1-tabs" role="group" aria-label={isEs ? 'Año de enfoque' : 'Ano de foco'}>
            {([2026, 2027] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                className={targetYear === yr ? 'ap-w1-tab is-active' : 'ap-w1-tab'}
                aria-pressed={targetYear === yr}
                onClick={() => setTargetYear(yr)}
              >
                {isEs ? `Año ${yr}` : `Ano ${yr}`}
              </button>
            ))}
          </div>
        </div>

        <div className="ap-w1-form-row">
          <div className="ap-w1-field">
            <label htmlFor="w1-compat-a">
              {isEs ? 'Fecha de nacimiento — Persona A' : 'Data de nascimento — Pessoa A'}
            </label>
            <input
              id="w1-compat-a"
              type="date"
              className="ap-w1-input"
              min="1900-01-01"
              max="2100-12-31"
              value={dateA}
              onChange={(e) => setDateA(e.target.value)}
            />
          </div>
          <div className="ap-w1-field">
            <label htmlFor="w1-compat-b">
              {isEs ? 'Fecha de nacimiento — Persona B' : 'Data de nascimento — Pessoa B'}
            </label>
            <input
              id="w1-compat-b"
              type="date"
              className="ap-w1-input"
              min="1900-01-01"
              max="2100-12-31"
              value={dateB}
              onChange={(e) => setDateB(e.target.value)}
            />
          </div>
        </div>

        {!readingReady && (
          <p className="ap-w1-error" role="alert">
            {isEs
              ? 'Ingresa dos fechas gregorianas válidas entre 1900 y 2100.'
              : 'Informe duas datas gregorianas válidas entre 1900 e 2100.'}
          </p>
        )}

        <div className="ap-w1-cards-row">
          <article className="ap-w1-arcana-card">
            <div className="ap-w1-arcana-art" aria-hidden="true">
              <ArcanaCardArt number={chartA.nodes.E.value} titleOverride={arcA.title} finish="ivory-gold" />
            </div>
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Centro Persona A (E)' : 'Centro Pessoa A (E)'}
            </span>
            <h3>
              {arcA.roman} {arcA.title} ({arcA.number})
            </h3>
            <p>{arcA.loveHint}</p>
          </article>

          <article className="ap-w1-arcana-card">
            <div className="ap-w1-arcana-art" aria-hidden="true">
              <ArcanaCardArt number={compatChart.nodes.E.value} titleOverride={arcShared.title} finish="emerald-gold" />
            </div>
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Centro Compartido de Pareja (E)' : 'Centro Compartilhado do Casal (E)'}
            </span>
            <h3>
              {arcShared.roman} {arcShared.title} ({arcShared.number})
            </h3>
            <p>{arcShared.keyword}</p>
          </article>

          <article className="ap-w1-arcana-card">
            <div className="ap-w1-arcana-art" aria-hidden="true">
              <ArcanaCardArt number={chartB.nodes.E.value} titleOverride={arcB.title} finish="copper-espresso" />
            </div>
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Centro Persona B (E)' : 'Centro Pessoa B (E)'}
            </span>
            <h3>
              {arcB.roman} {arcB.title} ({arcB.number})
            </h3>
            <p>{arcB.loveHint}</p>
          </article>
        </div>

        <div className="ap-w1-results-grid">
          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Cola Kármica compartida' : 'Cauda Cármica do casal'}
            </span>
            <span className="ap-w1-metric-val">{compatChart.karmicTail.key}</span>
            <p className="ap-w1-metric-desc">
              {describeLocalizedKarmicTail(
                compatChart.karmicTail.inner,
                compatChart.karmicTail.middle,
                compatChart.karmicTail.outer,
                locale,
              ).title}
            </p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Línea del Amor compartida (L)' : 'Linha do Amor do casal (L)'}
            </span>
            <span className="ap-w1-metric-val">
              {arcLove.roman} {arcLove.title} ({arcLove.number})
            </span>
            <p className="ap-w1-metric-desc">{arcLove.loveHint}</p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Línea del Dinero compartida (K)' : 'Linha do Dinheiro do casal (K)'}
            </span>
            <span className="ap-w1-metric-val">
              {arcMoney.roman} {arcMoney.title} ({arcMoney.number})
            </span>
            <p className="ap-w1-metric-desc">{arcMoney.moneyHint}</p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? `Ritmo ${targetYear} (A / B)` : `Ritmo ${targetYear} (A / B)`}
            </span>
            <span className="ap-w1-metric-val">
              {getLocalizedArcana(pyA.personalYearArcana, locale).roman} /{' '}
              {getLocalizedArcana(pyB.personalYearArcana, locale).roman}
            </span>
            <p className="ap-w1-metric-desc">
              {getLocalizedArcana(pyA.personalYearArcana, locale).title} —{' '}
              {getLocalizedArcana(pyB.personalYearArcana, locale).title}
            </p>
          </div>
        </div>

        <div className="ap-w1-formula-box">
          <strong>
            {isEs
              ? 'Verificación matemática abierta (Regla v1.1)'
              : 'Conferência matemática aberta (Regra v1.1)'}
          </strong>
          <ul>
            <li>A: {compatChart.nodes.A.formula}</li>
            <li>B: {compatChart.nodes.B.formula}</li>
            <li>C: {compatChart.nodes.C.formula}</li>
            <li>D: {compatChart.nodes.D.formula}</li>
            <li>E: {compatChart.nodes.E.formula}</li>
          </ul>
        </div>
      </section>

      <div style={{ marginBlock: '2rem' }}>
        <SoulMirrorSection
          chartA={chartA}
          chartB={chartB}
          compatChart={compatChart}
          sharedArcanaNumbers={pairDossier.sharedArcana.map((item) => item.arcana)}
          targetYear={targetYear}
          readingReady={readingReady}
          unlockedCouples={false}
          locale={locale}
          onUnlockCouples={() =>
            onOpenCheckout(
              'couples',
              isEs
                ? `Compatibilidad ${compatChart.nodes.E.value} (${compatChart.karmicTail.key})`
                : `Compatibilidade ${compatChart.nodes.E.value} (${compatChart.karmicTail.key})`,
              buildDraft('couples'),
            )
          }
          onOpenSample={() => {
            window.location.href = '/sample-report';
          }}
        />
      </div>
    </>
  );
}

const QUICK_TAIL_CODES = ['18-9-9', '9-9-18', '18-6-6', '15-20-5', '6-17-11', '9-21-12'] as const;

function KarmicTailCalculatorBlock({
  locale,
  onOpenCheckout,
}: {
  locale: 'es' | 'pt-BR';
  onOpenCheckout: (sku: CheckoutSku, label: string, draft: FolioDraft) => void;
}) {
  const isEs = locale === 'es';
  const [mode, setMode] = useState<'numbers' | 'date'>('numbers');
  const [numbersInput, setNumbersInput] = useState('18-9-9');
  const [dateInput, setDateInput] = useState('1995-12-27');

  const decoded = useMemo(
    () => decodeTail(mode, mode === 'numbers' ? numbersInput : dateInput),
    [mode, numbersInput, dateInput],
  );

  const parsedDate = useMemo(() => parseBirthDateIso(dateInput), [dateInput]);
  const soloChart = useMemo(
    () =>
      mode === 'date' && parsedDate
        ? computeSoloMatrix({ ...parsedDate, label: isEs ? 'Mi matriz' : 'Meu mapa' })
        : null,
    [mode, parsedDate, isEs],
  );

  const displayTriad: [number, number, number] | null = useMemo(() => {
    if (decoded.status === 'matched') {
      return [decoded.entry.inner, decoded.entry.middle, decoded.entry.outer];
    }
    if (decoded.status === 'catalog-miss') {
      return [
        decoded.chart.karmicTail.inner,
        decoded.chart.karmicTail.middle,
        decoded.chart.karmicTail.outer,
      ];
    }
    if (decoded.status === 'unmatched' && decoded.variantGuide === '9-21-12') {
      return [9, 21, 12];
    }
    return null;
  }, [decoded]);

  const localizedInfo = useMemo(() => {
    if (!displayTriad) return null;
    return describeLocalizedKarmicTail(
      displayTriad[0] as 1,
      displayTriad[1] as 1,
      displayTriad[2] as 1,
      locale,
    );
  }, [displayTriad, locale]);

  return (
    <>
      <section className="ap-w1-calc-card" aria-label={isEs ? 'Calculadora de Cola Kármica' : 'Calculadora de Cauda Cármica'}>
        <div className="ap-w1-calc-head">
          <div>
            <h2>
              {isEs
                ? 'Consulta por 3 números o calcula con tu fecha'
                : 'Consulte por 3 números ou calcule pela sua data'}
            </h2>
            <p>
              {isEs
                ? 'Si ya viste tu código en TikTok o en otro cálculo (como 18-9-9, 9-9-18 o 18-6-6), búscalo sin ingresar tu cumpleaños.'
                : 'Se você já sabe seu código (como 18-9-9, 9-9-18 ou 18-6-6), consulte na hora sem informar sua data de nascimento.'}
            </p>
          </div>
        </div>

        <div className="ap-w1-tabs" role="tablist" aria-label={isEs ? 'Modo de búsqueda' : 'Modo de consulta'}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'numbers'}
            className={mode === 'numbers' ? 'ap-w1-tab is-active' : 'ap-w1-tab'}
            onClick={() => setMode('numbers')}
          >
            {isEs ? 'Ya conozco mis 3 números (sin fecha)' : 'Já sei meus 3 números (sem data)'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'date'}
            className={mode === 'date' ? 'ap-w1-tab is-active' : 'ap-w1-tab'}
            onClick={() => setMode('date')}
          >
            {isEs ? 'Calcular con mi fecha de nacimiento' : 'Calcular pela minha data de nascimento'}
          </button>
        </div>

        {mode === 'numbers' ? (
          <div>
            <div className="ap-w1-form-row">
              <div className="ap-w1-field">
                <label htmlFor="w1-tail-numbers">
                  {isEs
                    ? 'Escribe tus 3 números en orden D2-D1-D (ej. 18-9-9)'
                    : 'Digite seus 3 números na ordem D2-D1-D (ex.: 18-9-9)'}
                </label>
                <input
                  id="w1-tail-numbers"
                  type="text"
                  inputMode="numeric"
                  className="ap-w1-input"
                  value={numbersInput}
                  placeholder="18-9-9"
                  onChange={(e) => setNumbersInput(e.target.value)}
                />
              </div>
            </div>
            <div className="ap-w1-chips" role="group" aria-label={isEs ? 'Códigos frecuentes' : 'Códigos frequentes'}>
              {QUICK_TAIL_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  className={numbersInput.trim() === code ? 'ap-w1-chip is-active' : 'ap-w1-chip'}
                  onClick={() => setNumbersInput(code)}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="ap-w1-form-row">
            <div className="ap-w1-field">
              <label htmlFor="w1-tail-date">
                {isEs ? 'Fecha de nacimiento (1900 a hoy)' : 'Data de nascimento (1900 até hoje)'}
              </label>
              <input
                id="w1-tail-date"
                type="date"
                className="ap-w1-input"
                min="1900-01-01"
                max="2027-12-31"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
              />
            </div>
          </div>
        )}

        {decoded.status === 'invalid' && (
          <p className="ap-w1-error" role="alert">
            {isEs
              ? 'Ingresa tres números del 1 al 22 separados por guiones o espacios (ej. 18-9-9), o una fecha válida.'
              : 'Informe três números de 1 a 22 separados por hífen ou espaço (ex.: 18-9-9), ou uma data válida.'}
          </p>
        )}

        {decoded.status === 'unmatched' && decoded.variantGuide !== '9-21-12' && (
          <p className="ap-w1-error" role="alert">
            {isEs
              ? 'Esa combinación no corresponde a una de las 26 Colas Kármicas individuales de la Regla v1.1. Revisa el orden D2-D1-D o usa tu fecha de nacimiento.'
              : 'Essa sequência não está entre as 26 Caudas Cármicas individuais da Regra v1.1. Confira a ordem D2-D1-D ou calcule pela data.'}
          </p>
        )}

        {displayTriad && localizedInfo && (
          <>
            <div className="ap-w1-cards-row">
              {(
                [
                  [
                    isEs ? 'Interno (D2) — Raíz privada y amor' : 'Interno (D2) — Raiz íntima e amor',
                    displayTriad[0],
                    'ivory-gold',
                  ],
                  [
                    isEs ? 'Medio (D1) — Punto de fricción' : 'Meio (D1) — Ponto de atrito',
                    displayTriad[1],
                    'copper-espresso',
                  ],
                  [
                    isEs ? 'Externo (D) — Patrón visible' : 'Externo (D) — Padrão visível',
                    displayTriad[2],
                    'emerald-gold',
                  ],
                ] as const
              ).map(([roleLabel, num, finish]) => {
                const arc = getLocalizedArcana(num as 1, locale);
                return (
                  <article key={roleLabel} className="ap-w1-arcana-card">
                    <div className="ap-w1-arcana-art" aria-hidden="true">
                      <ArcanaCardArt number={arc.number} titleOverride={arc.title} finish={finish} />
                    </div>
                    <span className="ap-w1-metric-kicker">{roleLabel}</span>
                    <h3>
                      {arc.roman} {arc.title} ({arc.number})
                    </h3>
                    <p>{arc.keyword}</p>
                  </article>
                );
              })}
            </div>

            <div className="ap-w1-results-grid">
              <div className="ap-w1-metric">
                <span className="ap-w1-metric-kicker">
                  {isEs ? `Cola Kármica ${displayTriad.join('-')}` : `Cauda Cármica ${displayTriad.join('-')}`}
                </span>
                <span className="ap-w1-metric-val">{localizedInfo.title}</span>
                <p className="ap-w1-metric-desc">{localizedInfo.corePattern}</p>
              </div>
              <div className="ap-w1-metric">
                <span className="ap-w1-metric-kicker">
                  {isEs ? 'Bucle en tensión' : 'Ciclo sob tensão'}
                </span>
                <p className="ap-w1-metric-desc">{localizedInfo.shadowLoop}</p>
              </div>
              <div className="ap-w1-metric">
                <span className="ap-w1-metric-kicker">
                  {isEs ? 'Respuesta más sana' : 'Caminho de equilíbrio'}
                </span>
                <p className="ap-w1-metric-desc">{localizedInfo.growthInvitation}</p>
              </div>
              <div className="ap-w1-metric">
                <span className="ap-w1-metric-kicker">
                  {isEs ? 'Práctica para esta semana' : 'Prática desta semana'}
                </span>
                <p className="ap-w1-metric-desc">{localizedInfo.weeklyStep}</p>
              </div>
            </div>

            {soloChart && (
              <div className="ap-w1-formula-box">
                <strong>
                  {isEs ? 'Desglose Regla v1.1 (D, E, D2, D1)' : 'Cálculo Regra v1.1 (D, E, D2, D1)'}
                </strong>
                <ul>
                  <li>D: {soloChart.nodes.D.formula}</li>
                  <li>E: {soloChart.nodes.E.formula}</li>
                  <li>D2: {soloChart.nodes.D2.formula}</li>
                  <li>D1: {soloChart.nodes.D1.formula}</li>
                </ul>
              </div>
            )}
          </>
        )}
      </section>

      {soloChart && (
        <div style={{ marginBlock: '2rem' }}>
          <PersonalSoulMirrorCard
            chart={soloChart}
            targetYear={2027}
            readingReady={true}
            unlockedPersonal={false}
            locale={locale}
            onUnlockPersonal={() =>
              onOpenCheckout(
                'personal',
                isEs ? `Cola Kármica ${soloChart.karmicTail.key}` : `Cauda Cármica ${soloChart.karmicTail.key}`,
                {
                  dateA: isoToFields(dateInput, isEs ? 'Personal' : 'Individual'),
                  view: 'personal',
                  confirmedA: true,
                  confirmedB: false,
                },
              )
            }
            onOpenSample={() => {
              window.location.href = '/sample-report';
            }}
          />
        </div>
      )}
    </>
  );
}

function MoneyLineCalculatorBlock({
  locale,
  onOpenCheckout,
}: {
  locale: 'es' | 'pt-BR';
  onOpenCheckout: (sku: CheckoutSku, label: string, draft: FolioDraft) => void;
}) {
  const isEs = locale === 'es';
  const [dateInput, setDateInput] = useState(MONEY_LINE_PRESETS[0].iso);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(() => computeMoneyLineReading(MONEY_LINE_PRESETS[0].birthDate));

  function updateDate(iso: string, label?: string) {
    setDateInput(iso);
    const res = decodeMoneyLineIso(iso, label);
    if (!res.ok) {
      setError(
        isEs
          ? 'Ingresa una fecha gregoriana válida entre 1900 y 2100.'
          : 'Digite uma data gregoriana válida entre 1900 e 2100.',
      );
      return;
    }
    setError('');
    setReading(res.reading);
  }

  const { C, E, C2, D2, M, K } = reading.chart.nodes;
  const arcC2 = getLocalizedArcana(C2.value, locale);
  const arcM = getLocalizedArcana(M.value, locale);
  const arcK = getLocalizedArcana(K.value, locale);

  return (
    <>
      <section className="ap-w1-calc-card" aria-label={isEs ? 'Calculadora de Línea del Dinero' : 'Calculadora de Linha do Dinheiro'}>
        <div className="ap-w1-calc-head">
          <div>
            <h2>
              {isEs
                ? 'Calcula tus nodos C2, M y K en segundos'
                : 'Calcule seus nós C2, M e K em segundos'}
            </h2>
            <p>
              {isEs
                ? 'Ingresa tu fecha de nacimiento o prueba con un ejemplo histórico como Frida Kahlo. Tu fecha nunca se sube al servidor.'
                : 'Informe sua data de nascimento ou teste com um exemplo como Frida Kahlo. Sua data nunca sai do navegador.'}
            </p>
          </div>
        </div>

        <div className="ap-w1-form-row">
          <div className="ap-w1-field">
            <label htmlFor="w1-money-date">
              {isEs ? 'Fecha de nacimiento (1900 a 2100)' : 'Data de nascimento (1900 a 2100)'}
            </label>
            <input
              id="w1-money-date"
              type="date"
              className="ap-w1-input"
              min="1900-01-01"
              max="2100-12-31"
              value={dateInput}
              onChange={(e) => updateDate(e.target.value)}
            />
          </div>
        </div>

        <div className="ap-w1-chips" role="group" aria-label={isEs ? 'Fechas de ejemplo' : 'Datas de exemplo'}>
          {MONEY_LINE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={dateInput === preset.iso ? 'ap-w1-chip is-active' : 'ap-w1-chip'}
              onClick={() => updateDate(preset.iso, preset.birthDate.label)}
            >
              {preset.id === 'preview-1988'
                ? isEs
                  ? 'Ejemplo 1988-07-14'
                  : 'Exemplo 1988-07-14'
                : preset.id === 'kahlo-1907'
                  ? 'Frida Kahlo (1907-07-06)'
                  : 'Alan Turing (1912-06-23)'}
            </button>
          ))}
        </div>

        {error && (
          <p className="ap-w1-error" role="alert">
            {error}
          </p>
        )}

        <div className="ap-w1-diagram-wrap">
          <svg
            viewBox="0 0 460 165"
            role="img"
            aria-label={
              isEs
                ? `Línea del Dinero: C2=${C2.value}, M=${M.value}, K=${K.value}`
                : `Linha do Dinheiro: C2=${C2.value}, M=${M.value}, K=${K.value}`
            }
          >
            <line x1="68" y1="38" x2="152" y2="82" stroke="#D9B372" strokeOpacity="0.45" strokeWidth="1.4" />
            <line x1="68" y1="128" x2="152" y2="82" stroke="#D9B372" strokeOpacity="0.45" strokeWidth="1.4" />
            <line x1="272" y1="34" x2="272" y2="66" stroke="#E58558" strokeOpacity="0.58" strokeWidth="1.4" />
            <line x1="176" y1="88" x2="394" y2="88" stroke="#D9B372" strokeWidth="2.2" />
            <circle cx="52" cy="36" r="20" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.55" />
            <text x="52" y="41" textAnchor="middle" fill="#F2D9A2" fontSize="12">C {C.value}</text>
            <circle cx="52" cy="130" r="20" fill="#0C1412" stroke="#D9B372" strokeOpacity="0.55" />
            <text x="52" y="135" textAnchor="middle" fill="#F2D9A2" fontSize="12">E {E.value}</text>
            <circle cx="272" cy="22" r="18" fill="#0C1412" stroke="#E58558" strokeOpacity="0.7" />
            <text x="272" y="27" textAnchor="middle" fill="#F4EDE0" fontSize="11">D2 {D2.value}</text>
            <circle cx="158" cy="88" r="29" fill="#171E1A" stroke="#F2D9A2" strokeWidth="2" />
            <text x="158" y="83" textAnchor="middle" fill="#D9B372" fontSize="9">C2</text>
            <text x="158" y="100" textAnchor="middle" fill="#F4EDE0" fontSize="18" fontWeight="700">{C2.value}</text>
            <circle cx="272" cy="88" r="29" fill="#1D1614" stroke="#E58558" strokeWidth="2" />
            <text x="272" y="83" textAnchor="middle" fill="#E58558" fontSize="9">M</text>
            <text x="272" y="100" textAnchor="middle" fill="#F4EDE0" fontSize="18" fontWeight="700">{M.value}</text>
            <circle cx="394" cy="88" r="29" fill="#0D201B" stroke="#6AC2A8" strokeWidth="2" />
            <text x="394" y="83" textAnchor="middle" fill="#6AC2A8" fontSize="9">K</text>
            <text x="394" y="100" textAnchor="middle" fill="#F4EDE0" fontSize="18" fontWeight="700">{K.value}</text>
            <text x="158" y="142" textAnchor="middle" fill="#B8B0A0" fontSize="10.5">R({C.value}+{E.value})={C2.value}</text>
            <text x="272" y="142" textAnchor="middle" fill="#B8B0A0" fontSize="10.5">R({D2.value}+{C2.value})={M.value}</text>
            <text x="394" y="142" textAnchor="middle" fill="#B8B0A0" fontSize="10.5">R({M.value}+{C2.value})={K.value}</text>
          </svg>
        </div>

        <div className="ap-w1-cards-row">
          {(
            [
              [
                isEs ? 'Puerta de entrada (C2 = C + E)' : 'Porta de entrada (C2 = C + E)',
                arcC2,
                'ivory-gold',
              ],
              [
                isEs ? 'Bisagra amor y dinero (M = D2 + C2)' : 'Dobradiça amor e dinheiro (M = D2 + C2)',
                arcM,
                'copper-espresso',
              ],
              [
                isEs ? 'Amplificador de flujo (K = M + C2)' : 'Amplificador de fluxo (K = M + C2)',
                arcK,
                'emerald-gold',
              ],
            ] as const
          ).map(([roleLabel, arc, finish]) => (
            <article key={roleLabel} className="ap-w1-arcana-card">
              <div className="ap-w1-arcana-art" aria-hidden="true">
                <ArcanaCardArt number={arc.number} titleOverride={arc.title} finish={finish} />
              </div>
              <span className="ap-w1-metric-kicker">{roleLabel}</span>
              <h3>
                {arc.roman} {arc.title} ({arc.number})
              </h3>
              <p>{arc.moneyHint}</p>
            </article>
          ))}
        </div>

        <div className="ap-w1-formula-box">
          <strong>
            {isEs
              ? `Tríada de Línea del Dinero (M-K-C2): ${reading.triadCode}`
              : `Tríade da Linha do Dinheiro (M-K-C2): ${reading.triadCode}`}
          </strong>
          <ul>
            <li>C2: {C2.formula}</li>
            <li>M: {M.formula}</li>
            <li>K: {K.formula}</li>
          </ul>
        </div>
      </section>

      <div style={{ marginBlock: '2rem' }}>
        <PersonalSoulMirrorCard
          chart={reading.chart}
          targetYear={2027}
          readingReady={!error}
          unlockedPersonal={false}
          locale={locale}
          onUnlockPersonal={() =>
            onOpenCheckout(
              'personal',
              isEs ? `Línea del Dinero ${reading.triadCode}` : `Linha do Dinheiro ${reading.triadCode}`,
              {
                dateA: isoToFields(reading.isoDate, reading.displayLabel),
                view: 'personal',
                confirmedA: true,
                confirmedB: false,
              },
            )
          }
          onOpenSample={() => {
            window.location.href = '/sample-report';
          }}
        />
      </div>
    </>
  );
}

export function LocalizedCommercialPage({ path }: LocalizedCommercialPageProps) {
  const spec = COMMERCIAL_PAGE_SPECS[path];
  const isEs = spec.lang === 'es';
  const [checkoutTarget, setCheckoutTarget] = useState<{
    sku: CheckoutSku;
    label: string;
    draft: FolioDraft;
  } | null>(null);

  const defaultDraft: FolioDraft = {
    dateA: isoToFields('1993-05-14', isEs ? 'Persona A' : 'Pessoa A'),
    dateB:
      spec.kind === 'compatibility'
        ? isoToFields('1991-11-22', isEs ? 'Persona B' : 'Pessoa B')
        : undefined,
    view: spec.kind === 'compatibility' ? 'couples' : 'personal',
    confirmedA: true,
    confirmedB: spec.kind === 'compatibility',
  };

  return (
    <div className="ap-local ap-editorial-shell" lang={spec.locale}>
      <a href="#main-content" className="skip-link">
        {isEs ? 'Ir al contenido' : 'Ir para o conteúdo'}
      </a>
      <header className="ap-local-header">
        <a className="ap-brand font-display" href={homePaths[spec.lang]}>
          <BrandMark />
          ArcanaPair
        </a>
        <LanguageLinks current={spec.lang} />
      </header>
      <LocaleHint current={spec.lang} />
      <SiblingToolNav lang={spec.lang} currentPath={spec.path} />

      <main id="main-content" tabIndex={-1}>
        <section className="ap-local-hero" style={{ gridTemplateColumns: '1fr', paddingBottom: '1.5rem' }}>
          <div>
            <p className="ap-act-eyebrow">{spec.eyebrow}</p>
            <h1>{spec.h1}</h1>
            <p>{spec.lead}</p>
            <ClusterSwitcher kind={spec.kind} lang={spec.lang} />
          </div>
        </section>

        <ul className="ap-local-badges">
          {spec.badges.map((badge) => (
            <li key={badge}>
              <Check size={17} aria-hidden="true" />
              {badge}
            </li>
          ))}
        </ul>

        {spec.kind === 'compatibility' && (
          <CompatibilityCalculatorBlock
            locale={spec.locale}
            onOpenCheckout={(sku, label, draft) => setCheckoutTarget({ sku, label, draft })}
          />
        )}
        {spec.kind === 'karmic-tail' && (
          <KarmicTailCalculatorBlock
            locale={spec.locale}
            onOpenCheckout={(sku, label, draft) => setCheckoutTarget({ sku, label, draft })}
          />
        )}
        {spec.kind === 'money-line' && (
          <MoneyLineCalculatorBlock
            locale={spec.locale}
            onOpenCheckout={(sku, label, draft) => setCheckoutTarget({ sku, label, draft })}
          />
        )}

        <PricingStrip
          locale={spec.locale}
          onSelectSku={(sku) =>
            setCheckoutTarget({
              sku,
              label: spec.breadcrumbName,
              draft: {
                ...defaultDraft,
                view: sku === 'personal' ? 'personal' : 'couples',
              },
            })
          }
        />

        <section className="ap-local-section">
          <h2>{isEs ? 'Preguntas frecuentes' : 'Perguntas frequentes'}</h2>
          <div>
            {spec.faqs.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="ap-local-section">
          <h2>
            {isEs
              ? 'Explora las demás herramientas de ArcanaPair'
              : 'Explore as outras ferramentas do ArcanaPair'}
          </h2>
          <div className="ap-w1-cluster-links">
            <a className="ap-w1-cluster-card" href={homePaths[spec.lang]}>
              <strong>
                <Compass size={16} aria-hidden="true" />{' '}
                {isEs ? 'Inicio Matriz del Destino' : 'Início Matriz do Destino'}
              </strong>
              <span>
                {isEs
                  ? 'Calcula tu carta completa, Año Personal 2027 y resumen gratis.'
                  : 'Calcule seu mapa completo, Ano Pessoal 2027 e resumo grátis.'}
              </span>
            </a>
            <a
              className="ap-w1-cluster-card"
              href={isEs ? '/es/compatibilidad/' : '/pt/compatibilidade/'}
            >
              <strong>
                <Sparkles size={16} aria-hidden="true" />{' '}
                {isEs ? 'Compatibilidad de pareja' : 'Compatibilidade de casal'}
              </strong>
              <span>
                {isEs
                  ? 'Cruza dos fechas y abre tu espejo Soul-Mirror en español.'
                  : 'Compare duas datas e abra seu espelho Soul-Mirror em português.'}
              </span>
            </a>
            <a
              className="ap-w1-cluster-card"
              href={isEs ? '/es/cola-karmica/' : '/pt/cauda-carmica/'}
            >
              <strong>
                <ShieldCheck size={16} aria-hidden="true" />{' '}
                {isEs ? 'Cola Kármica (18-9-9)' : 'Cauda Cármica (18-9-9)'}
              </strong>
              <span>
                {isEs
                  ? 'Busca tus 3 números sin fecha o calcula tu tríada D2-D1-D.'
                  : 'Consulte seus 3 números sem data ou calcule sua tríade D2-D1-D.'}
              </span>
            </a>
            <a
              className="ap-w1-cluster-card"
              href={isEs ? '/es/linea-del-dinero/' : '/pt/linha-do-dinheiro/'}
            >
              <strong>
                <Compass size={16} aria-hidden="true" />{' '}
                {isEs ? 'Línea del Dinero (C2, M, K)' : 'Linha do Dinheiro (C2, M, K)'}
              </strong>
              <span>
                {isEs
                  ? 'Calcula tu canal financiero paso a paso con la Regla v1.1.'
                  : 'Calcule seu canal financeiro passo a passo na Regra v1.1.'}
              </span>
            </a>
          </div>
        </section>
      </main>

      <footer>
        <p>{spec.disclaimer}</p>
        <div className="ap-w1-footer-links">
          <a href="/" hrefLang="en">
            {isEs ? 'Calculadora principal (English)' : 'Calculadora principal (English)'}
          </a>
          <a href="/compatibility" hrefLang="en">
            {isEs ? 'Compatibility (English)' : 'Compatibility (English)'}
          </a>
          <a href="/sample-report" hrefLang="en">
            {isEs ? 'Informe de muestra' : 'Relatório de exemplo'}
          </a>
          <a href="/legal" hrefLang="en">
            {isEs ? 'Privacidad, condiciones y reembolsos' : 'Privacidade, termos e reembolso'}
          </a>
        </div>
        <FooterLanguages current={spec.lang} />
      </footer>

      {checkoutTarget && (
        <CheckoutDialog
          sku={checkoutTarget.sku}
          contextLabel={checkoutTarget.label}
          draft={checkoutTarget.draft}
          onClose={() => setCheckoutTarget(null)}
          onUnlocked={() => setCheckoutTarget(null)}
          onSelectSample={() => {
            setCheckoutTarget(null);
            window.location.href = '/sample-report';
          }}
        />
      )}
    </div>
  );
}
