// PROTOTYPE copy for the "How I work" section, shared by its variants.
const en = {
  heading: 'AI helps me write the code. The engineering is still my job.',
  lead: 'This isn’t vibe coding. I’ve been building software since 2015, and I use that experience to decide how things should work, what could go wrong and what has to be secure. Here is the same idea done wrong, then done my way.',
  shortcut: 'Vibe coding',
  process: 'The way I work',
  broke: 'The mistake goes online with it.',
  mine: 'My decision',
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
};
const pt: typeof en = {
  heading: 'A IA me ajuda a escrever o código. A engenharia continua sendo minha.',
  lead: 'Isso não é vibe coding. Trabalho com software desde 2015 e uso essa experiência para decidir como tudo deve funcionar, o que pode dar errado e o que precisa ser seguro. Veja a mesma ideia: primeiro do jeito errado, depois do meu.',
  shortcut: 'Vibe coding',
  process: 'Do jeito que eu trabalho',
  broke: 'O erro vai para o ar junto.',
  mine: 'Decisão minha',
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
};
export const copy = { en, pt };
