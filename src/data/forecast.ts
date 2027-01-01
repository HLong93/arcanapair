import { FORECAST_PATH } from '../lib/routes';

export { FORECAST_PATH };

export const FORECAST_FAQ = [
  {
    q: 'How do I calculate my 2027 tarot year card?',
    a: 'Add your birth month, your reduced birth day and 11 (2 + 0 + 2 + 7). To reduce a number above 22, add its digits until it falls between 1 and 22. Keep 22 as The Fool. For July 14, the sum is 7 + 14 + 11 = 32, so the card is 3 + 2 = 5, The Hierophant.',
  },
  {
    q: 'Why don’t I need my birth year?',
    a: 'ArcanaPair’s Personal Year uses the calendar year you’re exploring, not the year you were born. People who share a birth month and day get the same card. Your full Destiny Matrix uses your birth year too.',
  },
  {
    q: 'What if I was born on February 29?',
    a: 'Enter 02 and 29, even though 2027 is not a leap year. Your day reduces to 11, so 2 + 11 + 11 = 24, which reduces to 6, The Lovers.',
  },
  {
    q: 'Does my year start in January or on my birthday?',
    a: 'This reading runs from January 1 through December 31, 2027. The age ring in a full chart follows your birthday instead, so its themes can change during the year.',
  },
  {
    q: 'How do the two half-year themes work?',
    a: 'Count forward from your year card by the month number, starting over at 1 after 22. January (one step) opens the first half and July (seven steps) opens the second. Use each keyword to revisit a question in your journal, not to predict events.',
  },
  {
    q: 'Is the calculator free, and what gets shared?',
    a: 'No account or payment is required. Your month and day stay in this tab. Copying puts the card, themes, a reflection prompt and the public calculator link on your clipboard. The link opens a blank form, not your result.',
  },
] as const;
