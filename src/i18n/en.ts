export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    colophon: string;
  };
  nav: {
    calculator: string;
    sampleReport: string;
    methodology: string;
    legal: string;
  };
  hero: {
    caption: string;
    headline: string;
    subhead: string;
    privacyNote: string;
    soloTab: string;
    pairTab: string;
  };
  form: {
    yourNameLabel: string;
    yourNamePlaceholder: string;
    partnerNameLabel: string;
    partnerNamePlaceholder: string;
    yearLabel: string;
    monthLabel: string;
    dayLabel: string;
    calculateSolo: string;
    calculatePair: string;
    invitePartner: string;
    enterBothDates: string;
    exampleDateHint: string;
  };
  invite: {
    panelTitle: string;
    panelSubtitle: string;
    createButton: string;
    copyButton: string;
    copiedLabel: string;
    revokeButton: string;
    revokedLabel: string;
    expiresLabel: string;
    privacyNotice: string;
    landingTitle: string;
    landingBody: string;
    expiredNotice: string;
    revokedNotice: string;
    invalidNotice: string;
  };
  poster: {
    buttonLabel: string;
    modalTitle: string;
    downloadButton: string;
    includeDateToggle: string;
    privacyHint: string;
  };
  pricing: {
    sectionTitle: string;
    sectionSubtitle: string;
    refundNotice: string;
    viewSample: string;
    personalCta: string;
    couplesCta: string;
  };
  sampleReport: {
    title: string;
    subtitle: string;
    printButton: string;
  };
  methodology: {
    title: string;
    subtitle: string;
    attributionNote: string;
  };
  legal: {
    title: string;
    subtitle: string;
    disclaimerHeading: string;
    termsHeading: string;
    privacyHeading: string;
    refundHeading: string;
  };
  disclaimers: {
    short: string;
    full: string;
    chakraNote: string;
  };
}

export const en: Dictionary = {
  brand: {
    name: 'ArcanaPair',
    tagline: '22 Arcana Destiny Matrix & Couples Compatibility Folio',
    colophon: 'Calculated locally in your browser using open Rule v1.0 arithmetic.',
  },
  nav: {
    calculator: 'Calculator',
    sampleReport: 'Sample report',
    methodology: 'Methodology',
    legal: 'Legal & refunds',
  },
  hero: {
    caption: 'Cultural numerology monograph, Rule v1.0',
    headline: 'A clear portrait of two charts, open down to every sum.',
    subhead:
      'Enter a birth date to inspect the 22 Arcana Destiny Matrix, verify every reduction step, or share a private invite link containing only four derived numbers.',
    privacyNote: 'Your birth date never leaves this device.',
    soloTab: 'Personal chart',
    pairTab: 'Compare two charts',
  },
  form: {
    yourNameLabel: 'First name or label',
    yourNamePlaceholder: 'Optional display name',
    partnerNameLabel: 'Partner name or label',
    partnerNamePlaceholder: 'Optional display name',
    yearLabel: 'Year',
    monthLabel: 'Month',
    dayLabel: 'Day',
    calculateSolo: 'Reveal personal matrix',
    calculatePair: 'Reveal pair matrix',
    invitePartner: 'Invite your partner',
    enterBothDates: 'Enter both dates here',
    exampleDateHint: 'Try 1988-07-14 or any Gregorian date from 1900 to 2100.',
  },
  invite: {
    panelTitle: 'Private partner invite',
    panelSubtitle:
      'Generate a link stored only in the URL fragment. Your partner sees four derived vertices, never your birth date.',
    createButton: 'Create invite link',
    copyButton: 'Copy link',
    copiedLabel: 'Copied',
    revokeButton: 'Revoke locally',
    revokedLabel: 'Revoked',
    expiresLabel: 'Expires in 7 days',
    privacyNotice:
      'Everything after the # symbol stays in the browser and is never transmitted to a server.',
    landingTitle: 'A partner shared a reduced matrix snapshot',
    landingBody:
      'Enter your own birth date below to reveal your shared compatibility matrix locally in this browser.',
    expiredNotice: 'This invitation link has expired. Ask your partner for a fresh link.',
    revokedNotice: 'This invitation was revoked on this device.',
    invalidNotice: 'This invitation link could not be verified. Check that the full URL was copied.',
  },
  poster: {
    buttonLabel: 'Export 9:16 poster PNG',
    modalTitle: 'Archival poster plate',
    downloadButton: 'Download PNG (1080 × 1920)',
    includeDateToggle: 'Include birth date line on poster (off by default)',
    privacyHint: 'Generated locally on canvas with embedded copperplate geometry.',
  },
  pricing: {
    sectionTitle: 'Archival editions',
    sectionSubtitle:
      'Explore the interactive octagram and arithmetic traces free. Unlock the full print-ready folio once, with no recurring subscription.',
    refundNotice:
      '7-day refund policy: write to support within 7 days of purchase if the edition is not right for you.',
    viewSample: 'Read sample report',
    personalCta: 'Unlock Personal Folio — $9.99',
    couplesCta: 'Unlock Couples Edition — $19.99',
  },
  sampleReport: {
    title: 'Sample Monograph Report',
    subtitle:
      'A complete illustrative couples edition generated deterministically from Rule v1.0 for Claire Bennett and Julian Hayes.',
    printButton: 'Print or save as PDF',
  },
  methodology: {
    title: 'Methodology & Rule v1.0',
    subtitle:
      'Open documentation for every reduction, outer vertex, karmic tail triad, and compatibility merge.',
    attributionNote:
      'Mathematical framework inspired by the 2006 22 Arcana Destiny Matrix tradition popularized by Natalia Ladini. All interpretive prose, design, and software in ArcanaPair are 100% original and independent.',
  },
  legal: {
    title: 'Legal, Privacy & Refunds',
    subtitle: 'Clear plain-language policies governing ArcanaPair.',
    disclaimerHeading: 'Cultural numerology & self-reflection disclaimer',
    termsHeading: 'Terms of service',
    privacyHeading: 'Privacy policy',
    refundHeading: '7-day refund policy',
  },
  disclaimers: {
    short:
      'Cultural numerology & self-reflection tool. Not medical, psychological, financial, or legal advice.',
    full:
      'ArcanaPair offers symbolic numerology and reflective journaling prompts drawn from cultural tradition. Readings are computed deterministically from dates and numbers; they make no predictions about the future and are not a substitute for medical, clinical, financial, or legal counsel.',
    chakraNote:
      'Traditional energetic labels are presented purely as cultural reflection areas, never as health or diagnostic assessments.',
  },
};
