import { getArcana } from '../data/arcana';
import { FORECAST_PATH } from '../data/forecast';
import { personalYearValues, reduce22, validateBirthDate } from './matrix';
import { SITE_ORIGIN } from './seo';

export function calculateForecast(month: number, day: number) {
  // Use a leap calendar only for validation. No birth year participates in the reading.
  if (!validateBirthDate(2000, month, day).valid) return null;
  const { personalYearArcana } = personalYearValues(reduce22(day), reduce22(month), 2027);
  const card = getArcana(personalYearArcana);
  // Months advance around the deck, unlike the digit sums used for the annual card.
  const months = Array.from({ length: 12 }, (_, index) => getArcana((card.number + index) % 22 + 1));
  return { card, months };
}

export type Forecast = NonNullable<ReturnType<typeof calculateForecast>>;

export function forecastSummary({ card, months }: Forecast): string {
  return [
    `My 2027 tarot card: ${card.roman} ${card.title} — ${card.keyword}`,
    `Jan–Jun: ${months[0].keyword} / Jul–Dec: ${months[6].keyword}`,
    card.reflectionPrompt,
    `For reflection, not prediction. Find yours at ${SITE_ORIGIN}${FORECAST_PATH}`,
  ].join('\n');
}
