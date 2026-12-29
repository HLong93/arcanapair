// This writing deck uses 0-based tarot order, not the 1–22 Matrix chart.
export const dailyDeck = [
  ['The Fool', 'Beginnings', 'What could you try today without needing to master it?'],
  ['The Magician', 'Resourcefulness', 'Which tool you already own could help you make a start?'],
  ['The High Priestess', 'Listening', 'What did you notice in a quiet moment that you almost missed?'],
  ['The Empress', 'Care', 'What small part of your day could use a little more care?'],
  ['The Emperor', 'Structure', 'Which simple routine would make tomorrow morning easier?'],
  ['The Hierophant', 'Tradition', 'What did a teacher show you that you still use in your own way?'],
  ['The Lovers', 'Choice', 'Which choice today would reflect something you value?'],
  ['The Chariot', 'Direction', 'Where would you like to put twenty minutes of undivided attention?'],
  ['Strength', 'Patience', 'When has a gentle response taken more courage than a quick reply?'],
  ['The Hermit', 'Solitude', 'What question would you take on a walk without your phone?'],
  ['Wheel of Fortune', 'Cycles', 'Which familiar pattern could you meet a little differently this time?'],
  ['Justice', 'Fairness', 'Whose point of view would add something to the story you are telling?'],
  ['The Hanged Man', 'Perspective', 'What becomes clearer if you leave one question open for another day?'],
  ['Death', 'Change', 'Which old habit could you thank for its service and let go?'],
  ['Temperance', 'Balance', 'What could you do in a smaller dose and still enjoy?'],
  ['The Devil', 'Awareness', 'Which automatic yes would you like to turn into a thoughtful choice?'],
  ['The Tower', 'Revision', 'What assumption might be worth checking before you rebuild a plan?'],
  ['The Star', 'Hope', 'What small sign of progress would you like to remember tonight?'],
  ['The Moon', 'Uncertainty', 'What do you know for sure, and what have you filled in yourself?'],
  ['The Sun', 'Delight', 'Which ordinary moment made you smile, and who might enjoy hearing about it?'],
  ['Judgement', 'Review', 'What would you tell your past self about something you have learned?'],
  ['The World', 'Completion', 'What have you finished lately that deserves a moment of celebration?'],
] as const;

export const DAY_MS = 86_400_000;
export const utcDay = (now: number) => Math.floor((now - Date.UTC(2026, 0, 1)) / DAY_MS);

export function dailyIndex(month: number, day: number, now: number): number | null {
  if (!Number.isFinite(now) || !Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const birth = new Date(Date.UTC(2000, month - 1, day));
  if (birth.getUTCMonth() !== month - 1) return null;
  const ordinal = (birth.getTime() - Date.UTC(2000, 0, 1)) / DAY_MS;
  return ((ordinal + utcDay(now)) % 22 + 22) % 22;
}
