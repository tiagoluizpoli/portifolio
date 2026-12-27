import offers from './offers-pt';
import type { Content } from './types';

export default {
  shell: {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    links: [
      { href: '#work', label: 'Projetos', short: 'Projetos' },
      { href: '#offers', label: 'O que posso fazer', short: 'O que faço' },
      { href: '#how', label: 'Como trabalho', short: 'Como faço' },
      { href: '#experience', label: 'Experiência', short: 'Experiência' },
      { href: '#contact', label: 'Contato', short: 'Contato' },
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
    heading: 'Projetos',
    intro:
      'Alguns dos projetos de que participei. Uns são meus, outros fiz para outras pessoas. Em cada um você vê as telas funcionando, para que ele serve e o que eu fiz.',
    parts: ['O projeto', 'O que eu fiz'],
    projects: [
      {
        id: 'csti',
        name: 'CSTI',
        meta: ['Empresa parceira', 'No ar desde dezembro de 2026'],
        paragraphs: [
          'O objetivo deste site é trazer novos clientes para a CSTI. Ele explica redes, Wi-Fi, câmeras e controle de acesso em palavras que qualquer dono de empresa entende, para que ele veja por que cada serviço importa e peça um orçamento pelo WhatsApp.',
          'Fiz o design e o desenvolvimento, incluindo o escritório 3D interativo que mostra cada serviço funcionando. Se o aparelho não consegue rodar o 3D, entra uma imagem do escritório no lugar. Cada serviço também tem sua própria página, que os buscadores conseguem ler.',
        ],
        imageAlt: 'Página inicial da CSTI com o escritório 3D',
        link: { href: 'https://csticonsultoria.com.br', label: 'Visitar csticonsultoria.com.br' },
      },
      {
        id: 'church',
        name: 'Church',
        meta: ['Produto próprio', 'Em desenvolvimento', 'Nome provisório'],
        paragraphs: [
          'Igrejas dependem de voluntários, e alguém precisa definir quem serve, quando, e quem cobre quando algo muda. No Church, os voluntários informam quando podem, os líderes montam a escala a partir dessas respostas e os pedidos de troca são resolvidos no mesmo lugar.',
          'Faço tudo: decisões de produto, interface, backend, banco de dados e publicação. Os dados de cada igreja ficam separados dos das outras. O sistema também sugere quem serve onde, para o líder revisar. Com equipes grandes isso demorava, então agora ele só confere de novo o que cada escolha muda: num teste com dados fictícios, caiu de 4,2 para 0,7 segundo.',
        ],
        imageAlt: 'Church: montagem da escala de janeiro de 2027',
        note: 'Dados fictícios.',
      },
      {
        id: 'graziago',
        name: 'Graziago Impressões',
        meta: ['Serviço de impressão da minha família'],
        paragraphs: [
          'Esta página divulga o que fazemos: impressões, fotos, convites, plastificação e outros trabalhos em papel. O visitante escolhe o que precisa, vê uma estimativa e pode nos mandar a lista pelo WhatsApp.',
          'Para ela ficar na memória, coloquei algo para brincar: uma impressora que vai imprimindo cada item escolhido, com uma folha diferente para cada tipo de serviço. Se for uma digitalização, é a tampa que abre.',
        ],
        imageAlt: 'Página inicial da Graziago Impressões',
      },
    ],
  },
  offers,
  how: {
    heading: 'A IA me ajuda a escrever o código. A engenharia continua sendo minha.',
    lead: 'Isso não é vibe coding. Trabalho com software desde 2015 e uso essa experiência para decidir como tudo deve funcionar, o que pode dar errado e o que precisa ser seguro. Veja a mesma ideia: primeiro do jeito errado, depois do meu.',
    shortcut: 'Vibe coding',
    process: 'Do jeito que eu trabalho',
    broke: 'O erro vai para o ar junto.',
    stages: [
      ['Ideia', 'A IA traz opções e dúvidas, e eu escolho.'],
      ['Planejamento', 'Aqui eu não tenho pressa: a IA só escreve um bom código com um bom plano.'],
      ['Desenvolvimento', 'Agentes de IA trabalham lado a lado, dentro das regras que eu defini.'],
      ['Revisão', 'Outros agentes conferem se as minhas regras foram seguidas, e os erros voltam.'],
      ['Entrega', 'Vai para o ar quando eu aprovo.'],
    ],
    decisions: [
      { about: 'Telas', options: ['React', 'Vue'], chosen: 0 },
      { about: 'Servidor', options: ['Node.js', 'Go'], chosen: 0 },
      { about: 'Estrutura', options: ['MVC', 'Clean architecture'], chosen: 1 },
      { about: 'Dados', options: ['MongoDB', 'PostgreSQL'], chosen: 1 },
    ],
    checks: ['Testes', 'Linting', 'Segurança', 'Regras do projeto', 'Código legível'],
    motion: { pause: 'Pausar animação', play: 'Continuar animação' },
    page: {
      title: 'Pão fresco todo dia',
      text: 'Saindo do forno às 7h.',
      order: 'Pedir',
      ordered: 'Pedido feito',
      publish: 'Publicar',
      live: 'No ar',
      agent: 'IA',
      me: 'Eu',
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
        text: 'Trabalho na migração de uma grande plataforma SaaS do .NET Framework para o .NET moderno, parte por parte e com feature flags, enquanto os clientes continuam usando o sistema.',
      },
      {
        company: 'TIVIT',
        role: 'Engenheiro de Software Sênior',
        dates: 'Abr 2023 – Mar 2026',
        text: 'Liderei o desenvolvimento de uma plataforma multi-tenant de validação de identidade e prevenção a fraudes. Construímos do zero, eu e mais um engenheiro, e decidimos juntos a parte técnica.',
      },
      {
        company: 'Kronus Tecnologia',
        role: 'Engenheiro Full Stack, freelance',
        dates: '2022 – 2025',
        text: 'Sistemas web para pequenas empresas, do desenvolvimento ao suporte, incluindo consultas de crédito e de antecedentes.',
      },
      {
        company: 'Mobdec',
        role: 'Engenheiro Full Stack',
        dates: '2022 – 2023',
        text: 'Backend e portais internos de uma startup de realidade aumentada, além do processo de conversão dos modelos 3D.',
      },
      {
        company: 'Autônomo',
        role: 'Desenvolvedor de software desktop',
        dates: '2015 – 2022',
        text: 'Programas desktop para pequenas empresas: controle de ponto, relatórios de vendas, entrada de dados e até karaokê.',
      },
    ],
    skills: {
      heading: 'Competências',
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
          'Infraestrutura',
          'AWS, S3, Cognito, API Gateway, Fargate, DigitalOcean, GitLab CI/CD, Cloudflare, Firebase, GitHub Actions, Docker, Terraform, Bitbucket CI/CD, Bamboo, Grafana, OpenTelemetry',
        ],
        ['IA', 'OpenAI, Claude, Textract, Azure OpenAI, Rekognition, Azure Document Intelligence'],
        ['Testes', 'Vitest, Playwright, xUnit'],
      ],
    },
    education: {
      heading: 'Formação e idiomas',
      lines: [
        'Tecnólogo em Análise e Desenvolvimento de Sistemas, UNIASSELVI. Todas as matérias concluídas, diploma previsto para 2027.',
        'Português (nativo), inglês (proficiência profissional completa)',
      ],
    },
  },
  contact: {
    heading: 'Me conte o que você precisa.',
    text: 'Está contratando para o seu time ou procurando alguém para tocar um projeto? Os dois são bons motivos para me escrever.',
    topics: [
      { label: 'Tenho um projeto', opener: 'Oi, Tiago! Vi seu portfólio e queria conversar sobre um projeto.' },
      {
        label: 'Estou contratando',
        opener: 'Oi, Tiago! Vi seu portfólio e queria conversar sobre uma vaga no meu time.',
      },
      { label: 'Outro assunto', opener: 'Oi, Tiago! Vi seu portfólio e queria trocar uma ideia.' },
    ],
    messageLabel: 'Sua mensagem',
    to: 'Para:',
    subject: 'Vi seu portfólio',
    apps: [
      { app: 'whatsapp', label: 'Chamar no WhatsApp', note: 'Abre nossa conversa no WhatsApp com a mensagem pronta.' },
      { app: 'linkedin', label: 'LinkedIn', note: 'Copia a mensagem e abre meu perfil. Aí é só colar lá.' },
      { app: 'email', label: 'Email', note: 'Abre seu app de email com a mensagem pronta, para' },
    ],
    copied: { title: 'Mensagem copiada', next: 'Abrindo o LinkedIn. É só colar lá.' },
  },
} satisfies Content;
