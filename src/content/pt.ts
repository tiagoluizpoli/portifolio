import type { Content } from './types';

export default {
  shell: {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Trabalhos' },
      { href: '#contact', label: 'Contato' },
    ],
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
    downloadCv: 'Baixar currículo',
    intro:
      'Trabalho no backend, no frontend e na infraestrutura, então você fala com a mesma pessoa da primeira ideia ao sistema funcionando. Uso agentes de IA todos os dias, com especificações claras, testes automatizados e revisão antes de qualquer entrega. Quem responde pelo resultado sou eu.',
    counters: {
      since: 'Desenvolvo software desde 2015',
      allTimeContributions: (count) => `${count} contribuições no GitHub`,
      activeDaysLastYear: (count) => `${count} dias ativos no GitHub no último ano`,
    },
  },
  work: {
    heading: 'Trabalhos',
    projects: [
      {
        id: 'church',
        name: 'Church',
        meta: ['Produto próprio', 'Em desenvolvimento', 'Nome provisório'],
        paragraphs: [
          'Igrejas dependem de voluntários, e alguém precisa definir quem serve, quando, e quem cobre quando algo muda. No Church, os voluntários informam quando podem, os líderes montam a escala a partir dessas respostas e os pedidos de troca são resolvidos no mesmo lugar.',
          'Faço tudo: decisões de produto, interface, backend, banco de dados e publicação. Os dados de cada igreja ficam separados dos das outras.',
        ],
        imageAlt: 'Church: montagem da escala de janeiro de 2027',
        note: 'As telas usam dados fictícios.',
      },
      {
        id: 'csti',
        name: 'CSTI',
        meta: ['Empresa parceira', 'No ar desde dezembro de 2026'],
        paragraphs: [
          'O objetivo deste site é trazer novos clientes para a CSTI. Ele explica redes, Wi-Fi, câmeras e controle de acesso em palavras que qualquer dono de empresa entende, para que ele veja por que cada serviço importa e peça um orçamento pelo WhatsApp.',
          'Fiz o design e o desenvolvimento, incluindo o escritório 3D interativo que mostra cada serviço funcionando. Cada serviço também tem sua própria página, que os buscadores conseguem ler.',
        ],
        imageAlt: 'Página inicial da CSTI com o escritório 3D',
        link: { href: 'https://csticonsultoria.com.br', label: 'Visitar csticonsultoria.com.br' },
      },
      {
        id: 'graziago',
        name: 'Graziago Impressões',
        meta: ['Serviço de impressão da minha família'],
        paragraphs: [
          'Esta página divulga o que fazemos: impressões, fotos, convites, plastificação e outros trabalhos em papel. Para ela ficar na memória, coloquei algo para brincar: o visitante escolhe o que quer, uma impressora animada vai imprimindo e ele pode nos mandar a lista pelo WhatsApp.',
        ],
        imageAlt: 'Página inicial da Graziago Impressões',
      },
    ],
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
    video: { pause: 'Pausar vídeo', play: 'Reproduzir vídeo' },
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
  how: {
    heading: 'Agentes de IA escrevem e revisam o código. Eu defino as regras e tomo as decisões.',
    paragraphs: [
      'Toda mudança começa com uma especificação escrita. A IA constrói, a IA revisa e testes automatizados rodam antes da entrega. Eu criei esse processo e respondo pelo que sai dele.',
      'Um exemplo real: enquanto trabalhava na velocidade do Church, um agente percebeu que, se dois líderes abrissem a mesma escala nova no mesmo instante, um deles receberia um erro. O produto nem tinha sido lançado. O agente trouxe a decisão para mim, e a correção veio com um teste que recria exatamente esse momento.',
      'Uso IA todos os dias, no trabalho e na vida pessoal.',
    ],
    example: {
      leaders: ['Líder 1', 'Líder 2'],
      schedule: 'Nova escala',
      same: 'Os dois abrem ao mesmo tempo',
      before: 'Antes',
      after: 'Depois da correção',
      opening: 'Abrindo…',
      opens: 'Escala aberta',
      error: 'Deu erro',
    },
  },
  contact: {
    heading: 'Me conte o que você precisa.',
    text: 'Está contratando para o seu time ou procurando alguém para assumir um projeto? Os dois são bons motivos para me escrever.',
    apps: [
      { app: 'whatsapp', label: 'Chamar no WhatsApp' },
      { app: 'email', label: 'Enviar email' },
    ],
    downloadCv: 'Baixar currículo',
  },
} satisfies Content;
