import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { ARCANA_LOOKUP_ERROR, lookupArcanaNumber } from '../lib/arcanaLookup';
import { getRouteSeo } from '../lib/seo';
import { ArcanaLibraryPage } from '../pages/ArcanaLibraryPage';

describe('/arcana CTR SEO metadata and 1-22 lookup chooser (HLO-600)', () => {
  it('sets the HLO-600 Title, Meta Description, and trailing-slash-free canonical on /arcana', () => {
    const meta = getRouteSeo('/arcana');
    expect(meta.canonical).toBe('https://arcanapair.com/arcana');
    expect(meta.title).toBe('Destiny Matrix Arcana Meanings: Look Up Numbers 1\u201322');
    expect(meta.description).toBe(
      'Pick a number from 1 to 22 to read its Arcana meaning in your Destiny Matrix. Not sure which number to choose? Start with your birth date.',
    );

    // Trailing slash resolves to the same non-trailing-slash canonical.
    expect(getRouteSeo('/arcana/').canonical).toBe('https://arcanapair.com/arcana');
    // Guardrail: /compatibility canonical remains untouched.
    expect(getRouteSeo('/compatibility').canonical).toBe('https://arcanapair.com/compatibility');
  });

  it('renders the HLO-600 H1 and two-path chooser with expected navigation links', () => {
    const html = renderToStaticMarkup(
      createElement(ArcanaLibraryPage, { onNavigate: () => undefined }),
    );
    expect(html).toContain('Find Your Destiny Matrix Number and Read Its Meaning');
    expect(html).toContain('I know my number');
    expect(html).toContain('Calculate my chart');
    expect(html).toContain('Not sure which number to choose? Start with your birth date.');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/sample-report"');
    expect(html).toContain('href="/methodology"');
    expect(html).toContain('$9.99');
  });

  it('maps 9 to IX The Hermit with /arcana/9 and preserves continental VIII Justice, XI Strength, and XXII The Fool', () => {
    const hermit = lookupArcanaNumber('9');
    expect(hermit.status).toBe('valid');
    if (hermit.status === 'valid') {
      expect(hermit.number).toBe(9);
      expect(hermit.label).toBe('IX \u00B7 The Hermit');
      expect(hermit.href).toBe('/arcana/9');
      expect(hermit.entry.title).toBe('The Hermit');
    }

    const justice = lookupArcanaNumber(8);
    expect(justice).toMatchObject({
      status: 'valid',
      number: 8,
      label: 'VIII \u00B7 Justice',
      href: '/arcana/8',
    });

    const strength = lookupArcanaNumber('11');
    expect(strength).toMatchObject({
      status: 'valid',
      number: 11,
      label: 'XI \u00B7 Strength',
      href: '/arcana/11',
    });

    const fool = lookupArcanaNumber(22);
    expect(fool).toMatchObject({
      status: 'valid',
      number: 22,
      label: 'XXII \u00B7 The Fool',
      href: '/arcana/22',
    });

    const padded = lookupArcanaNumber(' 09 ');
    expect(padded).toMatchObject({
      status: 'valid',
      number: 9,
      label: 'IX \u00B7 The Hermit',
      href: '/arcana/9',
    });
  });

  it('rejects out-of-range and non-integer inputs cleanly without remapping', () => {
    expect(lookupArcanaNumber('')).toEqual({ status: 'empty' });
    expect(lookupArcanaNumber('   ')).toEqual({ status: 'empty' });

    for (const invalid of ['0', '23', '99', '-1', '-9', '9.5', '1e1', 'abc', '9a', '00']) {
      expect(lookupArcanaNumber(invalid)).toEqual({
        status: 'invalid',
        message: ARCANA_LOOKUP_ERROR,
      });
    }

    for (const invalidNum of [0, 23, -1, 9.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(lookupArcanaNumber(invalidNum)).toEqual({
        status: 'invalid',
        message: ARCANA_LOOKUP_ERROR,
      });
    }
  });
});
