import type { Content } from './content/schemas';

export const locales = ['en', 'pt'] as const;
export type Locale = (typeof locales)[number];

const en = {
  whatsapp: 'Message on WhatsApp',
  downloadCv: 'Download CV',
  localTime: 'local time',
  photoAlt: 'Portrait of Tiago',
  languageName: 'English',
  languageLabel: 'Language',
  menu: 'Sections',
  skipToContent: 'Skip to content',
  stats: '{contributions} contributions in the last year · {repos} public repositories · mostly {languages}',
  learnMore: 'Learn more',
  now: 'Now',
  present: 'Present',
  nav: { projects: 'Projects', experience: 'Experience', skills: 'Skills', about: 'About', contact: 'Contact' },
  education: 'Education',
  languages: 'Languages',
  status: {
    'production-active': 'In production · Actively developed',
    production: 'In production',
    'coming-soon': 'Coming soon',
  } satisfies Record<Content['showcase']['projects'][number]['status'], string>,
};

type Dictionary = typeof en;

/** Fixed interface text; content lives in Postgres. A missing key in any locale fails typecheck. */
export const ui: Record<Locale, Dictionary> = {
  en,
  pt: {
    whatsapp: 'Conversar no WhatsApp',
    downloadCv: 'Baixar CV',
    localTime: 'horário local',
    photoAlt: 'Retrato de Tiago',
    languageName: 'Português',
    languageLabel: 'Idioma',
    menu: 'Seções',
    skipToContent: 'Pular para o conteúdo',
    stats: '{contributions} contribuições no último ano · {repos} repositórios públicos · principalmente {languages}',
    learnMore: 'Saiba mais',
    now: 'Agora',
    present: 'Atual',
    nav: { projects: 'Projetos', experience: 'Experiência', skills: 'Habilidades', about: 'Sobre', contact: 'Contato' },
    education: 'Formação',
    languages: 'Idiomas',
    status: {
      'production-active': 'Em produção · Em evolução ativa',
      production: 'Em produção',
      'coming-soon': 'Em breve',
    },
  },
};
