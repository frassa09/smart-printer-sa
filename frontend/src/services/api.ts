import type { Usuario } from '../types';

// Endereço do backend do e-commerce (o mesmo banco de dados do site dos clientes)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TOKEN_KEY = '@SmartPrinter:token';
const USER_KEY = '@SmartPrinter:user';

// Faz a requisição já com o token e transforma erro do backend em exceção com a mensagem dele
async function requisicao<T>(metodo: 'GET' | 'POST', caminho: string, corpo?: unknown): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);

  const resposta = await fetch(API_URL + caminho, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => ({}));

  // Token expirado: desloga para cair na tela de login
  if (resposta.status === 401 && token) {
    authService.sair();
  }

  if (!resposta.ok) {
    throw new Error(dados.error || 'Erro na comunicação com o servidor.');
  }

  return dados as T;
}

export const api = {
  get: <T>(caminho: string) => requisicao<T>('GET', caminho),
  post: <T>(caminho: string, corpo?: unknown) => requisicao<T>('POST', caminho, corpo),
};

export const authService = {
  // Faz login no mesmo backend do site. Só ADMIN ou EMPLOYEE ativo podem usar este app.
  async entrar(email: string, senha: string): Promise<void> {
    const { token, user } = await api.post<{ token: string; user: Usuario }>('/auth/login', {
      email,
      password: senha,
    });

    const podeUsar = user.role === 'ADMIN' || (user.role === 'EMPLOYEE' && user.isActive);
    if (!podeUsar) {
      throw new Error('Acesso permitido apenas para funcionários ativos.');
    }

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event('auth-change'));
  },

  sair(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event('auth-change'));
  },

  usuarioLogado(): Usuario | null {
    const salvo = localStorage.getItem(USER_KEY);
    return salvo ? JSON.parse(salvo) : null;
  },
};
