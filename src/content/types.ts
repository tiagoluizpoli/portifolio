// One shape for every language. Each section owns one key; `satisfies Content` in each language file
// makes a missing or extra field fail the type check, and so the build.
export interface HeroContent {
  name: string;
  title: string;
  headline: string;
}

export type ContactApp = 'email' | 'whatsapp';

export interface ContactContent {
  heading: string;
  text: string;
  /** Labels in the order the buttons appear: the first is the language's preferred app. */
  apps: [{ app: ContactApp; label: string }, { app: ContactApp; label: string }];
}

export interface Content {
  hero: HeroContent;
  contact: ContactContent;
}
