import { useState } from 'react';
import { authService } from '../services/api';

// Login com a mesma conta do site (só ADMIN ou EMPLOYEE ativo entram)
export function LoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    try {
      await authService.entrar(email, senha);
    } catch (err) {
      setErro((err as Error).message);
    }
  };

  return (
    <form
      onSubmit={entrar}
      style={{ maxWidth: '360px', margin: '4rem auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#fff', border: '1px solid var(--border)', borderRadius: '8px' }}
    >
      <h2>Smart Printer - Funcionários</h2>

      {erro && <p style={{ color: 'crimson' }}>{erro}</p>}

      <input
        type="email"
        placeholder="E-mail"
        required
        value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border)' }}
      />
      <input
        type="password"
        placeholder="Senha"
        required
        value={senha}
        onChange={e => setSenha(e.target.value)}
        style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border)' }}
      />
      <button
        type="submit"
        style={{ padding: '0.8rem', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
      >
        Entrar
      </button>
    </form>
  );
}
