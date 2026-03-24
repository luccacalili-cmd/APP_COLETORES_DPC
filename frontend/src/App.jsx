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
import Empresas from './pages/Empresas';

const AuthenticatedApp = () => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_lcalili');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user_lcalili' && !e.newValue) {
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Atalho para verificar se é o chefão
  const isSuperMaster = user?.role === 'super_master';

  return (
    <Routes>
      <Route element={<MobileLayout user={user} />}>
        <Route path="/" element={<Navigate to="/Dashboard" replace />} />
        
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Coletores" element={<Coletores />} />
        <Route path="/Funcionarios" element={<Funcionarios />} />
        <Route path="/Relatorios" element={<Relatorios />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Usuarios" element={<Usuarios />} />
        
        {/* Rota Protegida: Se não for super_master, redireciona para o Dashboard */}
        <Route 
          path="/empresas" 
          element={isSuperMaster ? <Empresas /> : <Navigate to="/Dashboard" replace />} 
        />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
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