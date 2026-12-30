import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { pageFor } from '../entry-server';
import { localizedLanguage } from '../i18n/landings';
import { getRouteSeo } from '../lib/seo';

const origin = 'https://arcanapair.com';
const entries = { en: '/', es: '/es/', de: '/de/', fr: '/fr/', ja: '/ja/', pt: '/pt/' };

describe('language entry pages', () => {
  it.each(Object.entries(entries))('%s is self-canonical with the same complete alternate set', (code, path) => {
    const meta = getRouteSeo(path + '?utm_source=test#sample');
    expect(meta.lang).toBe(code);
    expect(meta.path).toBe(path);
    expect(meta.canonical).toBe(origin + path);
    expect(meta.alternates).toEqual(Object.entries({ ...entries, 'x-default': '/' })
      .map(([lang, target]) => ({ lang, href: origin + target })));
  });

  it.each([
    ['/fr/', 'matrice du destin', 'navigateur', 'sans abonnement'],
    ['/ja/', '運命のマトリックス', 'ブラウザ', '定期購読や自動更新はありません'],
    ['/pt/', 'Matriz do Destino', 'navegador', 'sem assinatura'],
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

  it.each(['/compatibility', '/arcana/22', '/legal'])('keeps %s out of the home cluster', path => {
    expect(getRouteSeo(path).alternates).toEqual([]);
  });
});
