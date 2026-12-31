// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { homeLanguage, resolveRoute } from '../lib/routes';
import { applyRouteSeo, getRouteSeo } from '../lib/seo';

const path = '/destiny-matrix-love-line-calculator';
const origin = 'https://arcanapair.com';
const canonical = origin + path;

 afterEach(() => {
  document.head.replaceChildren();
  document.documentElement.removeAttribute('lang');
});

describe('personal love line calculator routing', () => {
  it.each([path, `${path}/`, `${path}?utm_source=test#method`, `${path}/?ref=nav`])(
    'resolves %s to the flat English tool URL', input => {
      expect(resolveRoute(input)).toBe(path);
      const meta = getRouteSeo(input);
      expect(meta).toMatchObject({ path, canonical, lang: 'en', alternates: [] });
      expect(meta.title).toContain('Destiny Matrix Love Line Calculator');
      expect(meta.description).toContain('one birth date');
      expect(meta.ogTitle).toBe(meta.title);
      expect(meta.ogDescription).toBe(meta.description);
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({
        '@type': 'SoftwareApplication', url: canonical, isAccessibleForFree: true,
      }));
    }
  );

  it('does not infer translations or accept unrelated descendants', () => {
    expect(homeLanguage(path)).toBeUndefined();
    for (const prefix of ['/es', '/de', '/fr', '/ja', '/pt']) {
      expect(resolveRoute(prefix + path)).toBeNull();
    }
    expect(resolveRoute(`${path}/missing`)).toBeNull();
    expect(resolveRoute(`${path}//`)).toBeNull();
  });

  it('keeps a single canonical during client navigation and repeated application', () => {
    applyRouteSeo('/');
    expect(document.head.querySelectorAll('link[hreflang]')).toHaveLength(7);
    for (const input of [path, `${path}/?ref=nav`, path]) {
      const meta = applyRouteSeo(input);
      const links = document.head.querySelectorAll('link[rel="canonical"]');
      expect(links).toHaveLength(1);
      expect(links[0].getAttribute('href')).toBe(canonical);
      expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(canonical);
      expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(meta.description);
      expect(document.title).toBe(meta.title);
      expect(document.documentElement.lang).toBe('en');
      expect(document.head.querySelectorAll('link[hreflang]')).toHaveLength(0);
    }
    for (const existing of ['/compatibility', '/karmic-tail', '/2027-forecast/', '/']) {
      const meta = applyRouteSeo(existing);
      expect(meta.canonical).toBe(origin + existing);
      expect(meta.title).not.toBe(getRouteSeo(path).title);
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(origin + existing);
    }
  });
});
