// One shape for every language. Each section owns one key; `satisfies Content` in each language file
// makes a missing or extra field fail the type check, and so the build.
export interface HeroContent {
  name: string;
  title: string;
  headline: string;
  lead: string;
  portraitAlt: string;
  getInTouch: string;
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

// One row of the timeline. Only the roles told in full (Coforge, TIVIT) have `text`; the others are one line.
export interface JobContent {
  company: string;
  role: string;
  dates: string;
  text?: string;
}

// Experience: the career timeline in page order (newest first, matching `careerSpans`), then skills and education.
export interface ExperienceContent {
  heading: string;
  /** The timeline's right end, today. */
  now: string;
  jobs: [JobContent, JobContent, JobContent, JobContent, JobContent];
  skills: { heading: string; lines: [area: string, list: string][] };
  education: { heading: string; lines: string[] };
}

export interface Content {
  shell: ShellContent;
  seo: SeoContent;
  notFound: NotFoundContent;
  hero: HeroContent;
  offers: OffersContent;
  experience: ExperienceContent;
  contact: ContactContent;
}
