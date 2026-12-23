import type { Content } from './types';

export default {
  hero: {
    name: 'Tiago Poli',
    title: 'Senior Software Engineer',
    headline: 'I help companies run better with technology, and I care how it turns out.',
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
