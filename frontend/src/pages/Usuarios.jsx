import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Shield, ShieldAlert, User, Key, Pencil, Trash2, Plus, Mail } from 'lucide-react';
import { toast } from 'sonner';
import PullToRefresh from '@/components/PullToRefresh';
import EmptyState from '@/components/EmptyState';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Usuarios() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false); 
  const [formData, setFormData] = useState({ nome: '', email: '', senha: '', role: 'comum' });

  // Barreira de Segurança
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const isMaster = userLogado?.role === 'master';

  const { data: usuarios = [], isLoading, refetch } = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const res = await fetch('http://10.8.1.78:3000/api/usuarios');
      if (!res.ok) throw new Error('Erro ao buscar usuários');
      return res.json();
    },
    enabled: isMaster 
  });

  if (!isMaster) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4 opacity-80" />
        <h2 className="text-xl font-black uppercase text-zinc-900 dark:text-white">Acesso Negado</h2>
        <p className="text-zinc-500 text-sm mt-2">Apenas administradores (Master) podem gerenciar os acessos do sistema.</p>
      </div>
    );
  }

  const handleOpenForm = (user = null) => {
    if (user) {
      setEditing(user);
      setFormData({ nome: user.nome, email: user.email, senha: user.senha, role: user.role });
    } else {
      setEditing(null);
      setFormData({ nome: '', email: '', senha: '', role: 'comum' });
    }
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    const url = editing ? `http://10.8.1.78:3000/api/usuarios/${editing.id}` : 'http://10.8.1.78:3000/api/usuarios';
    const method = editing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'role': userLogado?.role 
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar');
      
      toast.success(editing ? 'Usuário atualizado!' : 'Usuário criado!');
      setFormOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const res = await fetch(`http://10.8.1.78:3000/api/usuarios/${deleteTarget.id}`, { 
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'role': userLogado?.role // IMPORTANTE: Enviando role para o backend
        }
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir');
      
      toast.success('Usuário removido do sistema');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
      // Mantemos o modal aberto se for erro de permissão para o usuário ver o toast
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <PullToRefresh onRefresh={async () => await refetch()}>
      <div className="space-y-6 pb-20">
        
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Acessos</h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Gestão de Contas</p>
          </div>
          <Button onClick={() => handleOpenForm()} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl h-11">
            <Plus className="w-4 h-4 mr-1.5" /> Novo Acesso
          </Button>
        </div>

        {usuarios.length === 0 ? (
          <EmptyState icon={Shield} title="Nenhum usuário" description="Crie contas para sua equipe acessar o app." />
        ) : (
          <div className="grid gap-3">
            {usuarios.map(u => (
              <Card key={u.id} className="p-4 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-100">
                <div className="flex items-center justify-between gap-3">
                  
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${u.role === 'master' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-500' : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500'}`}>
                      {u.role === 'master' ? <Shield className="w-5 h-5" /> : <User className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-zinc-900 dark:text-white uppercase truncate">{u.nome}</p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest truncate">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 border-l dark:border-zinc-800 pl-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-indigo-600" onClick={() => handleOpenForm(u)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:bg-red-500/10 hover:text-red-500" onClick={() => setDeleteTarget(u)} disabled={u.id === userLogado?.id}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                </div>
              </Card>
            ))}
          </div>
        )}

        {/* MODAL DE FORMULÁRIO */}
        {formOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-md dark:bg-zinc-900 border-zinc-800 shadow-2xl p-6">
              <h2 className="text-lg font-black uppercase mb-4 dark:text-white">{editing ? 'Editar Acesso' : 'Novo Acesso'}</h2>
              <form onSubmit={handleSave} className="space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Nome de Exibição</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} className="pl-9 h-11 rounded-xl dark:bg-black" placeholder="Ex: Lucca Calili" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Login (Email)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="pl-9 h-11 rounded-xl dark:bg-black" placeholder="Ex: lucca@empresa.com" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Senha</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input required type="text" value={formData.senha} onChange={e => setFormData({...formData, senha: e.target.value})} className="pl-9 h-11 rounded-xl dark:bg-black" placeholder="Senha segura" />
                  </div>
                </div>

                <div className="space-y-1 pb-2">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Permissão</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <div onClick={() => setFormData({...formData, role: 'comum'})} className={`p-3 rounded-xl border-2 text-center cursor-pointer transition-all ${formData.role === 'comum' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'}`}>
                      <span className="text-xs uppercase">Padrão</span>
                    </div>
                    <div onClick={() => setFormData({...formData, role: 'master'})} className={`p-3 rounded-xl border-2 text-center cursor-pointer transition-all ${formData.role === 'master' ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'}`}>
                      <span className="text-xs uppercase">Master</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t dark:border-zinc-800">
                  <Button type="button" variant="outline" className="flex-1 rounded-xl h-11" onClick={() => setFormOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={isSaving} className="flex-1 rounded-xl h-11 bg-indigo-600 hover:bg-indigo-700">
                    {isSaving ? 'Salvando...' : 'Salvar Conta'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* ALERTA DE EXCLUSÃO */}
        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 border-zinc-800">
            <AlertDialogHeader>
              <AlertDialogTitle className="dark:text-white uppercase text-sm">Remover Acesso?</AlertDialogTitle>
              <AlertDialogDescription className="dark:text-zinc-400 text-xs">O usuário "{deleteTarget?.nome}" não poderá mais entrar no sistema. Deseja continuar?</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Voltar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 rounded-xl">Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </PullToRefresh>
  );
}