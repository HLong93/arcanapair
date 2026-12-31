import { describe, expect, it } from 'vitest';
import { splitGraphemes, truncateGraphemes } from '../lib/text';
import { computeCompatibilityFromCharts, computeSoloMatrix } from '../lib/matrix';
import { buildCoupleDeckCards } from '../components/CoupleConversationDeck';

function hasLoneSurrogate(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return true;
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

describe('grapheme-safe truncation & couple conversation deck labels', () => {
  it('never cleaves astral emoji, ZWJ couple sequences, flags, or skin-tone modifiers', () => {
    const cases = [
      'AlexandriaLuna🌙✨',
      'Elena & Marcus 👩‍❤️‍👨✨',
      'AAAAAAAAAAAAAAA🌙',
      '🇫🇷🇯🇵🇧🇷🇩🇪🇪🇸🇺🇸🇬🇧🇨🇦🇦🇺🇳🇿🇮🇹🇰🇷🇲🇽🇵🇹🇸🇪🇳🇴🇩🇰🇫🇮',
      'Warmhearted🫶🏽Soulmate🫶🏽Star',
      '1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣0️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣',
    ];

    for (const input of cases) {
      for (const max of [1, 5, 10, 15, 16, 17, 20]) {
        const plain = truncateGraphemes(input, max);
        const withEllipsis = truncateGraphemes(input, max, '…');
        expect(hasLoneSurrogate(plain)).toBe(false);
        expect(hasLoneSurrogate(withEllipsis)).toBe(false);
        expect(splitGraphemes(plain).length).toBeLessThanOrEqual(max);
        expect(splitGraphemes(withEllipsis).length).toBeLessThanOrEqual(max);
      }
    }

    // Exact boundary: 15 ASCII chars + 1 ZWJ emoji = 16 graphemes, kept intact without truncation.
    const exact16 = 'AlexandriaLunaA👩‍❤️‍👨';
    expect(truncateGraphemes(exact16, 16, '…')).toBe(exact16);

    // 16 ASCII chars + 1 ZWJ emoji = 17 graphemes -> truncated to 15 ASCII chars + ellipsis.
    const over16 = 'AlexandriaLunaAB👩‍❤️‍👨';
    expect(truncateGraphemes(over16, 16, '…')).toBe('AlexandriaLunaA…');
  });

  it('builds couple deck cards without splitting emoji in long partner labels', () => {
    const chartA = computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'AlexandriaLunaA🌙✨' });
    const chartB = computeSoloMatrix({ year: 1991, month: 11, day: 22, label: 'BartholomewStar👩‍❤️‍👨✨' });
    const compat = computeCompatibilityFromCharts(chartA, chartB);

    const cards = buildCoupleDeckCards({
      compatChart: compat,
      partnerAChart: chartA,
      partnerBChart: chartB,
      partnerALabel: chartA.label,
      partnerBLabel: chartB.label,
    });

    expect(cards).toHaveLength(8);
    for (const card of cards) {
      expect(hasLoneSurrogate(card.sourceTag)).toBe(false);
      expect(hasLoneSurrogate(card.prompt)).toBe(false);
      expect(hasLoneSurrogate(card.footnote)).toBe(false);
    }
    const contrastCard = cards.find((c) => c.id === 'partner-contrast');
    expect(contrastCard).toBeDefined();
    expect(contrastCard!.sourceTag).toContain('AlexandriaLunaA…');
    expect(contrastCard!.sourceTag).toContain('BartholomewStar…');
  });
});
