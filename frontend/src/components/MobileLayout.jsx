import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Home, Smartphone, Users, FileText, Settings, LogOut, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

// Importação das páginas para o roteamento interno das tabs
import Dashboard from '../pages/Dashboard';
import Coletores from '../pages/Coletores';
import Funcionarios from '../pages/Funcionarios';
import Relatorios from '../pages/Relatorios';
import SettingsPage from '../pages/Settings';

const navItems = [
  { path: '/Dashboard', label: 'Painel', icon: Home, component: Dashboard },
  { path: '/Coletores', label: 'Coletores', icon: Smartphone, component: Coletores },
  { path: '/Funcionarios', label: 'Funcionários', icon: Users, component: Funcionarios },
  { path: '/Relatorios', label: 'Relatórios', icon: FileText, component: Relatorios },
  { path: '/Settings', label: 'Ajustes', icon: Settings, component: SettingsPage },
];

export default function MobileLayout() {
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';
  const location = useLocation();
  const navigate = useNavigate();
  const [direction, setDirection] = useState(0);
  const [prevPath, setPrevPath] = useState(location.pathname);
  
  // Recupera o usuário logado
  const user = JSON.parse(localStorage.getItem('user_lcalili'));
  const isSuperMaster = user?.role === 'super_master';

  // --- LÓGICA DE SELEÇÃO GLOBAL (SUPER MASTER) ---
  const { data: empresas = [] } = useQuery({
    queryKey: ['empresas'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/empresas`, {
        headers: { 'role': user?.role }
      });
      return res.json();
    },
    enabled: !!isSuperMaster // Só busca se for Super Master
  });

  const handleTrocarUnidade = (empresaId) => {
    const novaEmpresa = empresas.find(e => e.id === empresaId);
    if (!novaEmpresa) return;

    // Garante que o usuário da TI não perca o cargo de super_master ao "entrar" na Matriz ou Filial
    const novoUser = { 
      ...user, 
      empresa_id: empresaId, 
      empresa: novaEmpresa,
      role: 'super_master' 
    };
    
    localStorage.setItem('user_lcalili', JSON.stringify(novoUser));
    toast.success(`Contexto alterado: ${novaEmpresa.nome}`);
    
    // Recarrega a página para que todos os componentes (Dashboard, etc) 
    // busquem os dados da nova empresa selecionada
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.removeItem('user_lcalili');
    toast.info("Sessão encerrada");
    window.location.href = '/'; 
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };
    handleChange(mediaQuery);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const prevIndex = navItems.findIndex(item => item.path === prevPath);
    const currIndex = navItems.findIndex(item => item.path === location.pathname);
    if (prevIndex !== -1 && currIndex !== -1) {
      setDirection(currIndex > prevIndex ? 1 : -1);
    }
    setPrevPath(location.pathname);
  }, [location.pathname, prevPath]);

  const handleTabClick = (path) => {
    if (location.pathname === path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(path);
    }
  };

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
  };

  const isTabRoute = navItems.some(item => item.path === location.pathname);

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-black font-sans">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex-1 min-w-0">
          {isSuperMaster ? (
            /* SELETOR ROLANTE PARA TI / SUPER MASTER */
            <div className="relative inline-flex flex-col">
              <p className="text-[10px] uppercase font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mb-0.5 tracking-tighter">
                <Globe className="w-3 h-3" /> TI - GESTÃO CENTRAL
              </p>
              <div className="relative flex items-center group">
                <select 
                  value={user?.empresa_id}
                  onChange={(e) => handleTrocarUnidade(e.target.value)}
                  className="appearance-none bg-transparent text-sm font-bold dark:text-white pr-5 outline-none cursor-pointer uppercase tracking-tight max-w-[220px] truncate"
                >
                  <option value="" disabled className="dark:bg-zinc-900 text-zinc-400">Selecione uma Unidade</option>
                  {empresas.map(emp => (
                    <option key={emp.id} value={emp.id} className="dark:bg-zinc-900 text-black dark:text-white">
                      {emp.nome}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 absolute right-0 text-zinc-400 pointer-events-none group-hover:text-indigo-500 transition-colors" />
              </div>
            </div>
          ) : (
            /* TEXTO ESTÁTICO PARA MASTER/COMUM DA UNIDADE */
            <>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold"> 
                {user?.empresa?.nome || 'DPC DISTRIBUIDOR'} 
              </p>
              <p className="text-sm font-semibold dark:text-white truncate">
                Olá, {user?.nome?.split(' ')[0]}
              </p>
            </>
          )}
        </div>
        
        {/* Botão de Logout */}
        <button 
          onClick={handleLogout}
          className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 active:scale-95 transition-all shrink-0 ml-2"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 overflow-hidden relative">
        <div className="h-full overflow-y-auto overscroll-none pb-[calc(4rem+env(safe-area-inset-bottom))]">
          <div className="px-4 py-4 max-w-2xl mx-auto">
            {isTabRoute ? (
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key="tabs-container"
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'tween', duration: 0.25, ease: 'easeInOut' }}
                >
                  {navItems.map(({ path, component: Component }) => (
                    <div key={path} style={{ display: location.pathname === path ? 'block' : 'none' }}>
                      <Component />
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="animate-in fade-in duration-300">
                <Outlet />
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 pb-[env(safe-area-inset-bottom)] z-40">
        <div className="grid grid-cols-5 h-16">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path || 
              (path === '/Settings' && (location.pathname === '/Usuarios' || location.pathname === '/empresas'));
            
            return (
              <button
                key={path}
                onClick={() => handleTabClick(path)}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 transition-colors',
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-400 dark:text-zinc-500 active:text-zinc-600 dark:active:text-zinc-300'
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className={cn('text-[10px]', isActive ? 'font-semibold' : 'font-medium')}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}