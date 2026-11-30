import { useState, useEffect } from 'react';
import { atendimentoService, NOMES_CATEGORIAS, formatarMoeda } from '../services/atendimentoService';
import type { ItemCarrinho, Mesa, ProdutoCardapio, Sessao } from '../types';

const CORES_SITUACAO = { LIVRE: 'var(--livre)', OCUPADA: 'var(--ocupada)', RESERVADA: 'var(--reservada)' };

export function CardapioPage() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [cardapio, setCardapio] = useState<ProdutoCardapio[]>([]);
  const [mesaSelecionada, setMesaSelecionada] = useState<number | null>(null);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [observacoes, setObservacoes] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Busca de novo as mesas e as mesas abertas (depois de abrir mesa ou enviar pedido)
  const recarregarMesas = async () => {
    try {
      setMesas(await atendimentoService.listarMesas());
      setSessoes(await atendimentoService.listarSessoes());
    } catch (err) {
      alert((err as Error).message);
    }
  };

  // Ao abrir a página: mesas, mesas abertas e cardápio
  useEffect(() => {
    atendimentoService.listarMesas().then(setMesas).catch(err => alert(err.message));
    atendimentoService.listarSessoes().then(setSessoes).catch(err => alert(err.message));
    atendimentoService.buscarCardapio().then(setCardapio).catch(err => alert(err.message));
  }, []);

  // Sessão (atendimento) aberta da mesa escolhida
  const sessaoDaMesa = sessoes.find(s => s.mesa === mesaSelecionada);

  const clicarNaMesa = async (mesa: Mesa) => {
    if (mesa.situacao === 'RESERVADA') return;

    if (mesa.situacao === 'LIVRE') {
      if (!confirm(`Abrir a mesa ${mesa.numero}?`)) return;
      try {
        await atendimentoService.abrirMesa(mesa.numero);
        await recarregarMesas();
      } catch (err) {
        return alert((err as Error).message);
      }
    }

    // Trocou de mesa: começa um carrinho novo
    setMesaSelecionada(mesa.numero);
    setCarrinho([]);
    setObservacoes('');
  };

  // Soma 1 (ou tira 1) de um prato no carrinho. Quantidade 0 tira o prato.
  const alterarQuantidade = (produto: ProdutoCardapio, mudanca: number) => {
    setCarrinho(atual => {
      const existente = atual.find(i => i.menuItemId === produto.id);

      if (!existente) {
        return [...atual, { menuItemId: produto.id, nome: produto.title, preco: Number(produto.price), quantidade: 1 }];
      }

      return atual
        .map(i => (i.menuItemId === produto.id ? { ...i, quantidade: i.quantidade + mudanca } : i))
        .filter(i => i.quantidade > 0);
    });
  };

  const enviarPedido = async () => {
    if (!sessaoDaMesa || carrinho.length === 0) return;

    setEnviando(true);
    try {
      const resposta = await atendimentoService.enviarPedido(sessaoDaMesa.id, carrinho, observacoes);
      alert(resposta.aviso || resposta.message);
      setCarrinho([]);
      setObservacoes('');
      await recarregarMesas();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const totalCarrinho = carrinho.reduce((soma, i) => soma + i.preco * i.quantidade, 0);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h2>Atendimento / Cardápio</h2>

      {/* Mapa de mesas */}
      <section>
        <h3>Mesas</h3>
        <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.25rem 0 0.75rem' }}>
          <span style={{ color: 'var(--livre)' }}>■ Livre</span> (clique para abrir) ·{' '}
          <span style={{ color: 'var(--ocupada)' }}>■ Ocupada</span> ·{' '}
          <span style={{ color: 'var(--reservada)' }}>■ Reservada hoje</span>
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '0.5rem' }}>
          {mesas.map(mesa => (
            <button
              key={mesa.numero}
              onClick={() => clicarNaMesa(mesa)}
              disabled={mesa.situacao === 'RESERVADA'}
              style={{
                padding: '0.75rem 0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                color: '#fff',
                background: CORES_SITUACAO[mesa.situacao],
                outline: mesaSelecionada === mesa.numero ? '3px solid #303033' : 'none',
              }}
            >
              {mesa.numero}
            </button>
          ))}
        </div>
      </section>

      {/* Só aparece depois de escolher uma mesa aberta */}
      {sessaoDaMesa && (
        <>
          <h3>Mesa {sessaoDaMesa.mesa} — lançar pedido</h3>

          {/* Cardápio separado por categoria */}
          {Object.keys(NOMES_CATEGORIAS).map(categoria => (
            <section key={categoria} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h4>{NOMES_CATEGORIAS[categoria]}</h4>
              {cardapio
                .filter(p => p.category === categoria)
                .map(produto => {
                  const noCarrinho = carrinho.find(i => i.menuItemId === produto.id);
                  return (
                    <div
                      key={produto.id}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)', padding: '0.6rem 0.75rem', borderRadius: '6px', background: '#fff' }}
                    >
                      <div>
                        <strong>{produto.title}</strong>
                        <div style={{ fontSize: '0.85rem', color: '#666' }}>{formatarMoeda(Number(produto.price))}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {noCarrinho && (
                          <>
                            <button onClick={() => alterarQuantidade(produto, -1)} style={{ padding: '0.3rem 0.7rem', cursor: 'pointer' }}>−</button>
                            <strong>{noCarrinho.quantidade}</strong>
                          </>
                        )}
                        <button onClick={() => alterarQuantidade(produto, 1)} style={{ padding: '0.3rem 0.7rem', cursor: 'pointer' }}>+</button>
                      </div>
                    </div>
                  );
                })}
            </section>
          ))}

          {/* Pedido que vai ser enviado */}
          <section style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h3>Novo pedido ({carrinho.length} itens) — {formatarMoeda(totalCarrinho)}</h3>
            <ul style={{ paddingLeft: '1.2rem' }}>
              {carrinho.map(i => (
                <li key={i.menuItemId}>
                  {i.quantidade}x {i.nome} — {formatarMoeda(i.preco * i.quantidade)}
                </li>
              ))}
            </ul>
            <textarea
              placeholder="Observações para a cozinha (ex: sem cebola)"
              value={observacoes}
              maxLength={500}
              onChange={e => setObservacoes(e.target.value)}
              style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border)', minHeight: '60px' }}
            />
            <button
              onClick={enviarPedido}
              disabled={enviando || carrinho.length === 0}
              style={{ padding: '1rem', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              {enviando ? 'Enviando...' : 'Enviar Pedido (Imprimir Cozinha)'}
            </button>
          </section>

          {/* Pedidos que já foram para a cozinha */}
          <section>
            <h3>Já enviados — total da mesa {formatarMoeda(sessaoDaMesa.total)}</h3>
            {sessaoDaMesa.pedidos.length === 0 && <p style={{ color: '#666' }}>Nenhum pedido ainda.</p>}
            {sessaoDaMesa.pedidos.map(pedido => (
              <div key={pedido.id} style={{ marginTop: '0.5rem' }}>
                <small>
                  Pedido #{pedido.id} às {new Date(pedido.horario).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}{' '}
                  {pedido.impresso ? '✅ impresso' : '⚠️ não impresso'}
                </small>
                <ul style={{ paddingLeft: '1.2rem' }}>
                  {pedido.itens.map((item, index) => (
                    <li key={index}>{item.quantidade}x {item.nome}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
