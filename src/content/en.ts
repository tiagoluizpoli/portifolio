import type { Content } from './types';

export default {
  shell: {
    skip: 'Skip to content',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Work' },
      { href: '#offers', label: 'What I can do' },
      { href: '#how', label: 'How I work' },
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
        title: 'Put AI to work in your company',
        text: 'To draft replies, turn meetings into tasks, ask about your numbers or read documents, connected to the systems you already use.',
      },
    ],
    alts: {
      board: 'Church: building the February 2027 schedule',
      phone: 'Church on a phone: a volunteer’s next shift',
      csti: 'CSTI home page with the 3D office',
    },
    video: { pause: 'Pause video', play: 'Play video' },
    motion: { pause: 'Pause animation', play: 'Play animation' },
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
    },
    examples: {
      pick: 'Examples of AI at work',
      names: {
        reply: ['Customers', 'Answering a customer'],
        tasks: ['Meetings', 'From a meeting to tasks'],
        chart: ['Numbers', 'Asking your own numbers'],
        document: ['Documents', 'From a document to data'],
      },
      reply: {
        customer: 'Ana Martins',
        message: 'Hi! I bought a 110 V blender by mistake. Can I swap it for a 220 V one?',
        document: 'Exchange policy',
        before: 'Keep the item in its original box.',
        passage: 'Exchanges are free within 30 days.',
        after: 'Refunds are paid to the same card.',
        heading: 'Draft reply',
        draft: 'Hi Ana! Yes, exchanges are free within 30 days. Just bring the blender in its box.',
        source: 'Source:',
        approve: 'Approve and send',
        sent: 'Approved and sent by Paula',
      },
      tasks: {
        meeting: 'Monday meeting',
        lines: [
          {
            who: 'Rafael',
            before: 'I’ll ',
            task: 'fix the product page',
            when: 'by Thursday',
            date: 'Thu 4 Mar',
          },
          { who: 'Paula', before: 'I’ll ', task: 'call the supplier', when: 'tomorrow', date: 'Tue 2 Mar' },
          { who: 'Lia', before: 'I’ll ', task: 'count the 220 V stock', when: 'on Friday', date: 'Fri 5 Mar' },
        ],
        heading: 'Tasks',
      },
      chart: {
        question: 'Which product’s sales fell the most in February?',
        answer: 'The blender',
        detail: '84 sold, 38 fewer than in January',
        products: [
          ['Blender', 122, 84],
          ['Air fryer', 118, 131],
          ['Toaster', 76, 72],
          ['Coffee grinder', 51, 58],
        ],
        last: 'January',
        now: 'February',
        source: 'From the sales system',
      },
    },
  },
  how: {
    heading: 'AI agents write and review the code. I set the rules and make the decisions.',
    paragraphs: [
      'Every change starts from a written spec. AI builds it, AI reviews it, and automated tests run before it ships. I designed this process myself.',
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
    downloadCv: 'Download CV',
  },
} satisfies Content;
