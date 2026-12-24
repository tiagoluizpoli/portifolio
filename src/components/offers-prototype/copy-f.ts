// PROTOTYPE, throw away: layout F's own text, so the page's stays as it is.
import type { Lang } from '../../content';
import type { OffersContent } from '../../content/types';

/** What each example is called on its chip. */
type Chips = Record<
  | 'book'
  | 'orders'
  | 'quote'
  | 'stock'
  | 'visit'
  | 'site'
  | 'shop'
  | 'menu'
  | 'event'
  | 'homes'
  | 'reply'
  | 'tasks'
  | 'chart'
  | 'document'
  | 'inbox'
  | 'product',
  string
>;
type Priced = [name: string, price: string];

/** The invented businesses, and what the AI scenes add to the examples' own text. */
export interface SceneCopy {
  book: {
    brand: string;
    title: string;
    pet: string;
    services: [Priced, Priced, Priced];
    book: string;
    booked: string;
    week: string;
  };
  orders: {
    brand: string;
    board: string;
    stages: [string, string, string];
    jobs: Record<'bars' | 'tyre' | 'gears' | 'saddle' | 'brakes', string>;
    order: string;
    working: string;
    ready: string;
    times: [string, string, string];
  };
  site: {
    brand: string;
    menu: [string, string, string];
    title: string;
    text: string;
    visit: string;
    message: string;
    send: string;
    sent: string;
    inbox: string;
    who: string;
  };
  shop: {
    brand: string;
    products: [Priced, Priced, Priced];
    add: string;
    cart: string;
    total: string;
    pay: string;
    method: string;
    paid: string;
    orders: string;
    fresh: string;
    paidWith: string;
    now: string;
    buyers: [string, string, string];
  };
  reply: { status: string; asked: string; answered: string; input: string };
  tasks: { recorded: string; times: [string, string, string] };
  chart: { ask: string; table: string; product: string };
}

interface Copy extends Pick<OffersContent, 'heading' | 'offers'> {
  intro: string;
  chips: Chips;
  scenes: SceneCopy;
}

export const copyF: Record<Lang, Copy> = {
  en: {
    heading: 'Things I can help you with',
    intro: 'Some examples of what I can do for you, whether you run a company or have a project of your own.',
    offers: [
      {
        title: 'Building a web product',
        text: 'A system your team or your customers use in the browser, like online booking or order tracking. I build it from the first screen until it’s live.',
      },
      {
        title: 'Making a website',
        text: 'A site that explains what you do, loads quickly, can be read by search engines and makes it easy to contact you or buy from you.',
      },
      {
        title: 'Putting AI to use',
        text: 'These are examples of what I can set up, connected to the systems you already use: answering and sorting messages, turning a meeting into tasks, asking about your numbers and filling in forms.',
      },
    ],
    chips: {
      book: 'Bookings',
      orders: 'Orders',
      quote: 'Quotes',
      stock: 'Stock',
      visit: 'Field visits',
      site: 'Business site',
      shop: 'Online shop',
      menu: 'Menu',
      event: 'Event page',
      homes: 'Listings',
      reply: 'Customer replies',
      tasks: 'Meeting tasks',
      chart: 'Sales questions',
      document: 'Forms from an ID',
      inbox: 'Inbox',
      product: 'Product from a photo',
    },
    scenes: {
      book: {
        brand: 'Snout',
        title: 'Book for Biscuit',
        pet: 'Biscuit',
        services: [
          ['Bath', '$30'],
          ['Bath and trim', '$55'],
          ['Nails', '$12'],
        ],
        book: 'Book',
        booked: 'Booked for Thursday at 14:30',
        week: '1 – 5 March',
      },
      orders: {
        brand: 'Chainline',
        board: 'Repairs',
        stages: ['Received', 'In repair', 'Ready'],
        jobs: {
          bars: 'New bar tape',
          tyre: 'Flat tire',
          gears: 'New gears',
          saddle: 'New saddle',
          brakes: 'Brakes',
        },
        order: 'Order',
        working: 'Your bike is in repair',
        ready: 'Your bike is ready',
        times: ['Monday, 9:10', 'Tuesday, 14:20', 'Wednesday, 11:05'],
      },
      site: {
        brand: 'Fernside',
        menu: ['Gardens', 'About', 'Contact'],
        title: 'Gardens to spend the afternoon in',
        text: 'We design, plant and look after gardens of every size.',
        visit: 'Ask for a visit',
        message: 'Hi! Could you come and see my backyard on Saturday?',
        send: 'Send',
        sent: 'Message sent',
        inbox: 'New message from your site',
        who: 'Helena Duarte',
      },
      shop: {
        brand: 'Halflight',
        products: [
          ['Floor lamp', '$120'],
          ['Desk lamp', '$85'],
          ['Pendant', '$60'],
        ],
        add: 'Add to cart',
        cart: 'Your cart',
        total: 'Total',
        pay: 'Pay $85',
        method: 'Card',
        paid: 'Payment approved',
        orders: 'Orders',
        fresh: 'New order',
        paidWith: 'Paid by card',
        now: 'now',
        buyers: ['Bruno', 'Carla', 'Diego'],
      },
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
        text: 'Um sistema que a sua equipe ou os seus clientes usam pelo navegador, como agendamento ou acompanhamento de pedidos. Faço da primeira tela até estar no ar.',
      },
      {
        title: 'Fazer um site',
        text: 'Um site que explica o que você faz, carrega rápido, pode ser encontrado no Google e deixa fácil falar com você ou comprar de você.',
      },
      {
        title: 'Usar IA no dia a dia',
        text: 'São exemplos do que eu posso montar junto com os sistemas que você já usa: responder e separar mensagens, tirar as tarefas de uma reunião, perguntar sobre os números e preencher cadastros.',
      },
    ],
    chips: {
      book: 'Agendamentos',
      orders: 'Pedidos',
      quote: 'Orçamentos',
      stock: 'Estoque',
      visit: 'Visitas',
      site: 'Site da empresa',
      shop: 'Loja virtual',
      menu: 'Cardápio',
      event: 'Evento',
      homes: 'Imóveis',
      reply: 'Atendimento',
      tasks: 'Reuniões',
      chart: 'Vendas',
      document: 'Cadastros',
      inbox: 'E-mails',
      product: 'Foto para produto',
    },
    scenes: {
      book: {
        brand: 'Focinho',
        title: 'Horário para a Paçoca',
        pet: 'Paçoca',
        services: [
          ['Banho', 'R$ 60'],
          ['Banho e tosa', 'R$ 95'],
          ['Cortar as unhas', 'R$ 25'],
        ],
        book: 'Agendar',
        booked: 'Marcado para quinta, às 14:30',
        week: '1 a 5 de março',
      },
      orders: {
        brand: 'Catraca',
        board: 'Consertos',
        stages: ['Recebido', 'Em conserto', 'Pronto'],
        jobs: {
          bars: 'Fita do guidão',
          tyre: 'Pneu furado',
          gears: 'Trocar marchas',
          saddle: 'Selim novo',
          brakes: 'Freios',
        },
        order: 'Pedido',
        working: 'Estamos consertando',
        ready: 'Sua bike está pronta',
        times: ['segunda, 9:10', 'terça, 14:20', 'quarta, 11:05'],
      },
      site: {
        brand: 'Pitangueira',
        menu: ['Jardins', 'Sobre', 'Contato'],
        title: 'Jardins para passar a tarde',
        text: 'A gente projeta, planta e cuida de jardins de todo tamanho.',
        visit: 'Pedir uma visita',
        message: 'Oi! Vocês conseguem ver o meu quintal no sábado?',
        send: 'Enviar',
        sent: 'Mensagem enviada',
        inbox: 'Nova mensagem do seu site',
        who: 'Helena Duarte',
      },
      shop: {
        brand: 'Meia-Luz',
        products: [
          ['Luminária de piso', 'R$ 420'],
          ['Luminária de mesa', 'R$ 289'],
          ['Pendente', 'R$ 195'],
        ],
        add: 'Colocar no carrinho',
        cart: 'Seu carrinho',
        total: 'Total',
        pay: 'Copiar código Pix',
        method: 'Pix',
        paid: 'Pagamento aprovado',
        orders: 'Pedidos',
        fresh: 'Pedido novo',
        paidWith: 'Pago no Pix',
        now: 'agora',
        buyers: ['Bruno', 'Carla', 'Diego'],
      },
      reply: { status: 'online', asked: '10:42', answered: '10:44', input: 'Mensagem' },
      tasks: { recorded: '24 min', times: ['9:04', '9:11', '9:18'] },
      chart: { ask: 'Pergunte sobre as vendas', table: 'Vendas por produto', product: 'Produto' },
    },
  },
};
