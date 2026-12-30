import offers from './offers-en';
import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Projects', short: 'Projects' },
      { href: '#offers', label: 'What I can do', short: 'What I do' },
      { href: '#how', label: 'How I work', short: 'How I work' },
      { href: '#experience', label: 'Experience', short: 'Experience' },
      { href: '#contact', label: 'Contact', short: 'Contact' },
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
    headline: {
      opening: 'Hi, I’m Tiago.',
      endings: [
        'If it matters to you, it matters to me.',
        'Whatever the project, you get my best.',
        'I’m with you from start to finish.',
      ],
    },
    lead: 'I build websites and web applications. I use AI to work faster and spend the time I save on the details that matter.',
    portraitAlt: 'Portrait of Tiago Poli',
    getInTouch: 'Get in touch',
    downloadCv: 'Download CV',
    intro:
      'I take care of the whole thing. I help you shape the idea, plan the work, build what you see on the screen (frontend), develop what happens behind the scenes (backend) and put it all online (infrastructure). I’m your one point of contact, and the work goes through testing and review before it reaches you.',
    counters: {
      since: 'Building software since 2015',
      allTimeContributions: (count) => `${count} GitHub contributions`,
      activeDaysLastYear: (count) => `Active on GitHub on ${count} days in the last year`,
    },
  },
  work: {
    heading: 'Projects',
    intro:
      'Projects I work on, my own and other people’s. Some are live, others are still being built. See each one running, what it’s for and what my part is.',
    parts: ['The project', 'What I did'],
    projects: [
      {
        id: 'csti',
        name: 'CSTI',
        meta: ['Partner company', 'Live since December 2026'],
        paragraphs: [
          'The goal of this site is to bring CSTI new customers. It presents networks, Wi-Fi, cameras and access control with the technical detail a specialist looks for and the clarity a business owner needs. Quotes are requested on WhatsApp.',
          'I designed and built it, including the interactive 3D office that shows each service at work. If a device can’t run the 3D, a picture of the office takes its place. I also took care of the SEO: every service has its own page, with structured data, so it can be found on Google.',
        ],
        imageAlt: 'CSTI home page with the 3D office',
        link: { href: 'https://csticonsultoria.com.br', label: 'Visit csticonsultoria.com.br' },
      },
      {
        id: 'church',
        name: 'Church',
        meta: ['My own product', 'In development', 'Temporary name'],
        paragraphs: [
          'One place for a church to run its day-to-day work, built one module at a time. In the first, volunteers say when they are available, leaders build the schedule from those answers, and swap requests are handled in the same place. Kids’ check-in comes next.',
          'I do all of it: product decisions, interface, backend, database and deployment. Each church’s data is kept separate from the others. The app can also suggest who serves where, for the leader to review. That was slow with large teams, so now it rechecks only what each choice changes: 4.2 seconds became 0.7 in a test with made-up data.',
        ],
        imageAlt: 'Church: building the January 2027 schedule',
        note: 'Made-up data. The interface is in Portuguese.',
      },
      {
        id: 'graziago',
        name: 'Graziago Impressões',
        meta: ['My family’s print service'],
        paragraphs: [
          'This page advertises what we do: printing, photos, invitations, lamination and other paper work. Visitors pick what they need, see an estimate and can send us the list by WhatsApp.',
          'To make it memorable, I added something to play with: a printer that prints each item as it’s picked, with a different sheet for each kind of job. Pick a scan and its lid opens instead.',
        ],
        imageAlt: 'Graziago Impressões home page',
        link: { href: 'https://graziago-impressoes.lunalabs.com.br', label: 'Visit Graziago Impressões' },
      },
    ],
  },
  offers,
  how: {
    heading: 'AI helps me write the code. The engineering is still my job.',
    lead: 'This isn’t vibe coding. I’ve been building software since 2015, and I use that experience to decide how things should work and foresee what could go wrong, always putting security first. Here is the same idea done wrong, then done my way.',
    shortcut: 'Vibe coding',
    process: 'The way I work',
    broke: 'The mistake goes online with it.',
    stages: [
      ['Idea', 'AI raises options and doubts, and I choose.'],
      ['Plan', 'I take my time here. AI only writes good code when the plan is good.'],
      ['Build', 'AI agents work side by side, inside the rules I set.'],
      ['Review', 'Other agents check it against my rules, and mistakes go back to be fixed.'],
      ['Release', 'It goes online when I say so.'],
    ],
    // What is decided while planning: the two options, and which one stays.
    decisions: [
      { about: 'Screens', options: ['React', 'Vue'], chosen: 0 },
      { about: 'Server', options: ['Node.js', 'Go'], chosen: 0 },
      { about: 'Structure', options: ['MVC', 'Clean architecture'], chosen: 1 },
      { about: 'Data', options: ['MongoDB', 'PostgreSQL'], chosen: 1 },
    ],
    checks: ['Tests', 'Linting', 'Security', 'Project rules', 'Readable code'],
    motion: { pause: 'Pause animation', play: 'Play animation' },
    page: {
      title: 'Fresh bread every day',
      text: 'Out of the oven at 7.',
      order: 'Order',
      ordered: 'Ordered',
      publish: 'Publish',
      live: 'Online',
      agent: 'AI',
      me: 'Me',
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
        text: 'Working on moving a large SaaS platform from .NET Framework to modern .NET, piece by piece behind feature flags, while customers keep using it.',
      },
      {
        company: 'TIVIT',
        role: 'Senior Software Engineer',
        dates: 'Apr 2023 – Mar 2026',
        text: 'Led the development of a multi-tenant platform for identity checks and fraud prevention. One other engineer and I built it from scratch and made the technical decisions together.',
      },
      {
        company: 'Kronus Tecnologia',
        role: 'Full Stack Engineer, freelance',
        dates: '2022 – 2025',
        text: 'Web systems for small businesses, from development to support, including credit and background checks.',
      },
      {
        company: 'Mobdec',
        role: 'Full Stack Engineer',
        dates: '2022 – 2023',
        text: 'Backend and internal portals for an augmented reality startup, plus the pipeline that converted its 3D models.',
      },
      {
        company: 'Self-employed',
        role: 'Desktop software developer',
        dates: '2015 – 2022',
        text: 'Desktop tools for small businesses: time tracking, sales reports, data entry and even karaoke.',
      },
    ],
    skills: {
      heading: 'Skills',
      lines: [
        [
          'Backend',
          'Node.js, TypeScript, .NET, C#, Python, Fastify, Express, Zod, NestJS, Better Auth, Drizzle, Prisma, PostgreSQL, SQL Server, SQLite, MongoDB, DynamoDB',
        ],
        [
          'Frontend',
          'React, TypeScript, Next.js, Angular, TanStack Query, Tailwind, TanStack Form, MUI, TanStack Router, shadcn/ui, TanStack Table',
        ],
        [
          'Infrastructure',
          'AWS, S3, Cognito, API Gateway, Fargate, DigitalOcean, GitLab CI/CD, Cloudflare, Firebase, GitHub Actions, Docker, Terraform, Bitbucket CI/CD, Bamboo, Grafana, OpenTelemetry',
        ],
        ['AI', 'OpenAI, Claude, Textract, Azure OpenAI, Rekognition, Azure Document Intelligence'],
        ['Testing', 'Vitest, Playwright, xUnit'],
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
    text: 'Have an opening on your team, or a project you want to get off the ground? Message me and let’s talk.',
    topics: [
      { label: 'I’m hiring', opener: 'Hi Tiago! I saw your portfolio and I’d like to talk about a role on my team.' },
      { label: 'I have a project', opener: 'Hi Tiago! I saw your portfolio and I’d like to talk about a project.' },
      { label: 'Something else', opener: 'Hi Tiago! I saw your portfolio and I’d like to have a chat.' },
    ],
    messageLabel: 'Your message',
    to: 'To:',
    subject: 'Hello from your portfolio',
    apps: [
      {
        app: 'linkedin',
        label: 'Message on LinkedIn',
        note: 'Copies this message and opens my profile, so you can paste it there.',
      },
      { app: 'whatsapp', label: 'WhatsApp', note: 'Opens our WhatsApp chat with this message ready to send.' },
      { app: 'email', label: 'Email', note: 'Opens your email app with this message, to' },
    ],
    copied: { title: 'Message copied', next: 'Opening LinkedIn. Just paste it there.' },
  },
} satisfies Content;
