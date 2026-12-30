// Visible answers and FAQPage structured data share the same copy.
export const helpArticles = [
  {
    id: 'destiny-matrix', category: 'Charts',
    q: 'How does the Destiny Matrix calculation work?',
    a: 'Rule v1.1 starts with the day, month and digits of the year. If a number is greater than 22, we add its digits until it falls between 1 and 22. For example, 29 becomes 11, while 22 stays 22. Each number represents one of 22 Major Arcana archetypes. The arithmetic is deterministic: the same date gives the same 39 chart values. Select a node to see its formula.',
  },
  {
    id: 'birth-time', category: 'Charts',
    q: 'Do I need an exact birth time or birthplace?',
    a: 'No. You only need the day, month and year of birth. Use the calendar date recorded at birth, without converting time zones. If you don’t know the date, keep the example on screen to explore the chart rather than guessing.',
  },
  {
    id: 'compatibility', category: 'Charts',
    q: 'Why is our compatibility chart different from our individual charts?',
    a: 'A solo chart starts from one date. For a pair, we add the two values at each matching outer point (A, B, C and D), reduce each sum to 1–22, then build a new center from those four points. Adding just your two solo centers can give a different result. Look for the center proof in the compatibility calculator to compare the methods.',
  },
  {
    id: 'reflection', category: 'Charts',
    q: 'Can a reading predict the future of our relationship?',
    a: 'No. This is cultural numerology for entertainment and self-reflection, not a prediction, a compatibility score or professional advice. Try asking each other which part feels familiar and which part misses the mark. Your experiences matter more than a chart.',
  },
  {
    id: 'privacy', category: 'Privacy',
    q: 'Are my birth dates stored or sent to a server?',
    a: 'The calculator works locally in your browser. It does not send birth dates to our servers or keep them there. Saving a chart in the Vault keeps a copy on this device. During checkout, this tab can hold the chart fields for up to two hours so you can return to your report. You can clear those details from the report.',
  },
  {
    id: 'vault', category: 'Privacy',
    q: 'How do I remove a saved chart?',
    a: 'Open the Vault in the browser where you saved the chart. Delete just that entry, or choose Clear All to remove every saved chart. Removing a chart won’t erase copies you downloaded or printed. On a shared device, check your downloads too.',
  },
  {
    id: 'partner-invite', category: 'Privacy',
    q: 'What can someone see in a partner invite?',
    a: 'The part of the invite link after # contains four derived chart numbers, an optional display name and an expiry time, not the raw birth date. Anyone with the link can read those details. Leave out your name if you prefer and share the link only with your intended partner.',
  },
  {
    id: 'one-time-purchase', category: 'Reports & refunds',
    q: 'Is unlocking a report a subscription?',
    a: 'No. The calculators are free. Each paid edition is a one-time purchase with no automatic renewal. Open the sample report before deciding. After purchase, use the same browser to reopen your edition and keep your receipt in case you change devices.',
  },
  {
    id: 'print', category: 'Reports & refunds',
    q: 'How do I print a reading or save a PDF?',
    a: 'Choose Print / Save as PDF on your reading. In the print dialog, select your printer or Save as PDF, then choose A4 or Letter. Check the preview for private details before sharing it. Printing the free reading does not unlock a paid edition.',
  },
  {
    id: 'refunds', category: 'Reports & refunds',
    q: 'How do I request a refund?',
    a: 'Email hello@arcanapair.com within 7 calendar days of purchase for a full refund to the original payment method. Include your checkout email or order reference. Please don’t send birth dates, passwords or card details.',
  },
] as const;

export const helpCategories = ['All', ...new Set(helpArticles.map(article => article.category))] as const;
export type HelpCategory = typeof helpCategories[number];

export function filterHelp(query: string, category: HelpCategory) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return helpArticles.filter(({ category: topic, q, a }) => {
    if (category !== 'All' && topic !== category) return false;
    const text = `${topic} ${q} ${a}`.toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export const couplesFaq = [
  {
    q: 'What do we need to get started?',
    a: 'Two birth dates and a minute together. Names are optional. You don’t need birth times, an account or a payment card to see your shared chart.',
  },
  {
    q: 'Can we try it from different places?',
    a: 'Yes. Enter your own date in Partner A and choose Seal Private Partner Invite. Send the link privately so your partner can enter their date on their device. The invite carries derived numbers, not your birth date.',
  },
  {
    q: 'What if one of us disagrees with the reading?',
    a: 'Ask, “What would you change about that description?” The matrix offers conversation prompts, not a test of whether you belong together. Skip any question either of you would rather leave out.',
  },
  {
    q: 'Can we keep a copy for our next anniversary?',
    a: 'Yes. Choose Print / Save as PDF on the compatibility calculator to keep the free reading. Write your answers on the printout and compare them next year. The longer Couples Edition is an optional one-time purchase.',
  },
] as const;
