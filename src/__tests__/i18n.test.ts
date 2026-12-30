import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localePreference, rememberHint, setLocaleStorage } from '../lib/localePreference';
import { onRequest as alias } from '../../functions/arcana/[number]';
import { onRequest as missing } from '../../functions/404';
import { LocaleHint, suggestedLanguage } from '../components/LanguageLinks';
import { landings } from '../i18n/landings';
import { homePaths, resolveRoute } from '../lib/routes';
import { getRouteSeo, SITE_ORIGIN } from '../lib/seo';
import { LocalizedHome } from '../pages/LocalizedHome';

describe('localized home pages', () => {
  it('keeps all and only the six equivalent homes reciprocal', () => {
    const targets = [
      { lang: 'en', href: `${SITE_ORIGIN}/` }, { lang: 'es', href: `${SITE_ORIGIN}/es/` },
      { lang: 'de', href: `${SITE_ORIGIN}/de/` }, { lang: 'fr', href: `${SITE_ORIGIN}/fr/` },
      { lang: 'ja', href: `${SITE_ORIGIN}/ja/` }, { lang: 'pt', href: `${SITE_ORIGIN}/pt/` },
      { lang: 'x-default', href: `${SITE_ORIGIN}/` },
    ];
    for (const [lang, path] of Object.entries(homePaths)) {
      expect(getRouteSeo(path + '?ref=test#fragment')).toMatchObject({
        lang, path, canonical: SITE_ORIGIN + path, alternates: targets,
      });
    }
    for (const path of ['/compatibility', '/karmic-tail', '/child-matrix', '/arcana',
      '/sample-report', '/methodology', '/legal', '/arcana/8']) {
      expect(getRouteSeo(path)).toMatchObject({ lang: 'en', alternates: [] });
    }
  });

  for (const lang of ['es', 'de'] as const) {
    it(`renders ${lang} FAQ text, disclosures and real links without scripts`, () => {
      const body = renderToStaticMarkup(createElement(LocalizedHome, { lang }));
      const copy = landings[lang];
      expect(body.match(/<h1\b/g)).toHaveLength(1);
      expect(body).toContain(copy.disclaimer);
      expect(body).toContain(copy.languageNote);
      expect(body).toContain('href="/compatibility"');
      expect(body).toContain('href="/sample-report"');
      expect(body).not.toContain('ap-language-hint');
      expect(body.match(/<details><summary>/g)).toHaveLength(8);
      const expected = copy.faq.map(({ q, a }) => {
        expect(body).toContain(`<summary>${q}</summary><p>${a}</p>`);
        return { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } };
      });
      expect(getRouteSeo(homePaths[lang]).jsonLd).toContainEqual({
        '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: expected,
      });
    });
  }

  it('offers only an available, different language after mounting', () => {
    expect(renderToStaticMarkup(createElement(LocaleHint, { current: 'en' }))).toBe('');
    expect(suggestedLanguage('en', 'es-MX')).toBe('es');
    expect(suggestedLanguage('es', 'DE-at')).toBe('de');
    expect(suggestedLanguage('de', 'en-GB')).toBe('en');
    expect(suggestedLanguage('de', 'de-CH')).toBeNull();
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
