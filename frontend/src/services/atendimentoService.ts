import { api } from './api';
import type { ItemCarrinho, Mesa, ProdutoCardapio, Sessao } from '../types';

// Respostas das rotas que imprimem: "aviso" vem preenchido se a impressora falhou
interface RespostaComAviso {
  message: string;
  aviso: string | null;
}

export const atendimentoService = {
  // Mesmo cardápio do site (só os pratos disponíveis)
  buscarCardapio: () => api.get<ProdutoCardapio[]>('/cardapio'),

  listarMesas: () => api.get<Mesa[]>('/atendimento/mesas'),

  abrirMesa: (numero: number) => api.post<{ message: string }>(`/atendimento/mesas/${numero}/abrir`),

  // Mesas abertas com os pedidos já lançados
  listarSessoes: () => api.get<Sessao[]>('/atendimento/sessoes'),

  // Lança o pedido na mesa; o backend salva e imprime na cozinha
  enviarPedido: (sessaoId: number, itens: ItemCarrinho[], observacoes: string) =>
    api.post<RespostaComAviso>(`/atendimento/sessoes/${sessaoId}/pedidos`, {
      itens: itens.map(i => ({ menuItemId: i.menuItemId, quantidade: i.quantidade })),
      observacoes: observacoes || undefined,
    }),

  // Fecha a mesa; o backend imprime a conta
  fecharConta: (sessaoId: number) =>
    api.post<RespostaComAviso & { total: number }>(`/atendimento/sessoes/${sessaoId}/fechar`),
};

// Nomes bonitos das categorias do banco
export const NOMES_CATEGORIAS: Record<string, string> = {
  ENTRADA: 'Entradas',
  PRATO_PRINCIPAL: 'Pratos Principais',
  SOBREMESA: 'Sobremesas',
};

export const formatarMoeda = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
