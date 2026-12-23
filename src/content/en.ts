import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [],
    otherLanguage: { label: 'PT', name: 'Português' },
  },
  hero: {
    name: 'Tiago Poli',
    title: 'Senior Software Engineer',
    headline: 'I help companies run better with technology, and I care how it turns out.',
    lead: 'Sometimes that means building something new. Sometimes the right tool already exists, and I help you put it to work.',
    portraitAlt: 'Portrait of Tiago Poli',
    intro:
      'I work on the backend, the frontend and the infrastructure, so you talk to the same person from the first idea to the running system. I use AI agents every day, with clear specs, automated tests and review before anything ships. I answer for the result.',
    counters: {
      since: 'Building software since 2015',
      allTimeContributions: (count) => `${count} GitHub contributions`,
      activeDaysLastYear: (count) => `Active on GitHub on ${count} days in the last year`,
    },
  },
} satisfies Content;
