import type { Content } from './types';

export default {
  hero: {
    name: 'Tiago Poli',
    title: 'Engenheiro de Software Sênior',
    headline: 'Ajudo empresas a funcionar melhor com tecnologia e me importo de verdade com o resultado.',
  },
  contact: {
    heading: 'Me conte o que você precisa.',
    text: 'Está contratando para o seu time ou procurando alguém para assumir um projeto? Os dois são bons motivos para me escrever.',
    apps: [
      { app: 'whatsapp', label: 'Chamar no WhatsApp' },
      { app: 'email', label: 'Enviar email' },
    ],
  },
} satisfies Content;
