import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Home, Smartphone, Users, FileText, Settings, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from '../pages/Dashboard';
import Coletores from '../pages/Coletores';
import Funcionarios from '../pages/Funcionarios';
import Relatorios from '../pages/Relatorios';
import SettingsPage from '../pages/Settings';
import { toast } from 'sonner';

const navItems = [
  { path: '/Dashboard', label: 'Painel', icon: Home, component: Dashboard },
  { path: '/Coletores', label: 'Coletores', icon: Smartphone, component: Coletores },
  { path: '/Funcionarios', label: 'Funcionários', icon: Users, component: Funcionarios },
  { path: '/Relatorios', label: 'Relatórios', icon: FileText, component: Relatorios },
  { path: '/Settings', label: 'Ajustes', icon: Settings, component: SettingsPage },
];

export default function MobileLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [direction, setDirection] = useState(0);
  const [prevPath, setPrevPath] = useState(location.pathname);
  
  const user = JSON.parse(localStorage.getItem('user_lcalili'));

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

  // Verifica se a rota atual faz parte do menu inferior (BottomNav)
  const isTabRoute = navItems.some(item => item.path === location.pathname);

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-black">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold"> COLETORES </p>
          <p className="text-sm font-semibold dark:text-white">Olá, {user?.nome?.split(' ')[0] || user?.full_name?.split(' ')[0] || 'Usuário'}</p>
        </div>
        <button 
          onClick={handleLogout}
          className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 active:scale-95 transition-all"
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
              // SE FOR UMA PÁGINA OCULTA (Ex: /Usuarios), MOSTRA ELA AQUI!
              <div className="animate-in fade-in duration-300">
                <Outlet />
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {navItems.map(({ path, label, icon: Icon }) => {
            // Se estiver na tela de Usuários, mantém o ícone de 'Ajustes' aceso!
            const isActive = location.pathname === path || (path === '/Settings' && location.pathname === '/Usuarios');
            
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