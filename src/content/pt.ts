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
      'Projetos em que atuo, meus e de outras pessoas. Uns já estão no ar, outros em construção. Veja cada um funcionando, para que serve e qual é a minha parte.',
    parts: ['O projeto', 'O que eu fiz'],
    projects: [
      {
        id: 'csti',
        name: 'CSTI',
        meta: ['Empresa parceira', 'No ar desde dezembro de 2026'],
        paragraphs: [
          'O objetivo deste site é trazer clientes novos para a CSTI. Ele apresenta redes, Wi-Fi, câmeras e controle de acesso com a informação técnica que o especialista procura e a clareza que o dono da empresa precisa. O orçamento é pedido pelo WhatsApp.',
          'Fiz o design e o desenvolvimento, inclusive o escritório 3D interativo, que mostra cada serviço funcionando. Se o aparelho não consegue rodar o 3D, aparece uma imagem no lugar. Também cuidei do SEO: cada serviço tem uma página própria, com dados estruturados, para ser encontrado no Google.',
        ],
        imageAlt: 'Página inicial da CSTI com o escritório 3D',
        link: { href: 'https://csticonsultoria.com.br', label: 'Visitar csticonsultoria.com.br' },
      },
      {
        id: 'church',
        name: 'Church',
        meta: ['Produto próprio', 'Em desenvolvimento', 'Nome provisório'],
        paragraphs: [
          'Um sistema para o dia a dia da igreja, feito módulo por módulo. No primeiro, os voluntários avisam quando podem servir, os líderes montam a escala com base nisso e as trocas se resolvem ali mesmo. O próximo é o check-in do ministério infantil.',
          'Faço tudo: decisões de produto, interface, backend, banco de dados e publicação. Os dados de uma igreja não se misturam com os das outras. O sistema também sugere quem escalar em cada função, e o líder revisa. Com equipes grandes isso demorava. Agora ele só recalcula o que muda: num teste com dados fictícios, caiu de 4,2 para 0,7 segundo.',
        ],
        imageAlt: 'Church: montagem da escala de janeiro de 2027',
        note: 'Dados fictícios.',
      },
      {
        id: 'graziago',
        name: 'Graziago Impressões',
        meta: ['Serviço de impressão da minha família'],
        paragraphs: [
          'Esta página divulga o que fazemos: impressões, fotos, convites, plastificação e outros serviços em papel. O cliente escolhe o que precisa, vê uma estimativa e pode mandar a lista pelo WhatsApp.',
          'Para a página ficar na memória, criei uma impressora que vai imprimindo cada item escolhido, com uma folha diferente para cada tipo de serviço. Se for digitalização, a tampa abre.',
        ],
        imageAlt: 'Página inicial da Graziago Impressões',
        link: { href: 'https://graziago-impressoes.lunalabs.com.br', label: 'Visitar a Graziago Impressões' },
      },
    ],
  },
  offers,
  how: {
    heading: 'A IA me ajuda a escrever o código. A engenharia fica por minha conta.',
    lead: 'Isso não é vibe coding. Trabalho com software desde 2015 e uso essa experiência para decidir como tudo vai funcionar e prever o que pode dar errado, sempre priorizando a segurança. Veja a mesma ideia feita de dois jeitos: o errado e o meu.',
    shortcut: 'Vibe coding',
    process: 'Do meu jeito',
    broke: 'O erro vai para o ar junto.',
    stages: [
      ['Ideia', 'A IA traz opções e levanta dúvidas. A decisão é minha.'],
      ['Planejamento', 'Dedico tempo a esta etapa. Sem um bom plano, a IA não escreve um bom código.'],
      ['Desenvolvimento', 'Vários agentes de IA trabalham ao mesmo tempo, seguindo as regras que eu defini.'],
      ['Revisão', 'Outros agentes conferem se as minhas regras foram seguidas. O que tem erro volta para correção.'],
      ['Entrega', 'Só vai para o ar quando eu aprovo.'],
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
      title: 'Pão quente todo dia',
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
        text: 'Trabalho na migração de uma grande plataforma SaaS, do .NET Framework para o .NET moderno. Ela é feita por partes, com feature flags, enquanto os clientes continuam usando o sistema.',
      },
      {
        company: 'TIVIT',
        role: 'Engenheiro de Software Sênior',
        dates: 'Abr 2023 – Mar 2026',
        text: 'Liderei o desenvolvimento de uma plataforma multi-tenant de validação de identidade e prevenção a fraudes. Éramos eu e mais um engenheiro: construímos tudo do zero e tomamos juntos as decisões técnicas.',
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
        'Português (nativo), inglês (fluente)',
      ],
    },
  },
  contact: {
    heading: 'Me conta do que você precisa.',
    text: 'Tem uma vaga no seu time ou um projeto para tirar do papel? Me chama, vamos conversar.',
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
      { app: 'email', label: 'E-mail', note: 'Abre seu app de e-mail com a mensagem pronta, para' },
    ],
    copied: { title: 'Mensagem copiada', next: 'Abrindo o LinkedIn. É só colar lá.' },
  },
} satisfies Content;
