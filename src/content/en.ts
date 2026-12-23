import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Work' },
      { href: '#contact', label: 'Contact' },
    ],
    otherLanguage: { label: 'PT', name: 'Português' },
  },
  hero: {
    name: 'Tiago Poli',
    title: 'Senior Software Engineer',
    headline: 'I help companies run better with technology, and I care how it turns out.',
    lead: 'Sometimes that means building something new. Sometimes the right tool already exists, and I help you put it to work.',
    portraitAlt: 'Portrait of Tiago Poli',
    getInTouch: 'Get in touch',
    intro:
      'I work on the backend, the frontend and the infrastructure, so you talk to the same person from the first idea to the running system. I use AI agents every day, with clear specs, automated tests and review before anything ships. I answer for the result.',
    counters: {
      since: 'Building software since 2015',
      allTimeContributions: (count) => `${count} GitHub contributions`,
      activeDaysLastYear: (count) => `Active on GitHub on ${count} days in the last year`,
    },
  },
  work: {
    heading: 'Work',
    projects: [
      {
        id: 'church',
        name: 'Church',
        meta: ['My own product', 'In development', 'Temporary name'],
        paragraphs: [
          'Churches run on volunteers, and someone has to work out who serves, when, and who covers when plans change. In Church, volunteers say when they are available, leaders build the schedule from those answers, and swap requests are handled in the same place.',
          'I do all of it: product decisions, interface, backend, database and deployment. Each church’s data is kept separate from the others.',
        ],
        imageAlt: 'Church: building the January 2027 schedule',
        note: 'Screenshots use made-up data.',
      },
      {
        id: 'csti',
        name: 'CSTI',
        meta: ['Partner company', 'Live since December 2026'],
        paragraphs: [
          'The goal of this site is to bring CSTI new customers. It explains networks, Wi-Fi, cameras and access control in words any business owner understands, so they can see why each one matters and ask for a quote on WhatsApp.',
          'I designed and built it, including the interactive 3D office that shows each service at work. Every service also has its own page that search engines can read.',
        ],
        imageAlt: 'CSTI home page with the 3D office',
        link: { href: 'https://csticonsultoria.com.br', label: 'Visit csticonsultoria.com.br' },
      },
      {
        id: 'graziago',
        name: 'Graziago Impressões',
        meta: ['My family’s print service'],
        paragraphs: [
          'This page advertises what we do: printing, photos, invitations, lamination and other paper work. To make it memorable, I added something to play with: visitors pick what they want, an animated printer prints it as they go, and they can send us the list by WhatsApp.',
        ],
        imageAlt: 'Graziago Impressões home page',
      },
    ],
  },
  contact: {
    heading: 'Tell me what you need.',
    text: 'Hiring for your team, or looking for someone to take on a project? Either is a good reason to write.',
    apps: [
      { app: 'email', label: 'Send an email' },
      { app: 'whatsapp', label: 'WhatsApp' },
    ],
  },
} satisfies Content;
