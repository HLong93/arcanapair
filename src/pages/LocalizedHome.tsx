import { useMemo, useState } from 'react';
import { Check, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { CheckoutDialog } from '../components/CheckoutDialog';
import { BrandMark } from '../components/Header';
import { FooterLanguages, LanguageLinks, LocaleHint } from '../components/LanguageLinks';
import { PersonalSoulMirrorCard } from '../components/PersonalSoulMirrorCard';
import { describeLocalizedKarmicTail, getLocalizedArcana } from '../../edge/data/arcanaI18n';
import { landings } from '../i18n/landings';
import { SKU_CATALOG } from '../lib/checkout';
import type { FolioDraft } from '../lib/folio';
import { computePersonalYear, computeSoloMatrix, parseBirthDateIso } from '../lib/matrix';
import { homePaths, type LocalLanguage } from '../lib/routes';
import type { CheckoutSku } from '../types/matrix';
import '../styles/landings.css';
import '../styles/localized-commercial.css';

function formatPriceForLang(lang: LocalLanguage, amount: number): string {
  if (lang === 'es') return `US$${amount.toFixed(2)}`;
  if (lang === 'pt') return `US$ ${amount.toFixed(2).replace('.', ',')}`;
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'code',
  }).format(amount);
}

function Wave1InlineCalculator({
  lang,
  onOpenCheckout,
}: {
  lang: 'es' | 'pt';
  onOpenCheckout: (sku: CheckoutSku, label: string, draft: FolioDraft) => void;
}) {
  const locale = lang === 'es' ? 'es' : 'pt-BR';
  const isEs = lang === 'es';
  const [birthDate, setBirthDate] = useState('1988-07-14');
  const parsed = useMemo(() => parseBirthDateIso(birthDate), [birthDate]);
  const chart = useMemo(
    () =>
      computeSoloMatrix({
        ...(parsed ?? { year: 1988, month: 7, day: 14 }),
        label: isEs ? 'Mi matriz' : 'Meu mapa',
      }),
    [parsed, isEs],
  );
  const py2027 = useMemo(() => computePersonalYear(chart, 2027), [chart]);

  const mask = getLocalizedArcana(chart.nodes.A.value, locale);
  const core = getLocalizedArcana(chart.nodes.E.value, locale);
  const love = getLocalizedArcana(chart.nodes.L.value, locale);
  const money = getLocalizedArcana(chart.nodes.K.value, locale);
  const yearArc = getLocalizedArcana(py2027.personalYearArcana, locale);
  const tailInfo = describeLocalizedKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer,
    locale,
  );

  const [y = '1988', m = '07', d = '14'] = birthDate.split('-');
  const draft: FolioDraft = {
    dateA: { name: isEs ? 'Personal' : 'Individual', year: y, month: m, day: d },
    view: 'personal',
    confirmedA: true,
    confirmedB: false,
  };

  return (
    <>
      <section
        id="calculadora-local"
        className="ap-w1-calc-card"
        aria-label={isEs ? 'Calculadora local de Matriz del Destino' : 'Calculadora local de Matriz do Destino'}
      >
        <div className="ap-w1-calc-head">
          <div>
            <h2>
              {isEs
                ? 'Calcula tu Matriz del Destino gratis en este navegador'
                : 'Calcule sua Matriz do Destino grátis neste navegador'}
            </h2>
            <p>
              {isEs
                ? 'Ingresa tu fecha de nacimiento para ver tu centro E, tu Cola Kármica, tu Línea del Dinero y tu Año Personal 2027 sin crear cuenta.'
                : 'Digite sua data de nascimento para ver seu centro E, Cauda Cármica, Linha do Dinheiro e Ano Pessoal 2027 sem cadastro.'}
            </p>
          </div>
        </div>

        <div className="ap-w1-form-row">
          <div className="ap-w1-field">
            <label htmlFor="w1-home-date">
              {isEs ? 'Tu fecha de nacimiento (1900 a 2100)' : 'Sua data de nascimento (1900 a 2100)'}
            </label>
            <input
              id="w1-home-date"
              type="date"
              className="ap-w1-input"
              min="1900-01-01"
              max="2100-12-31"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
        </div>

        {!parsed && (
          <p className="ap-w1-error" role="alert">
            {isEs
              ? 'Ingresa una fecha gregoriana válida entre 1900 y 2100.'
              : 'Informe uma data gregoriana válida entre 1900 e 2100.'}
          </p>
        )}

        <div className="ap-w1-results-grid">
          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Centro de tu Matriz (E)' : 'Centro da sua Matriz (E)'}
            </span>
            <span className="ap-w1-metric-val">
              {core.roman} {core.title} ({core.number})
            </span>
            <p className="ap-w1-metric-desc">
              {isEs ? `Máscara A: ${mask.roman} ${mask.title}` : `Máscara A: ${mask.roman} ${mask.title}`}
            </p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Cola Kármica (D2-D1-D)' : 'Cauda Cármica (D2-D1-D)'}
            </span>
            <span className="ap-w1-metric-val">{chart.karmicTail.key}</span>
            <p className="ap-w1-metric-desc">{tailInfo.title}</p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Línea del Amor (L) y Dinero (K)' : 'Linha do Amor (L) e Dinheiro (K)'}
            </span>
            <span className="ap-w1-metric-val">
              {love.roman} / {money.roman}
            </span>
            <p className="ap-w1-metric-desc">
              {love.title} — {money.title}
            </p>
          </div>

          <div className="ap-w1-metric">
            <span className="ap-w1-metric-kicker">
              {isEs ? 'Año Personal 2027' : 'Ano Pessoal 2027'}
            </span>
            <span className="ap-w1-metric-val">
              {yearArc.roman} {yearArc.title} ({yearArc.number})
            </span>
            <p className="ap-w1-metric-desc">{yearArc.keyword}</p>
          </div>
        </div>
      </section>

      <div style={{ marginBlock: '2rem' }}>
        <PersonalSoulMirrorCard
          chart={chart}
          targetYear={2027}
          readingReady={Boolean(parsed)}
          unlockedPersonal={false}
          locale={locale}
          onUnlockPersonal={() =>
            onOpenCheckout(
              'personal',
              isEs ? `Personal ${core.roman} (${chart.karmicTail.key})` : `Individual ${core.roman} (${chart.karmicTail.key})`,
              draft,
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

export function LocalizedHome({ lang }: { lang: LocalLanguage }) {
  const copy = landings[lang];
  const isWave1 = lang === 'es' || lang === 'pt';
  const isEs = lang === 'es';
  const htmlLang = lang === 'pt' ? 'pt-BR' : lang;
  const [checkoutTarget, setCheckoutTarget] = useState<{
    sku: CheckoutSku;
    label: string;
    draft: FolioDraft;
  } | null>(null);

  const personalPrice = formatPriceForLang(lang, SKU_CATALOG.personal.priceUsd);
  const couplesPrice = formatPriceForLang(lang, SKU_CATALOG.couples.priceUsd);
  const familyPrice = formatPriceForLang(lang, SKU_CATALOG.family.priceUsd);

  return (
    <div className="ap-local ap-editorial-shell" lang={htmlLang}>
      <a href="#main-content" className="skip-link">{copy.skip}</a>
      <header className="ap-local-header">
        <a className="ap-brand font-display" href={homePaths[lang]}><BrandMark />ArcanaPair</a>
        <LanguageLinks current={lang} />
      </header>
      <LocaleHint current={lang} />
      {isWave1 && (
        <nav
          className="ap-w1-subnav"
          aria-label={isEs ? 'Calculadoras en español' : 'Calculadoras em português'}
        >
          <a href={homePaths[lang]} aria-current="page">
            {isEs ? 'Inicio Matriz del Destino' : 'Início Matriz do Destino'}
          </a>
          <a href={copy.pairHref}>{copy.pair}</a>
          {copy.karmicHref && <a href={copy.karmicHref}>{copy.karmicLabel}</a>}
          {copy.moneyHref && <a href={copy.moneyHref}>{copy.moneyLabel}</a>}
        </nav>
      )}
      <main id="main-content" tabIndex={-1}>
        <section className="ap-local-hero">
          <div>
            <h1>{copy.heading}</h1>
            <p>{copy.intro}</p>
            <div className="ap-local-actions">
              <a
                className="ap-btn ap-btn-gold"
                href={copy.pairHref}
                hrefLang={isWave1 ? htmlLang : 'en'}
              >
                {copy.pair}
              </a>
              <a
                className="ap-btn"
                href={copy.soloHref}
                hrefLang={isWave1 ? htmlLang : 'en'}
              >
                {copy.solo}
              </a>
            </div>
            <p className="ap-local-note">{copy.languageNote}</p>
          </div>
          <figure>
            <div aria-hidden="true">
              <ArcanaCardArt number={copy.example.number} titleOverride={copy.example.card} finish="ivory-gold" />
            </div>
            <figcaption><strong>{copy.example.card}</strong>{copy.example.prompt}</figcaption>
          </figure>
        </section>

        <ul className="ap-local-badges">
          {copy.badges.map(text => <li key={text}><Check size={17} aria-hidden="true" />{text}</li>)}
        </ul>

        {isWave1 && (
          <>
            <Wave1InlineCalculator
              lang={lang}
              onOpenCheckout={(sku, label, draft) => setCheckoutTarget({ sku, label, draft })}
            />

            <section className="ap-local-section">
              <h2>
                {isEs
                  ? 'Calculadoras especializadas en español'
                  : 'Calculadoras especializadas em português'}
              </h2>
              <div className="ap-w1-cluster-links">
                <a className="ap-w1-cluster-card" href={copy.pairHref}>
                  <strong>
                    <Sparkles size={16} aria-hidden="true" /> {copy.pair}
                  </strong>
                  <span>
                    {isEs
                      ? 'Cruza dos fechas de nacimiento y genera tu dossier Soul-Mirror de pareja gratis.'
                      : 'Compare duas datas de nascimento e gere seu espelho Soul-Mirror de casal grátis.'}
                  </span>
                </a>
                {copy.karmicHref && (
                  <a className="ap-w1-cluster-card" href={copy.karmicHref}>
                    <strong>
                      <ShieldCheck size={16} aria-hidden="true" /> {copy.karmicLabel}
                    </strong>
                    <span>
                      {isEs
                        ? 'Calcula por fecha o consulta directo tus 3 números (18-9-9, 9-9-18, 18-6-6).'
                        : 'Calcule pela data ou consulte seus 3 números direto (18-9-9, 9-9-18, 18-6-6).'}
                    </span>
                  </a>
                )}
                {copy.moneyHref && (
                  <a className="ap-w1-cluster-card" href={copy.moneyHref}>
                    <strong>
                      <Compass size={16} aria-hidden="true" /> {copy.moneyLabel}
                    </strong>
                    <span>
                      {isEs
                        ? 'Descubre tus nodos financieros C2, M y K con fórmulas paso a paso.'
                        : 'Descubra seus nós financeiros C2, M e K com fórmulas passo a passo.'}
                    </span>
                  </a>
                )}
              </div>
            </section>
          </>
        )}

        <section className="ap-local-section">
          <h2>{copy.featuresTitle}</h2>
          <div className="ap-local-features">
            {copy.features.map(([heading, body]) => (
              <div key={heading}><h3>{heading}</h3><p>{body}</p></div>
            ))}
          </div>
        </section>

        <section className="ap-local-section">
          <h2>{copy.stepsTitle}</h2>
          <ol>{copy.steps.map(step => <li key={step}>{step}</li>)}</ol>
        </section>

        <section className="ap-local-section">
          <h2>{copy.reportTitle}</h2>
          <div>
            <p>{copy.offer(personalPrice, couplesPrice, familyPrice)}</p>
            <a href="/sample-report" hrefLang="en">{copy.sample}</a>
          </div>
        </section>

        <section className="ap-local-section">
          <h2>{copy.faqTitle}</h2>
          <div>
            {copy.faq.map(({ q, a }) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <div className="ap-local-end">
          <a
            className="ap-btn ap-btn-gold"
            href={copy.pairHref}
            hrefLang={isWave1 ? htmlLang : 'en'}
          >
            {copy.pair}
          </a>
          <p className="ap-local-note">{copy.languageNote}</p>
        </div>
      </main>

      <footer>
        <p>{copy.disclaimer}</p>
        <div className="ap-w1-footer-links">
          {isWave1 && (
            <>
              <a href="/" hrefLang="en">English Calculator</a>
              <a href="/compatibility" hrefLang="en">Compatibility (English)</a>
            </>
          )}
          <a href="/legal" hrefLang="en">{copy.policies}</a>
        </div>
        <FooterLanguages current={lang} />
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
