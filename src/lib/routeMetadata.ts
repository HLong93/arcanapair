export const SITE_ORIGIN = 'https://arcanapair.com';

const compatibilityPath = '/compatibility';

export const COMPATIBILITY_META = {
  path: compatibilityPath,
  canonical: `${SITE_ORIGIN}${compatibilityPath}`,
  title: 'Destiny Matrix Compatibility Calculator for Couples | ArcanaPair',
  description:
    'Compare two birth dates side-by-side or via wax-sealed invite to cast a merged Compatibility Matrix with union archetype, emotional safety cues, conflict repair scripts, and shared money rhythms.',
  ogTitle: 'Couples Destiny Matrix Compatibility Calculator | ArcanaPair',
} as const;
