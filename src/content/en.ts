import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [
      { href: '#experience', label: 'Experience' },
      { href: '#contact', label: 'Contact' },
    ],
    otherLanguage: { label: 'PT', name: 'Português' },
  },
  seo: {
    description:
      'Senior software engineer working across backend, frontend and infrastructure. See my work and get in touch.',
    imageAlt: 'Tiago Poli, Senior Software Engineer',
  },
  notFound: { text: "This page doesn't exist.", home: 'Go to the home page' },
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
  experience: {
    heading: 'Experience',
    now: 'now',
    jobs: [
      {
        company: 'Coforge',
        role: 'Senior Software Engineer',
        dates: 'Mar 2026 – Present',
        text: 'Worked on moving a large SaaS platform from .NET Framework to modern .NET, piece by piece behind feature flags, while customers kept using it.',
      },
      {
        company: 'TIVIT',
        role: 'Senior Software Engineer',
        dates: 'Apr 2023 – Mar 2026',
        text: 'Led the development of a multi-tenant platform for identity checks, fraud prevention and document reading. One other engineer and I built it from scratch and made the technical decisions together.',
      },
      { company: 'Kronus Tecnologia', role: 'Full Stack Engineer, freelance', dates: '2022 – 2025' },
      { company: 'Mobdec', role: 'Full Stack Engineer', dates: '2022 – 2023' },
      { company: 'Self-employed', role: 'Desktop software developer', dates: '2015 – 2022' },
    ],
    skills: {
      heading: 'Skills',
      lines: [
        ['Backend', 'Node.js, TypeScript, .NET, C#, PostgreSQL, SQL Server, MongoDB'],
        ['Frontend', 'React, Angular, TypeScript'],
        ['Infrastructure', 'AWS, Docker, Terraform, CI/CD'],
        ['AI', 'OpenAI, Azure OpenAI, Claude, document reading with Textract and Azure Document Intelligence'],
      ],
    },
    education: {
      heading: 'Education and languages',
      lines: [
        'Associate Degree in Systems Analysis and Development, UNIASSELVI. Coursework completed, degree expected in 2027.',
        'Portuguese (native), English (full professional)',
      ],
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
