import type offers from './offers-en';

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
  /** `short` is the name under its icon in the phone's bar. */
  links: { href: `#${string}`; label: string; short: string }[];
  // How the other language's link reads: its short visible label and the language's name for screen readers.
  otherLanguage: { label: string; name: string };
}

export type ContactApp = 'email' | 'whatsapp' | 'linkedin';

interface ContactTopic {
  label: string;
  opener: string;
}

interface ContactButton {
  app: ContactApp;
  label: string;
  note: string;
}

export interface ContactContent {
  heading: string;
  text: string;
  /** What the visitor wants, each with the message opening it writes. The first is the one the page starts with. */
  topics: [ContactTopic, ...ContactTopic[]];
  messageLabel: string;
  /** The email's "To:" and its subject line. */
  to: string;
  subject: string;
  /** In the order the buttons appear: the first is the language's preferred app. `note` says what the button does. */
  apps: [ContactButton, ...ContactButton[]];
  /** Shown once the message is on the clipboard, for LinkedIn. */
  copied: { title: string; next: string };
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
  intro: string;
  /** On phones a project's two paragraphs take turns, under these names. */
  parts: [string, string];
  /** In page order. */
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

// "Things I can help you with": the offers and their examples, in the shape of the English file.
export type OffersContent = typeof offers;

// "How I work": one page made twice, quickly and over Tiago's five stages, and the words inside those pages.
export interface HowContent {
  heading: string;
  lead: string;
  shortcut: string;
  process: string;
  broke: string;
  stages: [title: string, text: string][];
  /** What is decided while planning: the two options, and the index of the one that stays. */
  decisions: { about: string; options: [string, string]; chosen: number }[];
  checks: string[];
  motion: { pause: string; play: string };
  page: Record<'title' | 'text' | 'order' | 'ordered' | 'publish' | 'live' | 'agent' | 'me', string>;
}

// One row of the timeline.
export interface JobContent {
  company: string;
  role: string;
  dates: string;
  text: string;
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
