import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, AlertTriangle, User, LogOut, Shield, Building2, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- LÓGICA DE MULTI-TENANT ---
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  
  // Super Master gerencia filiais, Master gerencia apenas usuários locais
  const isSuperMaster = userLogado?.role === 'super_master';
  const isMaster = userLogado?.role === 'master' || isSuperMaster;

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await base44.auth.deleteAccount();
      toast.success('Conta excluída com sucesso');
      window.location.href = '/';
    } catch (error) {
      toast.error('Erro ao excluir conta');
      setIsDeleting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user_lcalili'); 
    base44.auth.logout();
    window.location.href = '/';
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="px-1">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight uppercase">Ajustes</h1>
        <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-1">Gerencie sua conta e preferências</p>
      </div>

      {/* INFORMAÇÕES DO USUÁRIO LOGADO */}
      {userLogado && (
        <Card className="dark:bg-[#121214] dark:border-zinc-800 shadow-sm border-zinc-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isSuperMaster ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-500' 
                : isMaster ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500' 
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
              }`}>
                {isSuperMaster ? <Globe className="w-6 h-6" /> : isMaster ? <Shield className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tight truncate">
                  {userLogado.nome || userLogado.full_name || 'Usuário'}
                </p>
                <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest truncate">
                  {isSuperMaster ? 'Admin Global' : isMaster ? 'Admin de Unidade' : 'Acesso Padrão'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ÁREA ADMINISTRATIVA (SÓ MASTER OU SUPER MASTER VÊ) */}
      {isMaster && (
        <div className="space-y-3">
          <p className="px-2 text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Painel Administrativo</p>
          
          <div className="grid gap-2">
            
            {/* BOTÃO DE EMPRESAS - EXCLUSIVO SUPER MASTER */}
            {isSuperMaster && (
              <Card className="dark:bg-[#121214] dark:border-zinc-800 border-amber-100 dark:border-amber-900/30 shadow-sm overflow-hidden">
                <button
                  onClick={() => navigate('/empresas')}
                  className="w-full p-4 flex items-center justify-between active:bg-zinc-50 dark:active:bg-zinc-800 transition-colors"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-amber-600 dark:text-amber-500" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tight">Gestão de Unidades</p>
                      <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Cadastrar Matriz e Filiais</p>
                    </div>
                  </div>
                </button>
              </Card>
            )}

            {/* BOTÃO DE USUÁRIOS - MASTER E SUPER MASTER */}
            <Card className="dark:bg-[#121214] dark:border-zinc-800 border-indigo-100 dark:border-indigo-900/30 shadow-sm overflow-hidden">
              <button
                onClick={() => navigate('/Usuarios')}
                className="w-full p-4 flex items-center justify-between active:bg-zinc-50 dark:active:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tight">Gestão de Acessos</p>
                    <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Criar senhas e níveis de permissão</p>
                  </div>
                </div>
              </button>
            </Card>
            
          </div>
        </div>
      )}

      {/* AÇÕES DA CONTA */}
      <div className="space-y-3">
        <p className="px-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Opções da Conta</p>
        
        <Card className="dark:bg-[#121214] dark:border-zinc-800 shadow-sm overflow-hidden">
          <button
            onClick={handleLogout}
            className="w-full p-4 flex items-center justify-between active:bg-zinc-50 dark:active:bg-zinc-800 transition-colors"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tight">Sair da Conta</p>
                <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Fazer logout seguro do aplicativo</p>
              </div>
            </div>
          </button>
        </Card>

        {/* EXCLUIR SISTEMA (BLOQUEADO APENAS PARA O SUPER MASTER POR SEGURANÇA) */}
        {isSuperMaster && (
          <Card className="dark:bg-[#121214] dark:border-zinc-800 border-red-100 dark:border-red-900/30 shadow-sm overflow-hidden">
            <button
              onClick={() => setDeleteDialogOpen(true)}
              className="w-full p-4 flex items-center justify-between active:bg-red-50 dark:active:bg-red-950/20 transition-colors"
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-sm font-black text-red-600 dark:text-red-400 uppercase tracking-tight">Excluir Base de Dados</p>
                  <p className="text-xs font-medium text-red-400 dark:text-red-500">Zerar o sistema global (Irreversível)</p>
                </div>
              </div>
            </button>
          </Card>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="dark:bg-zinc-900 dark:border-zinc-800 w-[90%] rounded-2xl">
          <AlertDialogHeader>
            <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <AlertDialogTitle className="text-center dark:text-white uppercase font-black">Zerar Sistema Global</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-xs dark:text-zinc-400 font-medium">
              Atenção! Esta ação é irreversível. Todas as filiais, coletores, funcionários e históricos serão permanentemente apagados do servidor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col gap-2 mt-4">
            <AlertDialogAction 
              onClick={handleDeleteAccount} 
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 w-full h-11 rounded-xl text-sm font-bold uppercase"
            >
              {isDeleting ? 'Excluindo...' : 'Sim, Excluir Tudo'}
            </AlertDialogAction>
            <AlertDialogCancel className="w-full m-0 h-11 rounded-xl text-sm font-bold uppercase dark:bg-zinc-800 dark:text-white dark:border-zinc-700">
              Cancelar e Voltar
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="text-center pt-8 pb-4">
        <p className="text-[10px] text-zinc-300 dark:text-zinc-600 uppercase font-bold tracking-widest">
          L Calili Engenharia · v2.0
        </p>
      </div>
    </div>
  );
}