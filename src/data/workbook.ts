import type { ArcanaNumber, WorkbookDayItem } from '../types/matrix';
import { getArcana } from './arcana';
import { findKarmicTail } from './karmicTails';

export interface Build21DayChecklistParams {
  coreArcana: ArcanaNumber;
  tailKey: string;
  bridgeM: ArcanaNumber;
  personalYearArcana: ArcanaNumber;
}

/**
 * Generates an exact 21-day deterministic self-reflection workbook tailored
 * directly to the user's Core Center (E), Karmic Tail (D2-D1-D), Love/Money
 * Hinge (M), and active Personal Year Arcana.
 */
export function build21DayChecklist(
  params: Build21DayChecklistParams,
): WorkbookDayItem[] {
  const core = getArcana(params.coreArcana);
  const bridge = getArcana(params.bridgeM);
  const annual = getArcana(params.personalYearArcana);
  const tail = findKarmicTail(params.tailKey);

  const tailTitle = tail ? tail.title : `Karmic Tail ${params.tailKey}`;
  const tailReset = tail
    ? tail.fiveStepReset
    : ([
        `Notice the exact moment ${core.title} tightens under ordinary pressure.`,
        'Pause for ten calm breaths before answering from habit.',
        `Write one honest daylight line naming what ${core.keyword.toLowerCase()} needs right now.`,
        core.weeklyMicroPractice,
        `Anchor one small recurring weekly habit honoring ${bridge.title}.`,
      ] as [string, string, string, string, string]);
  const tailAffirmation = tail
    ? tail.affirmation
    : `Steady awareness turns ${core.title}’s ${core.keyword.toLowerCase()} into calm daily craft.`;
  const tailWeeklyStep = tail ? tail.weeklyStep : core.firstAction;
  const tailQuestion = tail ? tail.reflectionQuestion : core.reflectionPrompt;
  const tailFirstPractice = tail ? tail.firstPractice : core.firstAction;

  return [
    // Week 1 — Observation (Days 1..7)
    {
      day: 1,
      week: 1,
      phase: 'Observation',
      title: `Meeting Your Core Center — ${core.roman} ${core.title}`,
      prompt: `Read your core theme of ${core.keyword.toLowerCase()} slowly. Where did this strength show up effortlessly in the past seven days without you even naming it?`,
      microAction:
        'Write three concrete ordinary moments from this past week where you felt naturally centered.',
    },
    {
      day: 2,
      week: 1,
      phase: 'Observation',
      title: `Spotting the Stress Reflex of ${core.roman} ${core.title}`,
      prompt: `Notice how your core self-sabotage loop announces itself early: ${core.shadowSabotage}`,
      microAction:
        'Catch one minor stress reaction today and jot down the exact trigger without judging yourself.',
    },
    {
      day: 3,
      week: 1,
      phase: 'Observation',
      title: `Listening to ${tailTitle} (${params.tailKey})`,
      prompt: `Step 1 of your Karmic Tail reset: ${tailReset[0]}`,
      microAction:
        'Set one quiet midday reminder to check your shoulders, jaw, and breath for thirty seconds.',
    },
    {
      day: 4,
      week: 1,
      phase: 'Observation',
      title: `Observing Your Love & Money Hinge — ${bridge.roman} ${bridge.title}`,
      prompt: `Look closely at how ${bridge.title} links closeness and livelihood in your daily habits: ${bridge.essence}`,
      microAction:
        'Notice one moment today where money stress quietly tinted your tone toward someone you care about, or vice versa.',
    },
    {
      day: 5,
      week: 1,
      phase: 'Observation',
      title: `Reading Your Active Personal Year — ${annual.roman} ${annual.title}`,
      prompt: `Reflect on this year’s guiding weather: ${annual.annualTheme}`,
      microAction:
        'Circle one current commitment that feels unmistakably aligned with this year’s pace, and underline one that feels forced.',
    },
    {
      day: 6,
      week: 1,
      phase: 'Observation',
      title: `What Makes You Feel Truly Met`,
      prompt: `Check your honest relational baseline under ${core.title}: ${core.partnerNeeds}`,
      microAction:
        'Write down two simple, concrete gestures from friends or a partner that reliably help you exhale.',
    },
    {
      day: 7,
      week: 1,
      phase: 'Observation',
      title: 'Week 1 Quiet Review — Pattern Without Verdict',
      prompt: `${core.reflectionPrompt}`,
      microAction:
        'Re-read your notes from Days 1 to 6 over tea and circle the single repeating thread you noticed most vividly.',
    },

    // Week 2 — Boundaries & Voice (Days 8..14)
    {
      day: 8,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `Interrupting the Loop — ${tailTitle}`,
      prompt: `Step 2 of your Karmic Tail reset: ${tailReset[1]}`,
      microAction:
        'Pause ten full seconds before answering one request or message that normally triggers an automatic reply.',
    },
    {
      day: 9,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `The Craft & Earning Boundary of ${bridge.roman} ${bridge.title}`,
      prompt: `Examine the specific earning bottleneck reflected in your hinge: ${bridge.moneyUnlocker}`,
      microAction:
        'Write one plain boundary around your scope, pricing, or working hours that protects clean craft this month.',
    },
    {
      day: 10,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `Speaking Plain Truth — ${tailTitle}`,
      prompt: `Step 3 of your Karmic Tail reset: ${tailReset[2]}`,
      microAction:
        'Voice one modest preference or boundary aloud today in two calm, plain sentences without over-explaining.',
    },
    {
      day: 11,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `Your 7-Day Micro-Practice (${core.roman} ${core.title})`,
      prompt: `Turn observation into a small lived test: ${core.weeklyMicroPractice}`,
      microAction:
        'Schedule the exact fifteen-minute slot on today’s calendar to complete this experiment cleanly.',
    },
    {
      day: 12,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `Clearing Hidden Ledgers in Closeness`,
      prompt: `${bridge.loveTheme} Ask honestly where quiet politeness has postponed a straightforward check-in.`,
      microAction:
        'Send one warm, direct note or ask one clarifying question to someone close instead of leaving an assumption floating.',
    },
    {
      day: 13,
      week: 2,
      phase: 'Boundaries & Voice',
      title: `Practicing the Counter-Habit — ${tailTitle}`,
      prompt: `Step 4 of your Karmic Tail reset: ${tailReset[3]}`,
      microAction: `${tailWeeklyStep}`,
    },
    {
      day: 14,
      week: 2,
      phase: 'Boundaries & Voice',
      title: 'Week 2 Quiet Review — Clarity in Daylight',
      prompt: `${tailQuestion}`,
      microAction:
        'Write down one surprising relief you felt this week after choosing candor over automatic habit.',
    },

    // Week 3 — Integration & Ritual (Days 15..21)
    {
      day: 15,
      week: 3,
      phase: 'Integration & Ritual',
      title: `Stewarding Your Core Energy — ${core.roman} ${core.title}`,
      prompt: `Return to the balanced craft of ${core.title}: ${core.upright}`,
      microAction: `${core.firstAction}`,
    },
    {
      day: 16,
      week: 3,
      phase: 'Integration & Ritual',
      title: `Aligning Work & Livelihood — ${core.roman} × ${bridge.roman}`,
      prompt: `Pair your center’s earning shift (${core.moneyUnlocker}) with ${bridge.title}’s grounded pace.`,
      microAction:
        'Spend twenty uninterrupted minutes refining one concrete offer, budget sheet, or recurring work routine.',
    },
    {
      day: 17,
      week: 3,
      phase: 'Integration & Ritual',
      title: `Embodying Your Personal Year Practice (${annual.roman})`,
      prompt: `Put your Personal Year directly into motion: ${annual.weeklyMicroPractice}`,
      microAction: `${annual.firstAction}`,
    },
    {
      day: 18,
      week: 3,
      phase: 'Integration & Ritual',
      title: `Anchoring the New Rhythm — ${tailTitle}`,
      prompt: `Step 5 of your Karmic Tail reset: ${tailReset[4]}`,
      microAction: `${tailFirstPractice}`,
    },
    {
      day: 19,
      week: 3,
      phase: 'Integration & Ritual',
      title: `Physical & Sensory Grounding Cue`,
      prompt: `Anchor reflection in immediate physical awareness: ${core.chakraCue}`,
      microAction:
        'Take a ten-minute phone-free walk noticing posture, breath, and five solid details in your neighborhood.',
    },
    {
      day: 20,
      week: 3,
      phase: 'Integration & Ritual',
      title: 'Distilling Your Desk Card Maxim',
      prompt: `Sit calmly with your grounded anchor sentence: "${tailAffirmation}"`,
      microAction:
        'Copy this sentence onto a physical card or clean note beside your workspace where you will see it Monday morning.',
    },
    {
      day: 21,
      week: 3,
      phase: 'Integration & Ritual',
      title: 'Closing the 21-Day Arc — One Enduring Ritual',
      prompt: `Look across all three weeks linking ${core.roman} ${core.title}, ${bridge.roman} ${bridge.title}, and ${annual.roman} ${annual.title}. Which single small weekly habit changed your actual lived week the most?`,
      microAction:
        'Choose exactly one ten-minute weekly ritual from this workbook to keep permanently for the next season.',
    },
  ];
}

export const TRUST_PILLARS: { id: string; title: string; detail: string }[] = [
  {
    id: 'instant-pdf',
    title: 'Instant Browser PDF — Zero Email Wait',
    detail:
      'Your complete A4 monograph renders deterministically right inside your browser the second you unlock — ready to read immediately or save as a crisp archival PDF.',
  },
  {
    id: 'one-time',
    title: 'One-Time Purchase — Never Auto-Renews',
    detail:
      'Every edition is a single flat collector purchase with zero stealth memberships, zero recurring trial charges, and zero per-question credit upsells.',
  },
  {
    id: 'refund',
    title: '7-Day No-Hassle Refund',
    detail:
      'If your unlocked monograph does not feel deeply considered and useful for your own reflection, write within seven days for a courteous full refund.',
  },
  {
    id: 'privacy',
    title: '100% Browser-Local Privacy',
    detail:
      'Birth dates never touch our servers. Saved charts live strictly inside your own browser storage, and partner invite links share only four derived Arcana vertices.',
  },
];

export const FIT_CHECK_COPY: {
  forYouTitle: string;
  forYou: string[];
  notForYouTitle: string;
  notForYou: string[];
} = {
  forYouTitle: 'Made For You If...',
  forYou: [
    'You enjoy thoughtful self-reflection, literary journaling prompts, and seeing recurring relationship or work habits through a clear symbolic mirror.',
    'You appreciate transparent, verifiable arithmetic — every single one of our 39 nodes shows its exact Rule v1.1 formula step by step.',
    'You want a grounded, adult conversation guide to share with a partner, close friend, or family member without fluff or dramatic scare tactics.',
    'You prefer a calm one-time heirloom PDF and printable 21-day workbook over bloated monthly subscriptions.',
  ],
  notForYouTitle: 'Not Made For You If...',
  notForYou: [
    'You are looking for fortune-telling, fixed romantic verdicts, or promises about exact dates and external events.',
    'You want clinical healthcare, mental-health treatment, or professional monetary guidance — ArcanaPair is strictly a cultural reflection studio.',
    'You expect an instant numeric compatibility percentage that declares a relationship "meant to be" or "doomed" without real human dialogue.',
    'You prefer sensational clickbait hooks over unhurried, museum-grade writing you can revisit across seasons.',
  ],
};
