// Tipos dos dados que vêm do backend (smart-printer-sa-ecommerce)

export type Categoria = 'ENTRADA' | 'PRATO_PRINCIPAL' | 'SOBREMESA';

// Prato do cardápio (GET /cardapio)
export interface ProdutoCardapio {
  id: number;
  title: string;
  description: string | null;
  price: string; // o banco devolve decimal como texto, ex: '49.90'
  category: Categoria;
}

// Mesa com a situação de agora (GET /atendimento/mesas)
export interface Mesa {
  numero: number;
  situacao: 'LIVRE' | 'OCUPADA' | 'RESERVADA';
  sessaoId: number | null;
}

export interface ItemPedido {
  nome: string;
  quantidade: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  horario: string;
  observacoes: string | null;
  impresso: boolean;
  total: number;
  itens: ItemPedido[];
}

// Mesa aberta com os pedidos (GET /atendimento/sessoes)
export interface Sessao {
  id: number;
  mesa: number;
  abertaEm: string;
  pedidos: Pedido[];
  total: number;
}

// Item que o garçom está montando antes de enviar para a cozinha
export interface ItemCarrinho {
  menuItemId: number;
  nome: string;
  preco: number;
  quantidade: number;
}

export interface Usuario {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE' | 'CLIENT';
  isActive: boolean;
}
