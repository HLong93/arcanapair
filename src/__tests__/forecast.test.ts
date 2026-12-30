import { describe, expect, it } from 'vitest';
import { FORECAST_FAQ, FORECAST_PATH } from '../data/forecast';
import { calculateForecast, forecastSummary } from '../lib/forecast';
import { computePersonalYear, computeSoloMatrix } from '../lib/matrix';
import { getRouteSeo } from '../lib/seo';

const canonical = 'https://arcanapair.com/2027-forecast/';

describe('2027 Personal Year, Rule v1.1', () => {
  it.each([
    [1, 1, 13], [1, 10, 22], [1, 11, 5], // totals 13, 22 and 23
    [7, 14, 5], [2, 29, 6], [12, 31, 9],
    [1, 22, 7], // A + B = 23 must not be reduced before adding 11
    [1, 23, 17], // reduce the day first: 5 + 1 + 11, not 23 + 1 + 11
  ])('returns the fixed year card for month %i, day %i', (month, day, expected) => {
    expect(calculateForecast(month, day)?.card.number).toBe(expected);
  });

  it.each([
    [0, 1], [13, 1], [1, 0], [1, 32], [2, 30], [4, 31], [11, 31],
    [1.5, 1], [1, 2.5], [NaN, 1], [1, Infinity],
  ])('rejects invalid month/day %i/%i', (month, day) => {
    expect(calculateForecast(month, day)).toBeNull();
  });

  it('wraps months (rather than summing digits) after The Fool', () => {
    const { card, months } = calculateForecast(1, 10)!;
    expect(card.title).toBe('The Fool');
    expect(months.map(entry => entry.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(calculateForecast(1, 9)!.months.slice(0, 2).map(entry => entry.number)).toEqual([22, 1]);
  });

  it('matches the full chart Personal Year for all 366 birthdays with three distinct prompts', () => {
    for (let index = 0; index < 366; index++) {
      const date = new Date(Date.UTC(2000, 0, index + 1));
      const month = date.getUTCMonth() + 1;
      const day = date.getUTCDate();
      const { card, months } = calculateForecast(month, day)!;
      const chart = computeSoloMatrix({ year: 2000, month, day });
      expect(card.number).toBe(computePersonalYear(chart, 2027).personalYearArcana);
      expect(months).toHaveLength(12);
      const prompts = [card, months[0], months[6]].map(entry => entry.reflectionPrompt);
      expect(new Set(prompts).size).toBe(3);
      expect(prompts.every(prompt => prompt.endsWith('?'))).toBe(true);
    }
  });

  it('only shares card content and the public URL, never the birthday or a personal link', () => {
    const reading = calculateForecast(2, 29)!;
    expect(forecastSummary(reading)).toBe([
      'My 2027 tarot card: VI The Lovers — Conscious choice',
      'Jan–Jun: Directed momentum / Jul–Dec: Clean renewal',
      reading.card.reflectionPrompt,
      `For reflection, not prediction. Find yours at ${canonical}`,
    ].join('\n'));
    expect(forecastSummary(calculateForecast(1, 12)!)).toBe(forecastSummary(reading));
  });
});

describe('forecast indexing', () => {
  it.each([FORECAST_PATH, '/2027-forecast', '/2027-forecast/?utm_source=test#method'])(
    'has one public canonical and six matching FAQ entries for %s', path => {
      const meta = getRouteSeo(path);
      expect(meta.canonical).toBe(canonical);
      expect(meta.jsonLd).toContainEqual(expect.objectContaining({
        '@type': 'SoftwareApplication', url: canonical, offers: expect.objectContaining({ price: '0' }),
      }));
      expect(FORECAST_FAQ).toHaveLength(6);
      expect(meta.jsonLd.find(item => item['@type'] === 'FAQPage')?.mainEntity).toEqual(
        FORECAST_FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
      );
    }
  );
});
