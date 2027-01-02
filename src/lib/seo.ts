import { getArcana } from '../data/arcana';
import { FORECAST_FAQ, FORECAST_PATH } from '../data/forecast';
import { comparisonFaq, comparisonHeadline } from '../data/costarComparison';
import { FOUR_PILLARS_FAQ, FOUR_PILLARS_SEO } from '../data/fourPillarsComparison';
import { KARMIC_TAIL_GUIDES } from '../data/karmicTailGuides';
import {
  MATRIX_DESTINY_PATH,
  matrixDestinyDescription,
  matrixDestinyFaq,
  matrixDestinyHeadline,
  matrixDestinyTitle,
} from '../data/matrixDestinyComparison';
import {
  VS_THEMATRIXOFDESTINY_PATH,
  vsTheMatrixOfDestinyDescription,
  vsTheMatrixOfDestinyHeadline,
  vsTheMatrixOfDestinyTitle,
  whyDifferentNumbersFaq,
} from '../data/theMatrixOfDestinyComparison';
import { couplesFaq, helpArticles } from '../data/faq';
import { HOME_GOLDEN_FAQ } from '../data/homeGoldenCopy';
import { landingMeta, landings } from '../i18n/landings';
import { COMMERCIAL_PAGE_SPECS } from '../i18n/commercialPages';
import {
  FOUR_PILLARS_PATH,
  homeLanguage,
  homePaths,
  localizedSubpageClusters,
  parseKarmicTailGuideCode,
  resolveLocalizedSubpage,
  resolveRoute,
  type LocalizedSubpageKind,
} from './routes';
import { MONEY_LINE_FAQ, MONEY_LINE_PATH } from './moneyLine';
import { LOVE_LINE_FAQ, LOVE_LINE_PATH } from './loveLine';

export const SITE_ORIGIN = 'https://arcanapair.com';
export const SITE_NAME = 'ArcanaPair';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-cover.svg`;

export const FOUNDER_SAME_AS = [
  'https://www.youtube.com/@jamiehubuilds',
  'https://bsky.app/profile/jamiehubuilds.bsky.social',
  'https://x.com/jamiehubuilds',
  'https://dev.to/jamiehubuilds',
  'https://www.pinterest.com/jamiehubuilds/',
  'https://github.com/HLong93',
] as const;

export const ORGANIZATION_SAME_AS = [
  ...FOUNDER_SAME_AS,
  'https://hlongstudio.hashnode.dev/',
] as const;

export const ORGANIZATION_JSONLD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_ORIGIN}/#organization`,
  name: SITE_NAME,
  url: `${SITE_ORIGIN}/`,
  logo: `${SITE_ORIGIN}/favicon.svg`,
  description:
    'Privacy-first Destiny Matrix compatibility, 2027 Year Card & archetype guides (for reflection only).',
  sameAs: [...ORGANIZATION_SAME_AS],
  founder: {
    '@type': 'Person',
    '@id': `${SITE_ORIGIN}/#founder`,
    name: 'Jamie Hu',
    alternateName: '@jamiehubuilds',
    sameAs: [...FOUNDER_SAME_AS],
  },
  parentOrganization: {
    '@type': 'Organization',
    name: 'HLong Studio',
    alternateName: '@jamiehubuilds',
    sameAs: [...ORGANIZATION_SAME_AS],
  },
};

export const KARMIC_FAQ = [
  {
    q: 'How does ArcanaPair calculate my three karmic tail numbers?',
    a: 'Under ArcanaPair Rule v1.1, any number above 22 is reduced by summing its digits until it falls between 1 and 22. We reduce your birth day (A), month (B), and year (C), sum A + B + C and reduce to get the outer number D, sum A + B + C + D and reduce to get the core center E, then compute the inner number D2 = reduce22(D + E) and the middle number D1 = reduce22(D + D2). We read the triad inward to outward as D2-D1-D.',
  },
  {
    q: 'Why does order matter between codes like 9-9-18 and 18-9-9?',
    a: 'Each position plays a distinct symbolic role: the inner number (D2) marks an ingrained private tendency and also opens your relationship line, the middle number (D1) highlights the recurring friction point, and the outer number (D) shows the visible pattern other people notice first. Swapping positions changes which habit sits on the surface and which sits underneath.',
  },
  {
    q: 'Why did another calculator give me 9-21-12 while ArcanaPair shows 18-3-12?',
    a: 'Some sites pre-reduce A + B and C + D separately before summing core center E. For a narrow set of birth dates with D = 12, pairwise pre-reduction produces E = 15 (giving karmic tail 9-21-12), while single-pass Rule v1.1 addition produces E = 6 (giving 18-3-12). Both share the same mod-9 root. In ArcanaPair, 9-21-12 also appears naturally in merged Couples Compatibility charts.',
  },
  {
    q: 'Can I look up a karmic tail without entering my birth date?',
    a: 'Yes. Switch to “I know my numbers” and enter any three numbers from 1 to 22 separated by dashes or spaces, or browse all 26 canonical solo triads below. Even when you use a birth date, calculation runs 100% inside your browser and nothing is sent to our servers.',
  },
  {
    q: 'Does a karmic tail describe past-life guilt or forecast my love life?',
    a: 'No. All ArcanaPair readings are for reflection only. Treat the three numbers as a structured set of conversation and journaling prompts for noticing everyday habits — never as evidence of a past life, a clinical evaluation, financial guidance, or a verdict on a relationship.',
  },
];

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogType?: 'article';
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  jsonLd: Record<string, unknown>[];
}

export type HtmlLang = 'en' | 'es' | 'de' | 'fr' | 'ja' | 'pt-BR';
export type OgLocale = 'en_US' | 'es_419' | 'de_DE' | 'fr_FR' | 'ja_JP' | 'pt_BR';

export interface RouteAlternate {
  lang: string;
  href: string;
}

const homeAlternates: RouteAlternate[] = [
  { lang: 'en', href: `${SITE_ORIGIN}${homePaths.en}` },
  { lang: 'es', href: `${SITE_ORIGIN}${homePaths.es}` },
  { lang: 'de', href: `${SITE_ORIGIN}${homePaths.de}` },
  { lang: 'fr', href: `${SITE_ORIGIN}${homePaths.fr}` },
  { lang: 'ja', href: `${SITE_ORIGIN}${homePaths.ja}` },
  { lang: 'pt-BR', href: `${SITE_ORIGIN}${homePaths.pt}` },
  { lang: 'pt', href: `${SITE_ORIGIN}${homePaths.pt}` },
  { lang: 'x-default', href: `${SITE_ORIGIN}${homePaths.en}` },
];

function buildSubpageAlternates(kind: LocalizedSubpageKind): RouteAlternate[] {
  const cluster = localizedSubpageClusters[kind];
  return [
    { lang: 'en', href: `${SITE_ORIGIN}${cluster.en}` },
    { lang: 'es', href: `${SITE_ORIGIN}${cluster.es}` },
    { lang: 'pt-BR', href: `${SITE_ORIGIN}${cluster.pt}` },
    { lang: 'pt', href: `${SITE_ORIGIN}${cluster.pt}` },
    { lang: 'x-default', href: `${SITE_ORIGIN}${cluster.en}` },
  ];
}

const SUBPAGE_ALTERNATES: Record<LocalizedSubpageKind, RouteAlternate[]> = {
  compatibility: buildSubpageAlternates('compatibility'),
  'karmic-tail': buildSubpageAlternates('karmic-tail'),
  'money-line': buildSubpageAlternates('money-line'),
};

function englishSubpageAlternates(path: string): RouteAlternate[] {
  if (path === '/compatibility') return SUBPAGE_ALTERNATES.compatibility;
  if (path === '/karmic-tail') return SUBPAGE_ALTERNATES['karmic-tail'];
  if (path === MONEY_LINE_PATH) return SUBPAGE_ALTERNATES['money-line'];
  return [];
}

export interface PageSeo extends RouteSeoMeta {
  lang: HtmlLang;
  ogLocale: OgLocale;
  ogLocaleAlternates?: readonly string[];
  alternates: RouteAlternate[];
}

function buildBreadcrumbs(items: ReadonlyArray<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${item.path}`,
    })),
  };
}

function buildFaqSchema(entries: ReadonlyArray<{ q: string; a: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: entry.a,
      },
    })),
  };
}

function buildWebAppSchema(params: {
  name: string;
  url: string;
  description: string;
  featureList: string[];
  type?: 'SoftwareApplication' | 'WebApplication';
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': params.type ?? 'WebApplication',
    name: params.name,
    url: params.url,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    ...(params.type === 'SoftwareApplication' ? { isAccessibleForFree: true } : {
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }),
    description: params.description,
    featureList: params.featureList,
  };
}

export function getRouteSeo(pathname: string): PageSeo {
  const path = resolveRoute(pathname);
  if (!path) throw new Error('No SEO entry for unregistered route');

  const subpage = resolveLocalizedSubpage(path);
  if (subpage) {
    const spec = COMMERCIAL_PAGE_SPECS[subpage.path];
    const canonical = `${SITE_ORIGIN}${spec.path}`;
    const htmlLang: HtmlLang = spec.lang === 'pt' ? 'pt-BR' : 'es';
    const ogLocale: OgLocale = spec.lang === 'pt' ? 'pt_BR' : 'es_419';
    const homeHref = homePaths[spec.lang];
    const appType = spec.kind === 'karmic-tail' ? 'SoftwareApplication' : 'WebApplication';
    return {
      path: spec.path,
      lang: htmlLang,
      ogLocale,
      ...(spec.lang === 'es' ? { ogLocaleAlternates: ['es_ES'] } : {}),
      title: spec.seoTitle,
      description: spec.seoDescription,
      canonical,
      alternates: SUBPAGE_ALTERNATES[spec.kind],
      ogTitle: spec.seoTitle,
      ogDescription: spec.seoDescription,
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          ...buildWebAppSchema({
            type: appType,
            name: spec.appName,
            url: canonical,
            description: spec.seoDescription,
            featureList: [...spec.featureList],
          }),
          inLanguage: htmlLang,
        },
        { ...buildFaqSchema(spec.faqs), inLanguage: htmlLang },
        buildBreadcrumbs([
          { name: SITE_NAME, path: homeHref },
          { name: spec.breadcrumbName, path: spec.path },
        ]),
      ],
    };
  }

  const lang = homeLanguage(path);
  if (lang === 'es' || lang === 'pt' || lang === 'de') {
    const { title, description, faq } = landings[lang];
    const canonical = SITE_ORIGIN + path;
    const htmlLang: HtmlLang = lang === 'pt' ? 'pt-BR' : lang;
    const ogLocale: OgLocale =
      lang === 'es' ? 'es_419' : lang === 'pt' ? 'pt_BR' : 'de_DE';
    return {
      path,
      lang: htmlLang,
      ogLocale,
      ...(lang === 'es' ? { ogLocaleAlternates: ['es_ES'] } : {}),
      title,
      description,
      canonical,
      alternates: homeAlternates,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          inLanguage: htmlLang,
          name: title,
          description,
          url: canonical,
        },
        { ...buildFaqSchema(faq), inLanguage: htmlLang },
      ],
    };
  }
  if (lang === 'fr' || lang === 'ja') {
    const { title, description } = landingMeta[lang];
    const canonical = SITE_ORIGIN + path;
    const ogLocale: OgLocale = lang === 'fr' ? 'fr_FR' : 'ja_JP';
    return {
      path,
      lang,
      ogLocale,
      title,
      description,
      canonical,
      alternates: homeAlternates,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        inLanguage: lang,
        name: title,
        description,
        url: canonical,
      }],
    };
  }
  return {
    ...englishSeo(path),
    lang: 'en',
    ogLocale: 'en_US',
    alternates: lang ? homeAlternates : englishSubpageAlternates(path),
  };
}

function englishSeo(path: string): RouteSeoMeta {

  const arcanaMatch = /^\/arcana\/(\d+)$/.exec(path);
  if (arcanaMatch) {
    const num = Number(arcanaMatch[1]);
    if (Number.isInteger(num) && num >= 1 && num <= 22) {
      const entry = getArcana(num);
      const canonical = `${SITE_ORIGIN}/arcana/${num}`;
      const title = `${entry.roman} ${entry.title} (${num}) — Destiny Matrix Meaning | ArcanaPair`;
      const description = `Explore Arcana ${num} (${entry.roman} ${entry.title}) in the Destiny Matrix: ${entry.keyword.toLowerCase()}, love and partner needs, livelihood dynamics, child temperament lens, and 2026 / 2027 annual themes.`;
      return {
        path: `/arcana/${num}`,
        title,
        description,
        canonical,
        ogType: 'article',
        ogTitle: `${entry.roman} ${entry.title} — Arcana ${num} Guide | ArcanaPair`,
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: `${entry.roman} ${entry.title} — Destiny Matrix Archetype ${num}`,
            description,
            mainEntityOfPage: canonical,
            image: DEFAULT_OG_IMAGE,
            author: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_ORIGIN,
            },
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_ORIGIN,
            },
          },
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: '22 Major Arcana', path: '/arcana' },
            { name: `${entry.roman} ${entry.title}`, path: `/arcana/${num}` },
          ]),
        ],
      };
    }
  }

  const karmicGuideCode = parseKarmicTailGuideCode(path);
  if (karmicGuideCode) {
    const guide = KARMIC_TAIL_GUIDES[karmicGuideCode];
    const canonical = `${SITE_ORIGIN}${guide.path}`;
    const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN };
    return {
      path: guide.path,
      title: guide.title,
      description: guide.metaDescription,
      canonical,
      ogType: 'article',
      ogTitle: guide.title,
      ogDescription: guide.metaDescription,
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.h1,
          description: guide.metaDescription,
          mainEntityOfPage: canonical,
          image: DEFAULT_OG_IMAGE,
          author: publisher,
          publisher,
        },
        buildFaqSchema(guide.faqs),
        buildBreadcrumbs([
          { name: SITE_NAME, path: '/' },
          { name: 'Karmic Tail Calculator', path: '/karmic-tail' },
          { name: guide.code, path: guide.path },
        ]),
      ],
    };
  }

  switch (path) {
    case '/': {
      const canonical = `${SITE_ORIGIN}/`;
      const title = 'Destiny Matrix Calculator: Free Chart & Math | ArcanaPair';
      const description =
        'Enter a birth date to map your 39-node Destiny Matrix, Karmic Tail, and 2027 Personal Year locally in your browser. Free, no signup. For reflection only.';
      const ogDescription = description;
      return {
        path: '/',
        title,
        description,
        canonical,
        ogTitle: title,
        ogDescription,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          ORGANIZATION_JSONLD,
          buildWebAppSchema({
            name: 'ArcanaPair Destiny Matrix Calculator',
            url: canonical,
            description,
            featureList: [
              '39-node Rule v1.1 Destiny Matrix octagon with open arithmetic proofs',
              '64-point 1.25-year precision age timeline with exact decimal age marker',
              '2026 and 2027 Personal Year cultural reflection calculator',
              'Privacy-first Couples Compatibility with wax-sealed invite links',
              'Local Saved Charts Vault with 1-click compare and free SVG/PNG exports',
            ],
          }),
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_NAME,
            url: canonical,
            publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          },
          buildFaqSchema(HOME_GOLDEN_FAQ),
        ],
      };
    }

    case FORECAST_PATH: {
      const canonical = `${SITE_ORIGIN}${path}`;
      const name = '2027 Personal Year Tarot Card Calculator';
      const title = `${name} | ArcanaPair`;
      const description = 'Find your 2027 Major Arcana card with just your birth month and day. Get two half-year themes and three journal prompts for free. No sign-in or prediction.';
      return {
        path, title, description, canonical,
        ogTitle: title, ogDescription: description, ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            ...buildWebAppSchema({
              name, url: canonical, description,
              featureList: ['Local personal year calculation', 'Monthly reflection themes', 'Copyable year card'],
            }),
            '@type': 'SoftwareApplication',
          },
          buildFaqSchema(FORECAST_FAQ),
          buildBreadcrumbs([{ name: SITE_NAME, path: '/' }, { name, path }]),
        ],
      };
    }

    case '/vs-costar/': {
      const canonical = `${SITE_ORIGIN}/vs-costar/`;
      const title = `${comparisonHeadline}: Free Destiny Matrix vs Astrology App`;
      const description = 'Compare Co-Star’s astrology app with ArcanaPair’s free browser Destiny Matrix. No app or birth time needed — try a sample pair and see what $19.99 adds.';
      const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN };
      return {
        path: '/vs-costar/', title, description, canonical,
        ogType: 'article', ogTitle: title, ogDescription: description, ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org', '@type': 'Article',
            headline: comparisonHeadline, description, mainEntityOfPage: canonical,
            author: publisher, publisher, image: DEFAULT_OG_IMAGE,
          },
          buildFaqSchema(comparisonFaq),
          buildBreadcrumbs([{ name: SITE_NAME, path: '/' }, { name: comparisonHeadline, path: '/vs-costar/' }]),
        ],
      };
    }

    case FOUR_PILLARS_PATH: {
      const canonical = `${SITE_ORIGIN}${FOUR_PILLARS_PATH}`;
      const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN };
      return {
        path: FOUR_PILLARS_PATH,
        title: FOUR_PILLARS_SEO.title,
        description: FOUR_PILLARS_SEO.description,
        canonical,
        ogType: 'article',
        ogTitle: FOUR_PILLARS_SEO.title,
        ogDescription: FOUR_PILLARS_SEO.description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: FOUR_PILLARS_SEO.headline,
            description: FOUR_PILLARS_SEO.description,
            mainEntityOfPage: canonical,
            author: publisher,
            publisher,
            image: DEFAULT_OG_IMAGE,
          },
          buildFaqSchema(FOUR_PILLARS_FAQ),
          buildBreadcrumbs([
            { name: SITE_NAME, path: '/' },
            { name: FOUR_PILLARS_SEO.headline, path: FOUR_PILLARS_PATH },
          ]),
        ],
      };
    }

    case MATRIX_DESTINY_PATH: {
      const canonical = `${SITE_ORIGIN}${MATRIX_DESTINY_PATH}`;
      const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN };
      return {
        path: MATRIX_DESTINY_PATH,
        title: matrixDestinyTitle,
        description: matrixDestinyDescription,
        canonical,
        ogType: 'article',
        ogTitle: matrixDestinyTitle,
        ogDescription: matrixDestinyDescription,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: matrixDestinyHeadline,
            description: matrixDestinyDescription,
            mainEntityOfPage: canonical,
            author: publisher,
            publisher,
            image: DEFAULT_OG_IMAGE,
          },
          buildFaqSchema(matrixDestinyFaq),
          buildBreadcrumbs([
            { name: SITE_NAME, path: '/' },
            { name: 'Matrix-Destiny Alternative', path: MATRIX_DESTINY_PATH },
          ]),
        ],
      };
    }

    case VS_THEMATRIXOFDESTINY_PATH: {
      const canonical = `${SITE_ORIGIN}${VS_THEMATRIXOFDESTINY_PATH}`;
      const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN };
      return {
        path: VS_THEMATRIXOFDESTINY_PATH,
        title: vsTheMatrixOfDestinyTitle,
        description: vsTheMatrixOfDestinyDescription,
        canonical,
        ogType: 'article',
        ogTitle: vsTheMatrixOfDestinyTitle,
        ogDescription: vsTheMatrixOfDestinyDescription,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: vsTheMatrixOfDestinyHeadline,
            description: vsTheMatrixOfDestinyDescription,
            mainEntityOfPage: canonical,
            author: publisher,
            publisher,
            image: DEFAULT_OG_IMAGE,
          },
          buildFaqSchema(whyDifferentNumbersFaq),
          buildBreadcrumbs([
            { name: SITE_NAME, path: '/' },
            { name: 'ArcanaPair vs TheMatrixOfDestiny', path: VS_THEMATRIXOFDESTINY_PATH },
          ]),
        ],
      };
    }

    case '/help/':
    case '/for-couples/': {
      const help = path === '/help/';
      const name = help ? 'Help Center' : 'Destiny Matrix for Couples';
      const title = help ? 'Help Center: Charts, Privacy & Refunds | ArcanaPair' : 'Destiny Matrix for Couples: A Date Night Reading | ArcanaPair';
      const description = help
        ? 'Search ArcanaPair help for Destiny Matrix calculations, partner invites, birth date privacy, printable reports, one-time purchases and 7-day refunds.'
        : 'Try a free 60-second Destiny Matrix reading for two. Pick a date night or anniversary question and explore your shared chart together, no account needed.';
      return {
        path, canonical: SITE_ORIGIN + path, title, description,
        ogTitle: title, ogDescription: description, ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          { '@context': 'https://schema.org', '@type': 'WebPage', name, description, url: SITE_ORIGIN + path },
          buildFaqSchema(help ? helpArticles : couplesFaq),
          buildBreadcrumbs([{ name: SITE_NAME, path: '/' }, { name, path }]),
        ],
      };
    }

    case '/compatibility': {
      const canonical = `${SITE_ORIGIN}/compatibility`;
      const title = 'Free Destiny Matrix Compatibility Calculator | ArcanaPair';
      const description =
        'Compare two birth dates for free — no birth time or account needed. See your shared Arcana, conversation cards, and private invite link in your browser.';
      return {
        path: '/compatibility',
        title,
        description,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          buildWebAppSchema({
            name: 'ArcanaPair Couples Compatibility Matrix Calculator',
            url: canonical,
            description,
            featureList: [
              'Merged-vertices compatibility octagon with open derivation proof',
              'Privacy-first wax-sealed partner invite link sharing only 4 derived numbers',
              '5-chapter couple synastry synthesis with verbatim conflict repair scripts',
              'Shared 2026 / 2027 pace horizon and weekly 10-minute couple ritual',
            ],
          }),
          buildFaqSchema([
            {
              q: 'How is a Couples Compatibility Matrix computed?',
              a: 'ArcanaPair merges the four outer vertices (A, B, C, D) of Partner A and Partner B first, reduces each sum to 1 through 22, and derives every inner node consistently while transparently showing direct center-sum comparisons.',
            },
            {
              q: 'Does compatibility assign a pass-or-fail percentage score?',
              a: 'No. ArcanaPair avoids reductive match scores and instead maps how two temperaments converse, build emotional safety, navigate shared resources, and repair friction.',
            },
          ]),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Compatibility Calculator', path: '/compatibility' },
          ]),
        ],
      };
    }

    case '/karmic-tail': {
      const canonical = `${SITE_ORIGIN}/karmic-tail`;
      const title = 'Karmic Tail Calculator: Free 3-Number Lookup | ArcanaPair';
      const description =
        'Find your 3-number Destiny Matrix Karmic Tail by birth date or code (all 26 solo triads free). Browser-local, no signup, 5-step reset; for reflection only.';
      return {
        path: '/karmic-tail',
        title,
        description,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          buildWebAppSchema({
            type: 'SoftwareApplication', name: 'ArcanaPair Karmic Tail Calculator', url: canonical, description,
            featureList: ['Birth date calculator', 'Three-number lookup', '26 free five-step practices'],
          }),
          buildFaqSchema(KARMIC_FAQ),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Karmic Tail Calculator', path: '/karmic-tail' },
          ]),
        ],
      };
    }

    case MONEY_LINE_PATH: {
      const canonical = `${SITE_ORIGIN}${MONEY_LINE_PATH}`;
      const title = 'Destiny Matrix Money Line Calculator — Free Rule v1.1 Math | ArcanaPair';
      const description =
        'Calculate your Destiny Matrix Money Line (C2, K, M), decode Core vs. Money contradictions (In the Minus to In the Plus), and verify Rule v1.1 math locally.';
      return {
        path: MONEY_LINE_PATH,
        title,
        description,
        canonical,
        ogTitle: 'Destiny Matrix Money Line Calculator | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          buildWebAppSchema({
            name: 'ArcanaPair Destiny Matrix Money Line Calculator',
            url: canonical,
            description,
            featureList: [
              'Local Rule v1.1 calculation of Money Channel nodes C2, K, and M',
              'Core Center (E) vs. Wealth Amplifier (K) contradiction decoder (In the Minus to In the Plus)',
              'Transparent step-by-step digit-to-22 reduction ledger and full-chart parity',
              '1-click Privacy Mask and zero-PII triad summary copy',
            ],
          }),
          buildFaqSchema(MONEY_LINE_FAQ),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Money Line Calculator', path: MONEY_LINE_PATH },
          ]),
        ],
      };
    }

    case LOVE_LINE_PATH: {
      const canonical = `${SITE_ORIGIN}${LOVE_LINE_PATH}`;
      const title = 'Destiny Matrix Love Line Calculator — Free Rule v1.1 Math | ArcanaPair';
      const description =
        'Calculate your personal Destiny Matrix Love Line (D2, L, M) from one birth date locally in your browser. Inspect Rule v1.1 math, mask your date for privacy, and read 22 Arcana prompts.';
      return {
        path: LOVE_LINE_PATH,
        title,
        description,
        canonical,
        ogTitle: 'Destiny Matrix Love Line Calculator | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          buildWebAppSchema({
            name: 'ArcanaPair Destiny Matrix Love Line Calculator',
            url: canonical,
            description,
            featureList: [
              'Local single-date Rule v1.1 calculation of Personal Love Line nodes D2, L, and M',
              'Transparent 9-step digit-to-22 reduction ledger verified against the 39-node matrix',
              'One-click on-screen Privacy Mask and zero-PII triad summary copy',
              'Zero birth date upload with 100% browser-local execution',
              'Explicit distinction between Personal Love Line (1 date) and Couples Compatibility (2 dates)',
            ],
          }),
          buildFaqSchema(LOVE_LINE_FAQ),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Love Line Calculator', path: LOVE_LINE_PATH },
          ]),
        ],
      };
    }

    case '/child-matrix': {
      const canonical = `${SITE_ORIGIN}/child-matrix`;
      const title = 'Child Destiny Matrix: A Guide for Parents';
      const description =
        'Explore a nurturing, non-clinical Child Destiny Matrix chart: natural curiosity and play gifts, talent triad, 0–20 early seasons, and optional Parent-Child communication bridge.';
      return {
        path: '/child-matrix',
        title,
        description,
        canonical,
        ogTitle: 'Child Matrix — Nurturing Talents & Parent Bridge | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          buildWebAppSchema({
            name: 'ArcanaPair Child Destiny Matrix Calculator',
            url: canonical,
            description,
            featureList: [
              'Nurturing child temperament and natural talent triad overview',
              '16 early-season reflection windows from age 0 to 20 in 1.25-year increments',
              'Optional Parent-Child quadrant communication bridge',
              '100% browser-local privacy and explicit non-clinical cultural reflection framing',
            ],
          }),
          buildFaqSchema([
            {
              q: 'Is the Child Matrix a developmental, medical, or educational assessment?',
              a: 'No. The Child Matrix is purely a gentle cultural reflection tool for parents and caregivers to spark curiosity, patience, and playful communication. It never replaces pediatric or educational guidance.',
            },
            {
              q: 'Can I compare my chart with my child’s chart?',
              a: 'Yes. You can optionally enter a parent birth date or pick one from your local Saved Charts Vault to view a calm Parent-Child communication bridge.',
            },
          ]),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Child Matrix', path: '/child-matrix' },
          ]),
        ],
      };
    }

    case '/arcana': {
      const canonical = `${SITE_ORIGIN}/arcana`;
      const title = 'Destiny Matrix Arcana Meanings: Look Up Numbers 1–22';
      const description =
        'Pick a number from 1 to 22 to read its Arcana meaning in your Destiny Matrix. Not sure which number to choose? Start with your birth date.';
      return {
        path: '/arcana',
        title,
        description,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Destiny Matrix Arcana Meanings (1–22)',
            url: canonical,
            description,
            hasPart: Array.from({ length: 22 }, (_, i) => {
              const num = i + 1;
              const entry = getArcana(num);
              return {
                '@type': 'Article',
                position: num,
                name: `${entry.roman} ${entry.title}`,
                url: `${SITE_ORIGIN}/arcana/${num}`,
              };
            }),
          },
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: '22 Major Arcana', path: '/arcana' },
          ]),
        ],
      };
    }

    case '/sample-report': {
      const canonical = `${SITE_ORIGIN}/sample-report`;
      const title = 'Sample Destiny Matrix Monograph & Print PDF Specimen | ArcanaPair';
      const description =
        'Inspect an unedited Couples Edition Destiny Matrix monograph specimen including 39-node proofs, cross-synthesis chapters, ancestral triads, 2026 / 2027 annual lens, and 21-day workbook.';
      return {
        path: '/sample-report',
        title,
        description,
        canonical,
        ogTitle: 'Sample Couples Monograph Specimen | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: 'ArcanaPair Sample Couples Monograph Specimen',
            url: canonical,
            description,
            author: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_ORIGIN,
            },
          },
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Sample Monograph', path: '/sample-report' },
          ]),
        ],
      };
    }

    case '/methodology': {
      const canonical = `${SITE_ORIGIN}/methodology`;
      const title = 'Destiny Matrix Formula & Rule v1.1 Open Methodology | ArcanaPair';
      const description =
        'Full open arithmetic specification for ArcanaPair Rule v1.1: 39 octagon nodes, S vs E ancestral proof (S ≡ 2E mod 9), 64-point 1.25-year binary midpoints, Personal Year, and compatibility math.';
      return {
        path: '/methodology',
        title,
        description,
        canonical,
        ogTitle: 'Rule v1.1 Open Destiny Matrix Methodology | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'TechArticle',
            headline: 'ArcanaPair Rule v1.1 — Open Destiny Matrix Mathematical Specification',
            description,
            mainEntityOfPage: canonical,
            author: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_ORIGIN,
            },
          },
          buildFaqSchema([
            {
              q: 'How does Rule v1.1 compute the 8 ancestral inner nodes F1 through I2?',
              a: 'Rule v1.1 anchors F2, G2, H2, and I2 to ancestral square center S = reduce22(F + G + H + I) and derives F1, G1, H1, I1 as midpoints with the outer corners, while transparently documenting the minority E-anchored variant.',
            },
            {
              q: 'How are the 64 precision age points derived?',
              a: 'Each of the eight 10-year sides around the octagon is binary-subdivided three times into 1.25-year increments by summing adjacent endpoints and reducing above 22.',
            },
          ]),
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Rule v1.1 Methodology', path: '/methodology' },
          ]),
        ],
      };
    }

    case '/legal': {
      const canonical = `${SITE_ORIGIN}/legal`;
      const title = 'Policies, Privacy & 7-Day Refund Guarantee | ArcanaPair';
      const description =
        'Read ArcanaPair’s zero-server privacy practices, cultural self-reflection disclaimer, terms of service, and straightforward 7-day refund policy.';
      return {
        path: '/legal',
        title,
        description,
        canonical,
        ogTitle: 'Privacy, Terms & 7-Day Refund Policy | ArcanaPair',
        ogDescription: description,
        ogImage: DEFAULT_OG_IMAGE,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'ArcanaPair Legal, Privacy & Refund Policies',
            url: canonical,
            description,
          },
          buildBreadcrumbs([
            { name: 'ArcanaPair', path: '/' },
            { name: 'Legal & Policies', path: '/legal' },
          ]),
        ],
      };
    }

    default: {
      throw new Error('Missing English SEO entry for ' + path);
    }
  }
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schemas: Record<string, unknown>[]): void {
  const scriptId = 'ap-route-jsonld';
  let script = document.head.querySelector<HTMLScriptElement>(`script#${scriptId}`);
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
}

export function applyRouteSeo(pathname: string): PageSeo {
  const meta = getRouteSeo(pathname);
  if (typeof document === 'undefined' || !document.head) {
    return meta;
  }

  document.documentElement.lang = meta.lang;
  // English SPA navigation must not carry home alternates onto the calculators.
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
  for (const { lang, href } of meta.alternates) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', lang);
    link.setAttribute('href', href);
    document.head.appendChild(link);
  }
  document.getElementById('ap-base-jsonld')?.remove();
  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertCanonicalLink(meta.canonical);

  upsertMetaTag('property', 'og:site_name', SITE_NAME);
  upsertMetaTag('property', 'og:type', meta.ogType ?? 'website');
  upsertMetaTag('property', 'og:locale', meta.ogLocale);
  const existingAltLocale = document.head.querySelector<HTMLMetaElement>(
    'meta[property="og:locale:alternate"]',
  );
  if (meta.ogLocaleAlternates?.[0]) {
    upsertMetaTag('property', 'og:locale:alternate', meta.ogLocaleAlternates[0]);
  } else {
    existingAltLocale?.remove();
  }
  upsertMetaTag('property', 'og:title', meta.ogTitle);
  upsertMetaTag('property', 'og:description', meta.ogDescription);
  upsertMetaTag('property', 'og:url', meta.canonical);
  upsertMetaTag('property', 'og:image', meta.ogImage);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', meta.ogTitle);
  upsertMetaTag('name', 'twitter:description', meta.ogDescription);
  upsertMetaTag('name', 'twitter:image', meta.ogImage);

  upsertJsonLd(meta.jsonLd);
  return meta;
}
