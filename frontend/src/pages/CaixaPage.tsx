import { useState } from 'react';
import { atendimentoService, formatarMoeda } from '../services/atendimentoService';
import type { Sessao } from '../types';

export function CaixaPage() {
  const [mesaBusca, setMesaBusca] = useState('');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [fechando, setFechando] = useState(false);

  // Busca a mesa aberta com o número digitado
  const buscarMesa = async () => {
    if (!mesaBusca.trim()) return;
    try {
      const abertas = await atendimentoService.listarSessoes();
      const encontrada = abertas.find(s => s.mesa === Number(mesaBusca));
      setSessao(encontrada || null);
      if (!encontrada) alert(`Nenhuma comanda aberta para a Mesa ${mesaBusca}`);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  // Imprime a conta no caixa e fecha a mesa
  const encerrarConta = async () => {
    if (!sessao) return;
    if (!confirm(`Fechar a conta da Mesa ${sessao.mesa}?`)) return;

    setFechando(true);
    try {
      const resposta = await atendimentoService.fecharConta(sessao.id);
      alert(resposta.aviso || `${resposta.message} Total: ${formatarMoeda(resposta.total)}`);
      setSessao(null);
      setMesaBusca('');
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setFechando(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2>Caixa / Fechamento</h2>

      {/* Busca da Mesa */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="number"
          placeholder="Número da Mesa"
          value={mesaBusca}
          onChange={e => setMesaBusca(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && buscarMesa()}
          style={{ flex: 1, padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border)' }}
        />
        <button onClick={buscarMesa} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
          Buscar
        </button>
      </div>

      {/* Resumo da Conta */}
      {sessao && (
        <div style={{ border: '1px solid var(--border)', padding: '1rem', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: '#fff' }}>
          <h3>Resumo - Mesa {sessao.mesa}</h3>

          {sessao.pedidos.length === 0 && <p style={{ color: '#666' }}>Esta mesa não fez nenhum pedido.</p>}

          {sessao.pedidos.map(pedido => (
            <ul key={pedido.id} style={{ paddingLeft: '1.2rem', margin: 0 }}>
              {pedido.itens.map((item, index) => (
                <li key={index} style={{ display: 'flex', justifyContent: 'space-between', margin: '0.25rem 0' }}>
                  <span>{item.quantidade}x {item.nome}</span>
                  <span>{formatarMoeda(item.subtotal)}</span>
                </li>
              ))}
            </ul>
          ))}

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.5rem', textAlign: 'right' }}>
            <h3>Total: {formatarMoeda(sessao.total)}</h3>
          </div>

          <button
            onClick={encerrarConta}
            disabled={fechando}
            style={{ padding: '1rem', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {fechando ? 'Fechando...' : 'Encerrar e Imprimir Caixa'}
          </button>
        </div>
      )}
    </div>
  );
}
