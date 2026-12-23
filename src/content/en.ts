import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [{ href: '#contact', label: 'Contact' }],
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
  offers: {
    heading: 'What I can do for you',
    offers: [
      {
        title: 'Build a web product from start to finish',
        text: 'From the first screen to the deployed system, including accounts, permissions and separate data for each customer. I led the build of a platform like this at TIVIT and am building Church on my own.',
      },
      {
        title: 'Build a fast website for your business',
        text: 'A site that explains what you do, loads quickly, can be read properly by search engines and makes it easy to contact you. See CSTI and Graziago Impressões.',
      },
      {
        title: 'Put AI to work inside your product',
        text: 'For example, reading documents and turning them into data your system can use. I built this at TIVIT as part of an identity platform.',
      },
    ],
    alts: {
      board: 'Church: building the January 2027 schedule',
      phone: 'Church on a phone: a volunteer’s next shift',
      csti: 'CSTI home page with the 3D office',
    },
    card: {
      title: 'Identity card',
      specimen: 'Specimen',
      form: 'New customer',
      fields: [
        ['Name', 'Ana Martins'],
        ['Date of birth', '14 Aug 1991'],
        ['Number', '000 000 000'],
        ['Valid until', 'Feb 2031'],
      ],
      filled: 'Filled in from the document',
      madeUp: 'Made-up document and data',
    },
  },
  how: {
    heading: 'AI agents write and review the code. I set the rules and make the decisions.',
    paragraphs: [
      'Every change starts from a written spec. AI builds it, AI reviews it, and automated tests run before it ships. I designed this process and I answer for what comes out of it.',
      'A real example: while working on Church’s speed, an agent noticed that if two leaders opened the same new schedule at the same moment, one of them would get an error. The product hadn’t even been released. The agent brought the decision to me, and the fix came with a test that recreates that exact moment.',
      'I run my work and my life with AI every day.',
    ],
    example: {
      leaders: ['Leader 1', 'Leader 2'],
      schedule: 'New schedule',
      same: 'Opened at the same moment',
      before: 'Before',
      after: 'After the fix',
      opening: 'Opening…',
      opens: 'Schedule opens',
      error: 'Gets an error',
    },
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
