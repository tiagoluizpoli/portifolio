// One shape for every language. Each section owns one key; `satisfies Content` in each language file
// makes a missing or extra field fail the type check, and so the build.
export interface HeroContent {
  name: string;
  title: string;
  headline: string;
  lead: string;
  portraitAlt: string;
  getInTouch: string;
  downloadCv: string;
  intro: string;
  counters: {
    since: string;
    // Each gets the number already formatted for its language.
    allTimeContributions: (count: string) => string;
    activeDaysLastYear: (count: string) => string;
  };
}

// The page shell around every section. `links` holds one line per section in the menu, in page order.
export interface ShellContent {
  skip: string;
  menu: string;
  links: { href: `#${string}`; label: string }[];
  // How the other language's link reads: its short visible label and the language's name for screen readers.
  otherLanguage: { label: string; name: string };
}

export type ContactApp = 'email' | 'whatsapp';

export interface ContactContent {
  heading: string;
  text: string;
  /** Labels in the order the buttons appear: the first is the language's preferred app. */
  apps: [{ app: ContactApp; label: string }, { app: ContactApp; label: string }];
  downloadCv: string;
}

export type WorkProjectId = 'church' | 'csti' | 'graziago';

export interface WorkProject {
  id: WorkProjectId;
  name: string;
  /** Short status facts, one per line. */
  meta: string[];
  paragraphs: string[];
  imageAlt: string;
  note?: string;
  link?: { href: string; label: string };
}

export interface WorkContent {
  heading: string;
  /** In page order; the first starts open. */
  projects: WorkProject[];
}

// What a search result and a shared link show; the title is the Hero's name and title.
export interface SeoContent {
  description: string;
  imageAlt: string;
}

export interface NotFoundContent {
  text: string;
  home: string;
}

export interface OfferContent {
  title: string;
  text: string;
}

// "What I can do for you": the three offers in page order, their pictures' descriptions, and the identity card,
// a made-up document whose fields the product's form fills in.
export interface OffersContent {
  heading: string;
  offers: [OfferContent, OfferContent, OfferContent];
  alts: { board: string; phone: string; csti: string };
  card: {
    title: string;
    specimen: string;
    form: string;
    fields: [string, string][];
    filled: string;
    madeUp: string;
  };
}

export interface Content {
  shell: ShellContent;
  seo: SeoContent;
  notFound: NotFoundContent;
  hero: HeroContent;
  work: WorkContent;
  offers: OffersContent;
  contact: ContactContent;
}
