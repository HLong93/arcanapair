import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { pageFor } from '../entry-server';
import { localizedLanguage } from '../i18n/landings';
import { getRouteSeo } from '../lib/seo';

const origin = 'https://arcanapair.com';
const entries = { en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/' };
const expectedHomeAlternates = [
  { lang: 'en', href: `${origin}/` },
  { lang: 'es', href: `${origin}/es/` },
  { lang: 'de', href: `${origin}/de/` },
  { lang: 'fr', href: `${origin}/fr/` },
  { lang: 'ja', href: `${origin}/ja/` },
  { lang: 'pt-BR', href: `${origin}/pt/` },
  { lang: 'pt', href: `${origin}/pt/` },
  { lang: 'x-default', href: `${origin}/` },
];

describe('language entry pages', () => {
  it.each(Object.entries(entries))('%s is self-canonical with the same complete alternate set', (code, path) => {
    const meta = getRouteSeo(path + '?utm_source=test#sample');
    expect(meta.lang).toBe(code === 'pt' ? 'pt-BR' : code);
    expect(meta.path).toBe(path);
    expect(meta.canonical).toBe(origin + path);
    expect(meta.alternates).toEqual(expectedHomeAlternates);
  });

  it.each([
    ['/fr/', 'matrice du destin', 'navigateur', 'sans abonnement'],
    ['/ja/', '運命のマトリックス', 'ブラウザ', '定期購読や自動更新はありません'],
  ])('renders %s without JavaScript or date collection', (path, title, privacy, billing) => {
    const { app, meta } = pageFor(path);
    const html = renderToStaticMarkup(app);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(title);
    expect(html).toContain(privacy);
    expect(html).toContain(billing);
    expect(html).toContain('href="/compatibility"');
    expect(html).not.toMatch(/<form|<input|href="[^"]*[?#]/);
    for (const route of Object.values(entries)) expect(html).toContain(`href="${route}"`);
    expect(meta.jsonLd[0]).toMatchObject({ inLanguage: meta.lang, url: meta.canonical });
    expect(localizedLanguage(path + 'nonexistent')).toBeUndefined();
  });

  it('renders /pt/ through the unified Wave 1 pt-BR calculator architecture', () => {
    const { app, meta } = pageFor('/pt/');
    const html = renderToStaticMarkup(app);
    expect(meta.lang).toBe('pt-BR');
    expect(meta.ogLocale).toBe('pt_BR');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('Matriz do Destino');
    expect(html).toContain('navegador');
    expect(html).toContain('sem assinatura');
    expect(html).toContain('href="/pt/compatibilidade/"');
    expect(html).toContain('href="/compatibility"');
    expect(html).toContain('<input');
    for (const route of Object.values(entries)) expect(html).toContain(`href="${route}"`);
    expect(meta.jsonLd[0]).toMatchObject({ inLanguage: 'pt-BR', url: meta.canonical });
    expect(localizedLanguage('/pt/')).toBeUndefined();
  });

  it.each(['/arcana/22', '/legal'])('keeps %s out of translated hreflang clusters', path => {
    expect(getRouteSeo(path).alternates).toEqual([]);
  });
});
