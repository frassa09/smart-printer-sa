import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { CardapioPage } from './pages/CardapioPage';
import { CozinhaPage } from './pages/CozinhaPage'
import { CaixaPage } from './pages/CaixaPage'
import { LoginPage } from './pages/LoginPage';
import { authService } from './services/api';

export default function App() {
  const [usuario, setUsuario] = useState(authService.usuarioLogado());

  // Atualiza a tela quando o funcionário entra ou sai (ou quando o login expira)
  useEffect(() => {
    const atualizar = () => setUsuario(authService.usuarioLogado());
    window.addEventListener('auth-change', atualizar);
    return () => window.removeEventListener('auth-change', atualizar);
  }, []);

  // Sem login, só mostra a tela de login
  if (!usuario) return <LoginPage />;

  return (
    <BrowserRouter>

      {/* Menu de navegação simples */}
      <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #ccc', alignItems: 'center' }}>
        <Link to="/">Cardápio</Link>
        <Link to="/cozinha">Cozinha</Link>
        <Link to="/caixa">Caixa</Link>
        <span style={{ marginLeft: 'auto' }}>{usuario.name}</span>
        <button onClick={authService.sair} style={{ padding: '0.3rem 0.8rem', cursor: 'pointer' }}>Sair</button>
      </nav>
      <Routes>
        {/* definir as rotas pelos elementos/paginas */}
        <Route path="/" element={<CardapioPage/>} />
        <Route path="/cozinha" element={<CozinhaPage/>} />
        <Route path="/caixa" element={<CaixaPage/>} />
      </Routes>
    </BrowserRouter>
  )
}
