// PROTOTYPE, throw away: layout F's own text, so the page's stays as it is.
import type { Lang } from '../../content';
import type { ExamplesContent, OffersContent } from '../../content/types';

/** What the AI scenes add to the examples' own text. */
export interface SceneCopy {
  reply: { status: string; asked: string; answered: string; input: string };
  tasks: { recorded: string; times: [string, string, string] };
  chart: { ask: string; table: string; product: string };
}

interface Copy extends Pick<OffersContent, 'heading' | 'offers'> {
  intro: string;
  names: ExamplesContent['names'];
  scenes: SceneCopy;
}

export const copyF: Record<Lang, Copy> = {
  en: {
    heading: 'Things I can help you with',
    intro: 'Some examples of what I can do for you, whether you run a company or have a project of your own.',
    offers: [
      {
        title: 'Building a web product',
        text: 'From the first screen to the live system, with accounts, permissions and separate data for each customer. I led the build of one like it at TIVIT, and I’m building Church on my own.',
      },
      {
        title: 'Making a website',
        text: 'A site that explains what you do, loads quickly, can be read by search engines and makes it easy to contact you. I built CSTI’s, and the one for Graziago, my family’s print service.',
      },
      {
        title: 'Putting AI to use',
        text: 'These are examples of what I can set up, connected to the systems you already use: drafting replies, turning a meeting into tasks, asking about your numbers and reading documents.',
      },
    ],
    names: {
      reply: ['Customers', 'Answer a customer'],
      tasks: ['Meetings', 'Turn a meeting into tasks'],
      chart: ['Numbers', 'Ask about your sales'],
      document: ['Documents', 'Fill in a form from an ID'],
    },
    scenes: {
      reply: { status: 'online', asked: '10:42', answered: '10:44', input: 'Write a message' },
      tasks: { recorded: '24 min', times: ['9:04', '9:11', '9:18'] },
      chart: { ask: 'Ask about your sales', table: 'Sales by product', product: 'Product' },
    },
  },
  pt: {
    heading: 'No que eu posso te ajudar',
    intro: 'Alguns exemplos do que eu posso fazer por você, seja para a sua empresa ou para um projeto seu.',
    offers: [
      {
        title: 'Criar um sistema web',
        text: 'Da primeira tela ao sistema no ar, com contas, permissões e dados separados por cliente. Na TIVIT, liderei a criação de uma plataforma assim, e estou fazendo o Church por conta própria.',
      },
      {
        title: 'Fazer um site',
        text: 'Um site que explica o que você faz, carrega rápido, o Google consegue ler e deixa fácil falar com você. Fiz o da CSTI e o da Graziago, o serviço de impressão da minha família.',
      },
      {
        title: 'Usar IA no dia a dia',
        text: 'São exemplos do que eu posso montar junto com os sistemas que você já usa: responder clientes, tirar as tarefas de uma reunião, perguntar sobre os números e ler documentos.',
      },
    ],
    names: {
      reply: ['Clientes', 'Responder um cliente'],
      tasks: ['Reuniões', 'Transformar reunião em tarefas'],
      chart: ['Números', 'Perguntar sobre as vendas'],
      document: ['Documentos', 'Preencher cadastro pelo RG'],
    },
    scenes: {
      reply: { status: 'online', asked: '10:42', answered: '10:44', input: 'Mensagem' },
      tasks: { recorded: '24 min', times: ['9:04', '9:11', '9:18'] },
      chart: { ask: 'Pergunte sobre as vendas', table: 'Vendas por produto', product: 'Produto' },
    },
  },
};
