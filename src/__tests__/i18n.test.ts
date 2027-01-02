import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localePreference, rememberHint, setLocaleStorage } from '../lib/localePreference';
import { onRequest as alias } from '../../functions/arcana/[number]';
import { onRequest as missing } from '../../functions/404';
import { LocaleHint, suggestedLanguage } from '../components/LanguageLinks';
import { getDictionary, normalizeLocale, SUPPORTED_LOCALES } from '../i18n';
import { COMMERCIAL_PAGE_SPECS, ES_DISCLAIMER, PT_BR_DISCLAIMER } from '../i18n/commercialPages';
import { landings } from '../i18n/landings';
import { ARCANA_I18N_ES, FEATURED_KARMIC_TAILS_ES } from '../../edge/data/arcanaI18n';
import {
  SOUL_MIRROR_LENSES_ES,
  SOUL_MIRROR_SYSTEM_PROMPT_ES,
} from '../../edge/lib/soulMirrorI18n';
import {
  homePaths,
  LOCALIZED_SUBPAGE_PATHS,
  localizedSubpageClusters,
  resolveRoute,
} from '../lib/routes';
import { getRouteSeo, SITE_ORIGIN } from '../lib/seo';
import { LocalizedCommercialPage } from '../pages/LocalizedCommercialPage';
import { LocalizedHome } from '../pages/LocalizedHome';

const VOSOTROS_RE =
  /(?<![\p{L}\p{N}_])(?:comparad|hablad|recorred|vivisteis|elegid|conectad|comprobad|dejad|explorad|contad|enviad|guardad|volved|pod[eé]is|quer[eé]is|ten[eé]is|est[aá]is|prefer[ií]s|compart[ií]s|reconoc[eé]is|vuestro|vuestra|vuestros|vuestras|os)(?![\p{L}\p{N}_])/iu;

describe('unified i18n architecture, zero-vosotros Spanish & pt-BR Wave 1 cluster', () => {
  it('supports en, es, and pt-BR dictionaries with pt -> pt-BR normalization', () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(['en', 'es', 'pt-BR']);
    expect(normalizeLocale('pt')).toBe('pt-BR');
    expect(normalizeLocale('pt-br')).toBe('pt-BR');
    expect(normalizeLocale('es-MX')).toBe('es');
    expect(normalizeLocale('es-419')).toBe('es');
    expect(normalizeLocale('unknown')).toBe('en');

    const esDict = getDictionary('es');
    const ptDict = getDictionary('pt');
    expect(esDict.disclaimers.short).toBe(ES_DISCLAIMER);
    expect(ptDict.disclaimers.short).toBe(PT_BR_DISCLAIMER);
    expect(esDict.pricing.sectionSubtitle).toContain('US$9.99');
    expect(esDict.pricing.sectionSubtitle).toContain('US$19.99');
    expect(esDict.pricing.sectionSubtitle).toContain('US$29.99');
    expect(ptDict.pricing.sectionSubtitle).toContain('US$ 9,99');
    expect(ptDict.pricing.sectionSubtitle).toContain('US$ 19,99');
    expect(ptDict.pricing.sectionSubtitle).toContain('US$ 29,99');
  });

  it('keeps home alternates reciprocal (including pt-BR + pt) and restricts subpage hreflang strictly to translated clusters', () => {
    const homeTargets = [
      { lang: 'en', href: `${SITE_ORIGIN}/` },
      { lang: 'es', href: `${SITE_ORIGIN}/es/` },
      { lang: 'de', href: `${SITE_ORIGIN}/de/` },
      { lang: 'fr', href: `${SITE_ORIGIN}/fr/` },
      { lang: 'ja', href: `${SITE_ORIGIN}/ja/` },
      { lang: 'pt-BR', href: `${SITE_ORIGIN}/pt/` },
      { lang: 'pt', href: `${SITE_ORIGIN}/pt/` },
      { lang: 'x-default', href: `${SITE_ORIGIN}/` },
    ];
    const expectedLangByHome: Record<string, { lang: string; ogLocale: string }> = {
      en: { lang: 'en', ogLocale: 'en_US' },
      es: { lang: 'es', ogLocale: 'es_419' },
      de: { lang: 'de', ogLocale: 'de_DE' },
      fr: { lang: 'fr', ogLocale: 'fr_FR' },
      ja: { lang: 'ja', ogLocale: 'ja_JP' },
      pt: { lang: 'pt-BR', ogLocale: 'pt_BR' },
    };
    for (const [code, path] of Object.entries(homePaths)) {
      expect(getRouteSeo(path + '?ref=test#fragment')).toMatchObject({
        ...expectedLangByHome[code],
        path,
        canonical: SITE_ORIGIN + path,
        alternates: homeTargets,
      });
    }

    // 3 commercial clusters: strictly en + es + pt-BR + pt + x-default
    for (const cluster of Object.values(localizedSubpageClusters)) {
      const expectedClusterAlternates = [
        { lang: 'en', href: `${SITE_ORIGIN}${cluster.en}` },
        { lang: 'es', href: `${SITE_ORIGIN}${cluster.es}` },
        { lang: 'pt-BR', href: `${SITE_ORIGIN}${cluster.pt}` },
        { lang: 'pt', href: `${SITE_ORIGIN}${cluster.pt}` },
        { lang: 'x-default', href: `${SITE_ORIGIN}${cluster.en}` },
      ];
      expect(getRouteSeo(cluster.en)).toMatchObject({
        lang: 'en',
        ogLocale: 'en_US',
        alternates: expectedClusterAlternates,
      });
      expect(getRouteSeo(cluster.es)).toMatchObject({
        lang: 'es',
        ogLocale: 'es_419',
        alternates: expectedClusterAlternates,
      });
      expect(getRouteSeo(cluster.pt)).toMatchObject({
        lang: 'pt-BR',
        ogLocale: 'pt_BR',
        alternates: expectedClusterAlternates,
      });
    }

    // Untranslated English pages MUST keep alternates: []
    for (const path of ['/child-matrix', '/arcana', '/sample-report', '/methodology', '/legal', '/arcana/8']) {
      expect(getRouteSeo(path)).toMatchObject({ lang: 'en', ogLocale: 'en_US', alternates: [] });
    }
  });

  for (const lang of ['es', 'pt', 'de'] as const) {
    it(`renders unified ${lang} home FAQ text, disclosures and links without scripts`, () => {
      const body = renderToStaticMarkup(createElement(LocalizedHome, { lang }));
      const copy = landings[lang];
      const expectedHtmlLang = lang === 'pt' ? 'pt-BR' : lang;
      expect(body.match(/<h1\b/g)).toHaveLength(1);
      expect(body).toContain(copy.disclaimer);
      expect(body).toContain('href="/compatibility"');
      expect(body).toContain('href="/sample-report"');
      expect(body).not.toContain('ap-language-hint');
      expect(body.match(/<details><summary>/g)).toHaveLength(8);
      const expected = copy.faq.map(({ q, a }) => {
        expect(body).toContain(`<summary>${q}</summary><p>${a}</p>`);
        return { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } };
      });
      expect(getRouteSeo(homePaths[lang]).jsonLd).toContainEqual({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        inLanguage: expectedHtmlLang,
        mainEntity: expected,
      });
    });
  }

  it('eliminates Spain-only vosotros and English deterrence from all Spanish copy and pages, and includes $29.99 Family', () => {
    const esHomeHtml = renderToStaticMarkup(createElement(LocalizedHome, { lang: 'es' }));
    const esSubpageHtmls = [
      '/es/compatibilidad/',
      '/es/cola-karmica/',
      '/es/linea-del-dinero/',
    ].map((path) => renderToStaticMarkup(createElement(LocalizedCommercialPage, { path: path as '/es/compatibilidad/' })));

    const spanishSources = [
      JSON.stringify(getDictionary('es')),
      JSON.stringify(landings.es),
      JSON.stringify(COMMERCIAL_PAGE_SPECS['/es/compatibilidad/']),
      JSON.stringify(COMMERCIAL_PAGE_SPECS['/es/cola-karmica/']),
      JSON.stringify(COMMERCIAL_PAGE_SPECS['/es/linea-del-dinero/']),
      JSON.stringify(ARCANA_I18N_ES),
      JSON.stringify(FEATURED_KARMIC_TAILS_ES),
      JSON.stringify(SOUL_MIRROR_LENSES_ES),
      esHomeHtml,
      ...esSubpageHtmls,
    ];

    for (const source of spanishSources) {
      expect(source).not.toMatch(VOSOTROS_RE);
      expect(source).not.toContain('Las calculadoras y los informes están en inglés');
      expect(source).not.toContain('\u00B7');
    }
    // Note: system prompt lists banned vosotros words as negative examples, so check it does not instruct vosotros
    expect(SOUL_MIRROR_SYSTEM_PROMPT_ES).toContain('JAMÁS uses "vosotros"');

    // Home and commercial subpages embed local calculators and display full 3-tier pricing + disclaimer
    expect(esHomeHtml).toContain('<input');
    expect(esHomeHtml).toContain('US$9.99');
    expect(esHomeHtml).toContain('US$19.99');
    expect(esHomeHtml).toContain('US$29.99');
    expect(esHomeHtml).toContain(ES_DISCLAIMER);

    // Karmic tail page includes 3-number quick lookup examples 18-9-9, 9-9-18, 18-6-6
    expect(esSubpageHtmls[1]).toContain('18-9-9');
    expect(esSubpageHtmls[1]).toContain('9-9-18');
    expect(esSubpageHtmls[1]).toContain('18-6-6');
  });

  it('uses authentic Brazilian Portuguese (pt-BR) with embedded local calculators, 3-tier pricing, and zero European Portuguese', () => {
    const ptHomeHtml = renderToStaticMarkup(createElement(LocalizedHome, { lang: 'pt' }));
    const ptSubpageHtmls = [
      '/pt/compatibilidade/',
      '/pt/cauda-carmica/',
      '/pt/linha-do-dinheiro/',
    ].map((path) => renderToStaticMarkup(createElement(LocalizedCommercialPage, { path: path as '/pt/compatibilidade/' })));

    for (const html of [ptHomeHtml, ...ptSubpageHtmls]) {
      expect(html).toContain('lang="pt-BR"');
      expect(html).toContain('<input');
      expect(html).toContain(PT_BR_DISCLAIMER);
      expect(html).toContain('US$ 9,99');
      expect(html).toContain('US$ 19,99');
      expect(html).toContain('US$ 29,99');
      expect(html).not.toContain('Ferramenta e relatório em inglês');
      expect(html).not.toMatch(/\b(?:telem[oó]vel|descarregar)\b/i);
      expect(html).not.toContain('\u00B7');
    }

    expect(ptHomeHtml).toContain('tarô');
    expect(ptHomeHtml).toContain('sem cadastro');
    expect(ptSubpageHtmls[1]).toContain('18-9-9');
    expect(ptSubpageHtmls[1]).toContain('9-9-18');
    expect(ptSubpageHtmls[1]).toContain('18-6-6');
  });

  it('renders all 6 Wave 1 localized commercial subpages with 1 H1, 5 FAQs matching JSON-LD, and internal links', () => {
    for (const path of LOCALIZED_SUBPAGE_PATHS) {
      expect(resolveRoute(path)).toBe(path);
      expect(resolveRoute(path.replace(/\/$/, ''))).toBe(path);
      const html = renderToStaticMarkup(createElement(LocalizedCommercialPage, { path }));
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html.match(/<details><summary>/g)).toHaveLength(5);
      expect(html).toContain('href="/"');
      expect(html).toContain('href="/compatibility"');
      expect(html).not.toMatch(/<select[\s>]/i);
    }
  });

  it('offers only an available, different language after mounting', () => {
    expect(renderToStaticMarkup(createElement(LocaleHint, { current: 'en' }))).toBe('');
    expect(suggestedLanguage('en', 'es-MX')).toBe('es');
    expect(suggestedLanguage('es', 'DE-at')).toBe('de');
    expect(suggestedLanguage('de', 'en-GB')).toBe('en');
    expect(suggestedLanguage('de', 'de-CH')).toBeNull();
    expect(suggestedLanguage('en', 'pt-BR')).toBe('pt');
    expect(suggestedLanguage('en', 'ja-JP')).toBe('ja');
    expect(suggestedLanguage('en', 'ko-KR')).toBeNull();
  });
});

describe('optional language suggestion storage', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  function browser(cookie = '') {
    const values = new Map<string, string>();
    const getItem = vi.fn((key: string) => values.get(key) ?? null);
    const localStorage = { getItem, setItem: values.set.bind(values), removeItem: values.delete.bind(values) };
    vi.stubGlobal('window', { localStorage, dispatchEvent: vi.fn() });
    vi.stubGlobal('document', { cookie });
    return { values, getItem };
  }

  it('does not consult or save a preference on analytics consent alone', () => {
    const { values, getItem } = browser('__Host-siteLang=off');
    values.set('analytics-choice-v2', 'yes');
    expect(localePreference()).toBe('disabled');
    rememberHint('chosen');
    rememberHint('off');
    expect(getItem).not.toHaveBeenCalledWith('i18n:hint:v1');
    expect(values.size).toBe(1);
  });

  it('expires manual choices at 180 days, keeps off until reset and stores no language', () => {
    const { values } = browser();
    const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
    expect(setLocaleStorage(true)).toBe(true);
    expect(localePreference()).toBe('enabled');
    rememberHint('chosen');
    const until = 1000 + 180 * 86_400_000;
    expect([...values.values()]).toEqual(['yes', String(until)]);
    expect(localePreference()).toBe('muted');
    now.mockReturnValue(until);
    expect(localePreference()).toBe('enabled');
    rememberHint('off');
    rememberHint('chosen');
    expect(values.get('i18n:hint:v1')).toBe('off');
    expect(setLocaleStorage(false)).toBe(true);
    expect(values.size).toBe(0);
    expect(localePreference()).toBe('disabled');
  });

  it('honors an opted-in legacy preference, tolerates unavailable storage', () => {
    browser('other=value; __Host-siteLang=de');
    setLocaleStorage(true);
    expect(localePreference()).toBe('muted');
    setLocaleStorage(false);
    expect(document.cookie).toContain('Max-Age=0');
    vi.stubGlobal('window', { get localStorage() { throw new Error('disabled'); }, dispatchEvent: vi.fn() });
    expect(localePreference()).toBe('disabled');
    expect(setLocaleStorage(true)).toBe(false);
    expect(() => rememberHint('chosen')).not.toThrow();
  });
});

describe('Pages and client routing agree', () => {
  const next = async () => new Response(null, { status: 404 });
  it('preserves all numeric aliases and queries without adding aliases to hreflang', async () => {
    for (let n = 1; n <= 22; n++) {
      for (const method of ['GET', 'HEAD']) {
        const path = `/arcana/000${n}/?ref=fixture`;
        const response = await alias({ request: new Request(SITE_ORIGIN + path, { method }), next });
        expect(response.status).toBe(308);
        expect(response.headers.get('Location')).toBe(`/arcana/${n}?ref=fixture`);
        expect(response.headers.get('Cache-Control')).toContain('no-store');
        expect(getRouteSeo(path)).toMatchObject({ canonical: `${SITE_ORIGIN}/arcana/${n}`, alternates: [] });
      }
    }
  });

  it('never treats unregistered locales, translations or invalid numbers as a home page', async () => {
    for (const path of ['/es/nonexistent', '/es/compatibility', '/de/arcana/8', '/en/', '/ko/',
      '/DE/', '/FR/', '/es//', '//', '/compatibility//', '/no-such-page', '/arcana/0', '/arcana/023', '/arcana/23', '/arcana/01/foo']) {
      expect(resolveRoute(path)).toBeNull();
      expect(() => getRouteSeo(path)).toThrow(/unregistered/);
      expect((await alias({ request: new Request(SITE_ORIGIN + path), next })).status).toBe(404);
    }
  });

  it('also returns 404 when Pages exposes the error document at /404', async () => {
    const response = await missing({ next: async () => new Response('Page not found') });
    expect(response.status).toBe(404);
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(await response.text()).toBe('Page not found');
  });
});
