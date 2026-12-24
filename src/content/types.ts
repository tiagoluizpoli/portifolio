// One shape for every language. Each section owns one key; `satisfies Content` in each language file
// makes a missing or extra field fail the type check, and so the build.
export interface HeroContent {
  name: string;
  title: string;
  /** One opening, and the endings that take turns after it. */
  headline: { opening: string; endings: string[] };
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
  video: { pause: string; play: string };
  motion: { pause: string; play: string };
  card: {
    title: string;
    specimen: string;
    form: string;
    fields: [string, string][];
    filled: string;
  };
  examples: ExamplesContent;
}

// The AI offer's examples, in playing order. All their data is made up.
export interface ExamplesContent {
  /** Names the picker for screen readers. */
  pick: string;
  names: Record<'reply' | 'tasks' | 'chart' | 'document', [tab: string, full: string]>;
  reply: {
    customer: string;
    message: string;
    /** The company's own document: what stands around the passage that answers, and the passage. */
    document: string;
    before: string;
    passage: string;
    after: string;
    heading: string;
    draft: string;
    source: string;
    approve: string;
    sent: string;
  };
  tasks: {
    meeting: string;
    /** `before` + `task` + `when` is the sentence said; the list shows `task` with a capital, `who` and `date`. */
    lines: { who: string; before: string; task: string; when: string; date: string }[];
    heading: string;
  };
  chart: {
    question: string;
    answer: string;
    detail: string;
    /** Units sold last month and this month; `answer` names the first one. */
    products: [name: string, last: number, now: number][];
    last: string;
    now: string;
    source: string;
  };
}

// "How I work": the bold line, three paragraphs, and the labels of the Church example, where two leaders open the
// same new schedule at once, before and after the fix.
export interface HowContent {
  heading: string;
  paragraphs: [string, string, string];
  example: {
    leaders: [string, string];
    schedule: string;
    same: string;
    before: string;
    after: string;
    opening: string;
    opens: string;
    error: string;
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
  work: WorkContent;
  offers: OffersContent;
  how: HowContent;
  experience: ExperienceContent;
  contact: ContactContent;
}
