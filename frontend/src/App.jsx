import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import { useState, useEffect } from 'react';

// Importação das páginas
import Login from './pages/Login';
import MobileLayout from './components/MobileLayout';
import Dashboard from './pages/Dashboard';
import Coletores from './pages/Coletores';
import Funcionarios from './pages/Funcionarios';
import Settings from './pages/Settings';
import Relatorios from './pages/Relatorios';
import Usuarios from './pages/Usuarios';

const AuthenticatedApp = () => {
  // Estado local para controlar a sessão
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_lcalili');
    return saved ? JSON.parse(saved) : null;
  });

  // Sincronização entre abas: Se deslogar em uma, desloga em todas
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user_lcalili' && !e.newValue) {
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Barreira de Segurança: Se não estiver logado, para aqui.
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <Routes>
      {/* O MobileLayout recebe o usuário para mostrar o nome no topo */}
      <Route element={<MobileLayout user={user} />}>
        {/* Raiz redireciona direto para o Dashboard conforme solicitado */}
        <Route path="/" element={<Navigate to="/Dashboard" replace />} />
        
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Coletores" element={<Coletores />} />
        <Route path="/Funcionarios" element={<Funcionarios />} />
        <Route path="/Relatorios" element={<Relatorios />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Usuarios" element={<Usuarios />} />
      </Route>

      {/* Rota coringa para páginas inexistentes */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      {/* O AuthProvider envolve o Router para que o contexto de autenticação funcione em todo o app */}
      <AuthProvider> 
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App;