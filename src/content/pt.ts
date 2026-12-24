import type { Content } from './types';

export default {
  shell: {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Trabalhos' },
      { href: '#offers', label: 'O que posso fazer' },
      { href: '#how', label: 'Como trabalho' },
      { href: '#experience', label: 'Experiência' },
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
    headline: {
      opening: 'Oi, eu sou o Tiago.',
      endings: [
        'Se importa para você, importa para mim.',
        'Seja qual for o projeto, dou o meu melhor.',
        'Fico do seu lado do começo ao fim.',
      ],
    },
    lead: 'Crio sites e aplicações web. Uso IA para ganhar tempo no dia a dia e dedicar esse tempo aos detalhes que fazem diferença.',
    portraitAlt: 'Retrato de Tiago Poli',
    getInTouch: 'Fale comigo',
    downloadCv: 'Baixar currículo',
    intro:
      'Eu cuido de tudo. Ajudo a amadurecer a ideia, faço o planejamento, crio o que aparece na tela (frontend), desenvolvo o que acontece nos bastidores (backend) e coloco tudo no ar (infraestrutura). Sou seu único ponto de contato, e o trabalho passa por testes e revisão antes de chegar até você.',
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
        title: 'Levar IA para a sua empresa',
        text: 'Para responder clientes, resumir reuniões, consultar números ou ler documentos, integrada aos sistemas que você já usa.',
      },
    ],
    alts: {
      board: 'Church: montagem da escala de fevereiro de 2027',
      phone: 'Church no celular: próxima escala do voluntário',
      csti: 'Página inicial da CSTI com o escritório 3D',
    },
    video: { pause: 'Pausar vídeo', play: 'Reproduzir vídeo' },
    motion: { pause: 'Pausar animação', play: 'Reproduzir animação' },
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
      filled: 'Preenchido a partir do documento',
    },
    examples: {
      pick: 'Exemplos de IA no trabalho',
      names: {
        reply: ['Clientes', 'Resposta para um cliente'],
        tasks: ['Reuniões', 'Da reunião às tarefas'],
        chart: ['Números', 'Pergunta sobre as vendas'],
        document: ['Documentos', 'Do documento ao cadastro'],
      },
      reply: {
        customer: 'Ana Martins',
        message: 'Oi! Comprei um liquidificador 110 V sem querer. Dá para trocar por um 220 V?',
        document: 'Política de trocas',
        before: 'Guarde o produto na caixa original.',
        passage: 'A troca é grátis em até 30 dias.',
        after: 'O estorno é feito no mesmo cartão.',
        heading: 'Rascunho da resposta',
        draft: 'Oi, Ana! Dá sim, a troca é grátis em até 30 dias. É só trazer o liquidificador na caixa.',
        source: 'Fonte:',
        approve: 'Aprovar e enviar',
        sent: 'Aprovado e enviado por Paula',
      },
      tasks: {
        meeting: 'Reunião de segunda',
        lines: [
          {
            who: 'Rafael',
            before: 'Consigo ',
            task: 'corrigir a página do produto',
            when: 'até quinta',
            date: 'qui, 4/3',
          },
          { who: 'Paula', before: 'Eu vou ', task: 'ligar para o fornecedor', when: 'amanhã', date: 'ter, 2/3' },
          { who: 'Lia', before: 'Posso ', task: 'contar o estoque de 220 V', when: 'na sexta', date: 'sex, 5/3' },
        ],
        heading: 'Tarefas',
      },
      chart: {
        question: 'Qual produto teve a maior queda nas vendas em fevereiro?',
        answer: 'O liquidificador',
        detail: '84 vendidos, 38 a menos que em janeiro',
        products: [
          ['Liquidificador', 122, 84],
          ['Air fryer', 118, 131],
          ['Torradeira', 76, 72],
          ['Moedor de café', 51, 58],
        ],
        last: 'Janeiro',
        now: 'Fevereiro',
        source: 'Do sistema de vendas',
      },
    },
  },
  how: {
    heading: 'Agentes de IA escrevem e revisam o código. Eu defino as regras e tomo as decisões.',
    paragraphs: [
      'Toda mudança começa com uma especificação escrita. A IA constrói, a IA revisa e testes automatizados rodam antes da entrega. Fui eu que criei esse processo.',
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
  experience: {
    heading: 'Experiência',
    now: 'hoje',
    jobs: [
      {
        company: 'Coforge',
        role: 'Engenheiro de Software Sênior',
        dates: 'Mar 2026 – Atual',
        text: 'Trabalhei na migração de uma grande plataforma SaaS do .NET Framework para o .NET moderno, parte por parte e com feature flags, enquanto os clientes continuavam usando o sistema.',
      },
      {
        company: 'TIVIT',
        role: 'Engenheiro de Software Sênior',
        dates: 'Abr 2023 – Mar 2026',
        text: 'Liderei o desenvolvimento de uma plataforma multi-tenant de validação de identidade, prevenção a fraudes e leitura de documentos. Outro engenheiro e eu a construímos do zero e tomamos juntos as decisões técnicas.',
      },
      { company: 'Kronus Tecnologia', role: 'Engenheiro Full Stack, freelance', dates: '2022 – 2025' },
      { company: 'Mobdec', role: 'Engenheiro Full Stack', dates: '2022 – 2023' },
      { company: 'Autônomo', role: 'Desenvolvedor de software desktop', dates: '2015 – 2022' },
    ],
    skills: {
      heading: 'Competências',
      lines: [
        ['Backend', 'Node.js, TypeScript, .NET, C#, PostgreSQL, SQL Server, MongoDB'],
        ['Frontend', 'React, Angular, TypeScript'],
        ['Infraestrutura', 'AWS, Docker, Terraform, CI/CD'],
        ['IA', 'OpenAI, Azure OpenAI, Claude, leitura de documentos com Textract e Azure Document Intelligence'],
      ],
    },
    education: {
      heading: 'Formação e idiomas',
      lines: [
        'Tecnólogo em Análise e Desenvolvimento de Sistemas, UNIASSELVI. Disciplinas concluídas, conclusão prevista para 2027.',
        'Português (nativo), inglês (proficiência profissional completa)',
      ],
    },
  },
  contact: {
    heading: 'Me conte o que você precisa.',
    text: 'Está contratando para o seu time ou procurando alguém para tocar um projeto? Os dois são bons motivos para me escrever.',
    apps: [
      { app: 'whatsapp', label: 'Chamar no WhatsApp' },
      { app: 'email', label: 'Mandar um email' },
    ],
    downloadCv: 'Baixar currículo',
  },
} satisfies Content;
