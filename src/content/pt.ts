import type { Content } from './types';

export default {
  shell: {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    links: [{ href: '#contact', label: 'Contato' }],
    otherLanguage: { label: 'EN', name: 'English' },
  },
  seo: {
    description:
      'Engenheiro de software sênior em backend, frontend e infraestrutura. Veja meus trabalhos e fale comigo.',
    imageAlt: 'Tiago Poli, Engenheiro de Software Sênior',
  },
  notFound: { text: 'Essa página não existe.', home: 'Ir para o início' },
  hero: {
    name: 'Tiago Poli',
    title: 'Engenheiro de Software Sênior',
    headline: 'Ajudo empresas a funcionar melhor com tecnologia e me importo de verdade com o resultado.',
    lead: 'Às vezes, isso significa criar algo novo. Às vezes, a ferramenta certa já existe, e eu ajudo a colocá-la em uso.',
    portraitAlt: 'Retrato de Tiago Poli',
    getInTouch: 'Fale comigo',
    intro:
      'Trabalho no backend, no frontend e na infraestrutura, então você fala com a mesma pessoa da primeira ideia ao sistema funcionando. Uso agentes de IA todos os dias, com especificações claras, testes automatizados e revisão antes de qualquer entrega. Quem responde pelo resultado sou eu.',
    counters: {
      since: 'Desenvolvo software desde 2015',
      allTimeContributions: (count) => `${count} contribuições no GitHub`,
      activeDaysLastYear: (count) => `${count} dias ativos no GitHub no último ano`,
    },
  },
  offers: {
    heading: 'O que posso fazer por você',
    offers: [
      {
        title: 'Criar um produto web do começo ao fim',
        text: 'Da primeira tela ao sistema publicado, com contas, permissões e dados separados por cliente. Liderei o desenvolvimento de uma plataforma assim na TIVIT e estou construindo o Church por conta própria.',
      },
      {
        title: 'Criar um site rápido para a sua empresa',
        text: 'Um site que explica o que você faz, carrega rápido, pode ser lido corretamente pelos buscadores e facilita o contato. Veja a CSTI e a Graziago Impressões.',
      },
      {
        title: 'Colocar IA para trabalhar dentro do seu produto',
        text: 'Por exemplo, ler documentos e transformá-los em dados que o seu sistema consegue usar. Fiz isso na TIVIT, como parte de uma plataforma de identidade.',
      },
    ],
    alts: {
      board: 'Church: montagem da escala de janeiro de 2027',
      phone: 'Church no celular: próxima escala do voluntário',
      csti: 'Página inicial da CSTI com o escritório 3D',
    },
    card: {
      title: 'RG',
      specimen: 'Modelo',
      form: 'Cadastro de cliente',
      fields: [
        ['Nome', 'Ana Martins'],
        ['Data de nascimento', '14/08/1991'],
        ['Número', '000.000.000'],
        ['Validade', '02/2031'],
      ],
      filled: 'Preenchido com os dados do documento',
      madeUp: 'Documento e dados fictícios',
    },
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
