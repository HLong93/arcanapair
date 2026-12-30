import { describe, expect, it } from 'vitest';
import { dailyDeck, dailyIndex, DAY_MS } from '../widget/daily';

const epoch = Date.UTC(2026, 0, 1);

describe('Daily Arcana writing deck', () => {
  it('uses UTC midnight, not local time or elapsed time since the reader opened the widget', () => {
    expect(dailyIndex(1, 1, epoch - 1)).toBe(21);
    expect(dailyIndex(1, 1, epoch)).toBe(0);
    expect(dailyIndex(1, 1, epoch + DAY_MS - 1)).toBe(0);
    expect(dailyIndex(1, 1, epoch + DAY_MS)).toBe(1);
    expect(dailyIndex(1, 1, epoch + 22 * DAY_MS)).toBe(0);
  });

  it('supports leap birthdays without a year and rejects normalized dates and partial inputs', () => {
    expect(dailyIndex(2, 29, epoch)).toBe(59 % 22);
    expect(dailyIndex(3, 1, epoch)).toBe(60 % 22);
    expect(dailyIndex(12, 31, epoch)).toBe(365 % 22);
    for (const [month, day] of [[0, 1], [1, 0], [13, 1], [2, 30], [4, 31], [1, 32], [1.5, 2], [2, NaN]]) {
      expect(dailyIndex(month, day, epoch)).toBeNull();
    }
  });

  it('keeps 22 distinct, bounded prompts in the daily deck order, separate from Matrix numbering', () => {
    expect(dailyDeck).toHaveLength(22);
    expect(dailyDeck[0]).toEqual(['The Fool', 'Beginnings', 'What could you try today without needing to master it?']);
    expect([1, 8, 11, 21].map(i => dailyDeck[i][0])).toEqual(['The Magician', 'Strength', 'Justice', 'The World']);
    expect(new Set(dailyDeck.map(([name]) => name)).size).toBe(22);
    expect(new Set(dailyDeck.map(([, , prompt]) => prompt)).size).toBe(22);
    for (const [, theme, prompt] of dailyDeck) {
      expect(theme).toBeTruthy();
      expect(prompt).toMatch(/^.{1,119}\?$/);
    }
  });
});
