import type { ArcanaNumber, ArcanaQuadrant } from '../types/matrix';

export interface ArcanaMeta {
  number: ArcanaNumber;
  roman: string;
  title: string;
  keyword: string;
  quadrant: ArcanaQuadrant;
  essence: string;
}

export const ARCANA_META: Record<ArcanaNumber, ArcanaMeta> = {
  1: {
    number: 1,
    roman: 'I',
    title: 'The Magician',
    keyword: 'Deliberate agency',
    quadrant: 'catalyst',
    essence: 'The Magician speaks to the quiet moment when an idea acquires tools, timing, and a willing hand.',
  },
  2: {
    number: 2,
    roman: 'II',
    title: 'The High Priestess',
    keyword: 'Patient discernment',
    quadrant: 'depth',
    essence: 'The High Priestess honors knowledge that arrives only after the room grows quiet enough to hear it.',
  },
  3: {
    number: 3,
    roman: 'III',
    title: 'The Empress',
    keyword: 'Cultivated abundance',
    quadrant: 'luminance',
    essence: 'The Empress embodies care that builds lasting warmth: meals cooked without hurry, rooms shaped for ease, and projects tended across seasons.',
  },
  4: {
    number: 4,
    roman: 'IV',
    title: 'The Emperor',
    keyword: 'Grounded structure',
    quadrant: 'architect',
    essence: 'The Emperor reflects the relief of clear walls, kept promises, and responsibilities placed squarely where they belong.',
  },
  5: {
    number: 5,
    roman: 'V',
    title: 'The Hierophant',
    keyword: 'Living tradition',
    quadrant: 'architect',
    essence: 'The Hierophant sits at the meeting point of inherited wisdom and present-day conscience.',
  },
  6: {
    number: 6,
    roman: 'VI',
    title: 'The Lovers',
    keyword: 'Conscious choice',
    quadrant: 'luminance',
    essence: 'The Lovers is less about effortless romance than about the clarity of choosing what genuinely reflects your values.',
  },
  7: {
    number: 7,
    roman: 'VII',
    title: 'The Chariot',
    keyword: 'Directed momentum',
    quadrant: 'catalyst',
    essence: 'The Chariot depicts two distinct impulses guided toward a single horizon by steady attention.',
  },
  8: {
    number: 8,
    roman: 'VIII',
    title: 'Justice',
    keyword: 'Clear reciprocity',
    quadrant: 'architect',
    essence: 'In the continental numbering tradition, VIII is Justice: the quiet discipline of seeing cause and consequence without exaggeration.',
  },
  9: {
    number: 9,
    roman: 'IX',
    title: 'The Hermit',
    keyword: 'Earned solitude',
    quadrant: 'architect',
    essence: 'The Hermit values depth cultivated away from applause: the lamp held low enough to inspect the next stone honestly.',
  },
  10: {
    number: 10,
    roman: 'X',
    title: 'Wheel of Fortune',
    keyword: 'Attentive rhythm',
    quadrant: 'catalyst',
    essence: 'The Wheel of Fortune observes that timing arrives in seasons, and ease rarely looks identical twice.',
  },
  11: {
    number: 11,
    roman: 'XI',
    title: 'Strength',
    keyword: 'Gentle endurance',
    quadrant: 'catalyst',
    essence: 'Placed at XI in continental numerology, Strength portrays vigor held in open hands rather than clenched fists.',
  },
  12: {
    number: 12,
    roman: 'XII',
    title: 'The Hanged One',
    keyword: 'Reframed perspective',
    quadrant: 'depth',
    essence: 'The Hanged One pauses the familiar angle so something overlooked can come into focus.',
  },
  13: {
    number: 13,
    roman: 'XIII',
    title: 'Transformation',
    keyword: 'Clean renewal',
    quadrant: 'depth',
    essence: 'Often titled Death in traditional decks, this archetype symbolizes editing rather than doom: closing finished chapters cleanly so fresh growth has room and daylight.',
  },
  14: {
    number: 14,
    roman: 'XIV',
    title: 'Temperance',
    keyword: 'Measured synthesis',
    quadrant: 'architect',
    essence: 'Temperance pours slowly between two cups so neither spills nor overwhelms the other.',
  },
  15: {
    number: 15,
    roman: 'XV',
    title: 'The Devil',
    keyword: 'Lucid desire',
    quadrant: 'depth',
    essence: 'Viewed without theatrics, The Devil acts as a candid mirror for appetite, charisma, attachment, and hidden leverage.',
  },
  16: {
    number: 16,
    roman: 'XVI',
    title: 'The Tower',
    keyword: 'Honest foundation',
    quadrant: 'catalyst',
    essence: 'The Tower speaks to moments when fragile assumptions fall away so sturdier ground can be rebuilt.',
  },
  17: {
    number: 17,
    roman: 'XVII',
    title: 'The Star',
    keyword: 'Unforced clarity',
    quadrant: 'luminance',
    essence: 'The Star represents calm visibility after noise settles—a modest, trustworthy light by which real work can be seen across distance.',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    title: 'The Moon',
    keyword: 'Nuanced imagination',
    quadrant: 'depth',
    essence: 'The Moon illuminates what daylight flattens: dream life, subtle mood, metaphor, and the stories the mind sketches in dim corners.',
  },
  19: {
    number: 19,
    roman: 'XIX',
    title: 'The Sun',
    keyword: 'Generous warmth',
    quadrant: 'luminance',
    essence: 'The Sun symbolizes straightforward warmth, vitality, and the quiet confidence of being uncomplicatedly visible.',
  },
  20: {
    number: 20,
    roman: 'XX',
    title: 'Judgement',
    keyword: 'Honest reckoning',
    quadrant: 'depth',
    essence: 'Judgement rings like a clear bell across an old courtyard, inviting honest review without bitterness.',
  },
  21: {
    number: 21,
    roman: 'XXI',
    title: 'The World',
    keyword: 'Expansive completion',
    quadrant: 'architect',
    essence: 'The World gathers scattered threads into a coherent horizon without erasing their differences.',
  },
  22: {
    number: 22,
    roman: 'XXII',
    title: 'The Fool',
    keyword: 'Open trust',
    quadrant: 'luminance',
    essence: 'Placed at XXII in this 22-arcana framework, The Fool represents unburdened curiosity at the edge of the map.',
  },
};

export function getArcanaMeta(n: number): ArcanaMeta {
  const key = Math.min(22, Math.max(1, Math.trunc(n))) as ArcanaNumber;
  return ARCANA_META[key] ?? ARCANA_META[22];
}
