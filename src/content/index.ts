import en from './en';
import pt from './pt';
import type { Content } from './types';

export const languages = {
  en: { htmlLang: 'en', path: '/', content: en },
  pt: { htmlLang: 'pt-BR', path: '/pt/', content: pt },
} as const satisfies Record<string, { htmlLang: string; path: string; content: Content }>;

export type Lang = keyof typeof languages;

// Two languages, so the other one is the language switch's target.
export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'pt' : 'en');
