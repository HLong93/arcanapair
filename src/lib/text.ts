const graphemeSegmenter: Intl.Segmenter | null =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

/**
 * Splits a string into user-perceived grapheme clusters so astral emoji,
 * ZWJ sequences (e.g. couple/family emoji), flags, and skin-tone modifiers
 * are never cleaved into broken lone surrogates.
 */
export function splitGraphemes(text: string): string[] {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Truncates text to at most `max` grapheme clusters without splitting emoji
 * or combining character sequences. When `ellipsis` is provided and truncation
 * occurs, reserves one grapheme slot for the ellipsis.
 */
export function truncateGraphemes(raw: string, max: number, ellipsis = ''): string {
  const clean = raw.trim();
  if (max <= 0 || !clean) return '';
  const clusters = splitGraphemes(clean);
  if (clusters.length <= max) return clean;
  const keep = ellipsis ? Math.max(0, max - 1) : max;
  return `${clusters.slice(0, keep).join('').trimEnd()}${ellipsis}`;
}
