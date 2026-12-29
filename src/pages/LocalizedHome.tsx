import { Check } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { BrandMark } from '../components/Header';
import { FooterLanguages, LanguageLinks, LocaleHint } from '../components/LanguageLinks';
import { landings } from '../i18n/landings';
import { SKU_CATALOG } from '../lib/checkout';
import { homePaths, type LocalLanguage } from '../lib/routes';
import '../styles/landings.css';

export function LocalizedHome({ lang }: { lang: LocalLanguage }) {
  const copy = landings[lang];
  const usd = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'de-DE', {
    style: 'currency', currency: 'USD', currencyDisplay: 'code',
  });
  return (
    <div className="ap-local ap-editorial-shell">
      <a href="#main-content" className="skip-link">{copy.skip}</a>
      <header className="ap-local-header">
        <a className="ap-brand font-display" href={homePaths[lang]}><BrandMark />ArcanaPair</a>
        <LanguageLinks current={lang} />
      </header>
      <LocaleHint current={lang} />
      <main id="main-content" tabIndex={-1}>
        <section className="ap-local-hero">
          <div>
            <h1>{copy.heading}</h1>
            <p>{copy.intro}</p>
            <div className="ap-local-actions">
              <a className="ap-btn ap-btn-gold" href="/compatibility" hrefLang="en">{copy.pair}</a>
              <a className="ap-btn" href="/" hrefLang="en">{copy.solo}</a>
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
            <p>{copy.offer(usd.format(SKU_CATALOG.personal.priceUsd), usd.format(SKU_CATALOG.couples.priceUsd))}</p>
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
          <a className="ap-btn ap-btn-gold" href="/compatibility" hrefLang="en">{copy.pair}</a>
          <p className="ap-local-note">{copy.languageNote}</p>
        </div>
      </main>
      <footer>
        <p>{copy.disclaimer}</p>
        <a href="/legal" hrefLang="en">{copy.policies}</a>
        <FooterLanguages current={lang} />
      </footer>
    </div>
  );
}
