import en from './en';
import pt from './pt';
import type { Content } from './types';

export const languages = {
  en: { htmlLang: 'en', content: en },
  pt: { htmlLang: 'pt-BR', content: pt },
} as const satisfies Record<string, { htmlLang: string; content: Content }>;

export type Lang = keyof typeof languages;
