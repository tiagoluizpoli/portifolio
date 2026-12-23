import type { Content } from './types';

export default {
  shell: {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    links: [],
    otherLanguage: { label: 'EN', name: 'English' },
  },
  hero: {
    name: 'Tiago Poli',
    title: 'Engenheiro de Software Sênior',
    headline: 'Ajudo empresas a funcionar melhor com tecnologia e me importo de verdade com o resultado.',
    lead: 'Às vezes, isso significa criar algo novo. Às vezes, a ferramenta certa já existe, e eu ajudo a colocá-la em uso.',
    portraitAlt: 'Retrato de Tiago Poli',
    intro:
      'Trabalho no backend, no frontend e na infraestrutura, então você fala com a mesma pessoa da primeira ideia ao sistema funcionando. Uso agentes de IA todos os dias, com especificações claras, testes automatizados e revisão antes de qualquer entrega. Quem responde pelo resultado sou eu.',
    counters: {
      since: 'Desenvolvo software desde 2015',
      allTimeContributions: (count) => `${count} contribuições no GitHub`,
      activeDaysLastYear: (count) => `${count} dias ativos no GitHub no último ano`,
    },
  },
} satisfies Content;
