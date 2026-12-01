import { useState, useEffect } from 'react';
import { atendimentoService } from '../services/atendimentoService';
import type { Sessao } from '../types';

export function CozinhaPage() {
  const [sessoes, setSessoes] = useState<Sessao[]>([]);

  // Carrega as mesas abertas e atualiza sozinho a cada 10 segundos
  useEffect(() => {
    const carregar = () => {
      atendimentoService.listarSessoes().then(setSessoes).catch(err => console.error(err));
    };

    carregar();
    const intervalo = setInterval(carregar, 10000);
    return () => clearInterval(intervalo);
  }, []);

  // Só mostra as mesas que já pediram alguma coisa
  const comPedidos = sessoes.filter(s => s.pedidos.length > 0);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1rem' }}>
      <h2>Cozinha / Pedidos</h2>

      {comPedidos.length === 0 ? (
        <p style={{ marginTop: '1rem', color: '#666' }}>Nenhum pedido pendente no momento.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          {comPedidos.map(s => (
            <div key={s.id} style={{ border: '1px solid var(--border)', padding: '1rem', borderRadius: '6px', background: '#fff' }}>
              <h3 style={{ margin: 0 }}>Mesa {s.mesa}</h3>

              {s.pedidos.map(pedido => (
                <div key={pedido.id} style={{ marginTop: '0.75rem', borderTop: '1px dashed var(--border)', paddingTop: '0.5rem' }}>
                  <small style={{ color: '#666' }}>
                    #{pedido.id} · {new Date(pedido.horario).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    {!pedido.impresso && ' · ⚠️ não impresso'}
                  </small>
                  <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                    {pedido.itens.map((item, index) => (
                      <li key={index} style={{ margin: '0.25rem 0' }}>
                        <strong>{item.quantidade}x</strong> {item.nome}
                      </li>
                    ))}
                  </ul>
                  {pedido.observacoes && (
                    <p style={{ background: '#FFEDE8', padding: '0.4rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                      <strong>Obs:</strong> {pedido.observacoes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
