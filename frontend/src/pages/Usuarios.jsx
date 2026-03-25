import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Shield, ShieldAlert, User, Pencil, Trash2, Plus, Building2, Globe } from 'lucide-react';
import { toast } from 'sonner';
import PullToRefresh from '@/components/PullToRefresh';
import EmptyState from '@/components/EmptyState';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Usuarios() {
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false); 
  
  // Barreira de Segurança e Contexto
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const isSuperMaster = userLogado?.role === 'super_master';
  const isMaster = userLogado?.role === 'master' || isSuperMaster;

  const [formData, setFormData] = useState({ 
    nome: '', email: '', senha: '', role: 'comum', empresa_id: userLogado?.empresa_id || '' 
  });

  // --- BUSCA DE USUÁRIOS (O Backend filtrará pela empresa do Header) ---
  const { data: usuarios = [], isLoading, refetch } = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/usuarios`, {
        headers: { 
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        }
      });
      if (!res.ok) throw new Error('Erro ao buscar usuários');
      return res.json();
    },
    enabled: isMaster 
  });

  // --- BUSCA DE EMPRESAS (Apenas se for Super Master e abrir o form) ---
  const { data: empresas = [] } = useQuery({
    queryKey: ['empresas'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/empresas`, {
        headers: { 'role': userLogado?.role }
      });
      return res.json();
    },
    enabled: isSuperMaster && formOpen
  });

  if (!isMaster) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4 opacity-80" />
        <h2 className="text-xl font-black uppercase text-zinc-900 dark:text-white">Acesso Negado</h2>
        <p className="text-zinc-500 text-sm mt-2">Apenas administradores podem gerenciar os acessos do sistema.</p>
      </div>
    );
  }

  const handleOpenForm = (user = null) => {
    if (user) {
      setEditing(user);
      setFormData({ 
        nome: user.nome, 
        email: user.email, 
        senha: '', // MÁGICA: Ao editar, a senha vem vazia para não sobrescrever sem querer
        role: user.role, 
        empresa_id: user.empresa_id 
      });
    } else {
      setEditing(null);
      setFormData({ 
        nome: '', email: '', senha: '', role: 'comum', 
        empresa_id: userLogado?.empresa_id || '' 
      });
    }
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    const url = editing ? `${API_URL}/usuarios/${editing.id}` : `${API_URL}/usuarios`;
    const method = editing ? 'PUT' : 'POST';

    // Se for criação, a senha é obrigatória.
    if (!editing && !formData.senha.trim()) {
      toast.error("A senha é obrigatória para novos acessos.");
      setIsSaving(false);
      return;
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar');
      
      toast.success(editing ? 'Usuário atualizado!' : 'Usuário criado!');
      
      // Se você se editou (ex: trocou a própria senha), recarrega a página pra forçar login novo
      if (editing && editing.id === userLogado?.id && formData.senha) {
        toast.info("Senha alterada. Faça login novamente.", { duration: 5000 });
        localStorage.removeItem('user_lcalili');
        window.location.href = '/';
      } else {
        setFormOpen(false);
        refetch();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${API_URL}/usuarios/${deleteTarget.id}`, { 
        method: 'DELETE',
        headers: { 
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        }
      });
      if (!res.ok) throw new Error('Erro ao excluir');
      toast.success('Usuário removido');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <PullToRefresh onRefresh={async () => await refetch()}>
      <div className="space-y-6 pb-20">
        
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Acessos</h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Equipe da Unidade</p>
          </div>
          <Button onClick={() => handleOpenForm()} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl h-11 font-bold uppercase text-xs tracking-wider shadow-lg shadow-indigo-500/20">
            <Plus className="w-4 h-4 mr-1.5" /> Novo Acesso
          </Button>
        </div>

        {usuarios.length === 0 ? (
          <EmptyState icon={Shield} title="Nenhum usuário" description="Crie contas para sua equipe acessar o app." />
        ) : (
          <div className="grid gap-3">
            {usuarios.map(u => (
              <Card key={u.id} className="p-4 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-100 transition-colors hover:border-indigo-500/30">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${u.role === 'super_master' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' : u.role === 'master' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                      {u.role === 'super_master' ? <Globe className="w-6 h-6" /> : u.role === 'master' ? <Shield className="w-6 h-6" /> : <User className="w-6 h-6" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-zinc-900 dark:text-white uppercase truncate leading-tight">{u.nome}</p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest truncate mt-0.5">
                        {u.role} {isSuperMaster && `• ${u.empresa?.nome || 'Sem Unidade'}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 border-l dark:border-zinc-800 pl-2">
                    <Button size="icon" variant="ghost" className="h-9 w-9 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400" onClick={() => handleOpenForm(u)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-9 w-9 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => setDeleteTarget(u)} disabled={u.id === userLogado?.id}>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
            <Card className="w-full max-w-md dark:bg-zinc-900 border-zinc-800 shadow-2xl p-6">
              <h2 className="text-lg font-black uppercase mb-4 dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-500" /> {editing ? 'Editar Acesso' : 'Novo Acesso'}
              </h2>
              <form onSubmit={handleSave} className="space-y-4">
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 ml-1">Nome</label>
                    <Input required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} className="h-11 rounded-xl dark:bg-black font-semibold" placeholder="Nome" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 ml-1">Permissão</label>
                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full h-11 rounded-xl border dark:bg-black border-zinc-200 dark:border-zinc-800 px-3 text-sm font-bold uppercase text-zinc-700 dark:text-zinc-300">
                      <option value="comum">COMUM</option>
                      <option value="master">MASTER</option>
                      {isSuperMaster && <option value="super_master">SUPER MASTER</option>}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500 ml-1">E-mail</label>
                  <Input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="h-11 rounded-xl dark:bg-black" placeholder="email@calili.com" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500 ml-1">
                    {editing ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha de Acesso'}
                  </label>
                  <Input value={formData.senha} onChange={e => setFormData({...formData, senha: e.target.value})} className="h-11 rounded-xl dark:bg-black placeholder:text-zinc-300 dark:placeholder:text-zinc-700" placeholder={editing ? '••••••••' : 'Senha'} />
                </div>

                {/* SELEÇÃO DE EMPRESA (APARECE APENAS PARA O SUPER MASTER) */}
                {isSuperMaster ? (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1 ml-1">
                      <Building2 className="w-3 h-3" /> Unidade Vinculada
                    </label>
                    <select 
                      required 
                      value={formData.empresa_id} 
                      onChange={e => setFormData({...formData, empresa_id: e.target.value})} 
                      className="w-full h-11 rounded-xl border dark:bg-black border-zinc-200 dark:border-zinc-800 px-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 uppercase"
                    >
                      <option value="">Selecionar Empresa...</option>
                      {empresas.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.nome} ({emp.tipo})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">Unidade Atual</p>
                    <p className="text-xs font-black dark:text-white uppercase tracking-tight">{userLogado?.empresa?.nome || 'Filial'}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t dark:border-zinc-800 mt-2">
                  <Button type="button" variant="ghost" className="flex-1 h-11 rounded-xl text-xs uppercase font-bold" onClick={() => setFormOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={isSaving} className="flex-1 rounded-xl h-11 bg-indigo-600 hover:bg-indigo-700 text-xs uppercase font-black tracking-wider shadow-lg shadow-indigo-500/20">
                    {isSaving ? 'Salvando...' : 'Confirmar'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 border-zinc-800 rounded-2xl w-[90%]">
            <AlertDialogHeader>
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <AlertDialogTitle className="text-center dark:text-white uppercase font-black text-lg">Remover Acesso?</AlertDialogTitle>
              <AlertDialogDescription className="text-center text-xs dark:text-zinc-400 font-medium">
                O usuário <strong className="text-red-500">{deleteTarget?.nome}</strong> perderá imediatamente o acesso ao aplicativo nesta unidade.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col sm:flex-col gap-2 mt-4">
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 w-full h-11 rounded-xl text-sm font-bold uppercase tracking-wider">
                Excluir Acesso
              </AlertDialogAction>
              <AlertDialogCancel className="w-full m-0 h-11 rounded-xl text-sm font-bold uppercase tracking-wider dark:bg-zinc-800 dark:text-white dark:border-zinc-700">
                Voltar
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </PullToRefresh>
  );
}