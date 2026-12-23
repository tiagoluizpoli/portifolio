// One shape for every language. Each section owns one key; `satisfies Content` in each language file
// makes a missing or extra field fail the type check, and so the build.
export interface HeroContent {
  name: string;
  title: string;
  headline: string;
}

export interface Content {
  hero: HeroContent;
}
