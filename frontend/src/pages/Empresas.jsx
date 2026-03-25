import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Building2, Plus, ShieldAlert, Globe, MapPin, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import PullToRefresh from '@/components/PullToRefresh';
import EmptyState from '@/components/EmptyState';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Empresas() {
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ nome: '', tipo: 'FILIAL' });

  // --- BARREIRA DE SEGURANÇA ---
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const isSuperMaster = userLogado?.role === 'super_master';

  // --- BUSCA DE DADOS ---
  const { data: empresas = [], isLoading, refetch } = useQuery({
    queryKey: ['empresas'],
    queryFn: () => base44.entities.Empresa.list(),
    enabled: isSuperMaster // Só busca se for Super Master
  });

  // --- MUTAÇÕES (CRIAR / EDITAR) ---
  const saveMut = useMutation({
    mutationFn: async (data) => {
      if (editing) {
        // Rota de Edição (PUT)
        const res = await fetch(`${API_URL}/empresas/${editing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'role': userLogado?.role },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Erro ao editar');
        return res.json();
      } else {
        // Rota de Criação (POST via base44)
        return base44.entities.Empresa.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      setFormOpen(false);
      setEditing(null);
      setFormData({ nome: '', tipo: 'FILIAL' });
      toast.success(editing ? 'Unidade atualizada!' : 'Unidade cadastrada com sucesso!');
    },
    onError: () => toast.error(editing ? 'Erro ao atualizar unidade.' : 'Erro ao cadastrar. Nome pode já existir.')
  });

  // --- MUTAÇÃO (EXCLUIR) ---
  const deleteMut = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${API_URL}/empresas/${id}`, {
        method: 'DELETE',
        headers: { 'role': userLogado?.role }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir unidade');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      setDeleteTarget(null);
      toast.success('Unidade removida com sucesso');
    },
    onError: (err) => {
      toast.error(err.message || 'Erro ao excluir. Verifique se há usuários vinculados.');
    }
  });

  // --- FUNÇÕES DE CONTROLE DA TELA ---
  const handleOpenForm = (empresa = null) => {
    if (empresa) {
      setEditing(empresa);
      setFormData({ nome: empresa.nome, tipo: empresa.tipo });
    } else {
      setEditing(null);
      setFormData({ nome: '', tipo: 'FILIAL' });
    }
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.nome.trim()) return toast.error('Informe o nome da empresa');
    saveMut.mutate(formData);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deleteMut.mutate(deleteTarget.id);
    }
  };

  // Se não for Super Master, bloqueia a tela inteira
  if (!isSuperMaster) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4 opacity-80" />
        <h2 className="text-xl font-black uppercase text-zinc-900 dark:text-white">Acesso Restrito</h2>
        <p className="text-zinc-500 text-sm mt-2">Apenas o administrador global (Super Master) pode gerenciar unidades de negócio.</p>
      </div>
    );
  }

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <PullToRefresh onRefresh={async () => await refetch()}>
      <div className="space-y-6 pb-20">
        
        {/* CABEÇALHO */}
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Unidades</h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Matriz e Filiais</p>
          </div>
          <Button onClick={() => handleOpenForm()} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl h-11">
            <Plus className="w-4 h-4 mr-1.5" /> Nova Unidade
          </Button>
        </div>

        {/* LISTAGEM DE EMPRESAS */}
        {empresas.length === 0 ? (
          <EmptyState icon={Building2} title="Nenhuma empresa" description="Cadastre a matriz ou filiais para começar." />
        ) : (
          <div className="grid gap-3">
            {empresas.map(emp => (
              <Card key={emp.id} className="p-4 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-100 transition-all hover:border-indigo-500/30">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${emp.tipo === 'MATRIZ' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-500' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'}`}>
                      {emp.tipo === 'MATRIZ' ? <Globe className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-black text-zinc-900 dark:text-white uppercase truncate">{emp.nome}</p>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">{emp.tipo}</p>
                    </div>
                  </div>
                  
                  {/* AÇÕES (EDITAR E EXCLUIR) */}
                  <div className="flex items-center gap-1 shrink-0 border-l dark:border-zinc-800 pl-2">
                    <Button size="icon" variant="ghost" className="h-9 w-9 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400" onClick={() => handleOpenForm(emp)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-9 w-9 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => setDeleteTarget(emp)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* MODAL DE CADASTRO / EDIÇÃO */}
        {formOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <Card className="w-full max-w-md p-6 dark:bg-zinc-900 border-zinc-800 animate-in fade-in zoom-in duration-200">
              <h2 className="text-lg font-black uppercase mb-4 dark:text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-500" /> {editing ? 'Editar Unidade' : 'Cadastrar Unidade'}
              </h2>
              <form onSubmit={handleSave} className="space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Nome da Empresa</label>
                  <Input 
                    required 
                    autoFocus
                    value={formData.nome} 
                    onChange={e => setFormData({...formData, nome: e.target.value.toUpperCase()})} 
                    className="h-11 rounded-xl dark:bg-black border-zinc-200 dark:border-zinc-800 font-semibold" 
                    placeholder="Ex: CALILI LOGISTICA LTDA" 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Tipo de Unidade</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      type="button"
                      variant={formData.tipo === 'MATRIZ' ? 'default' : 'outline'}
                      onClick={() => setFormData({...formData, tipo: 'MATRIZ'})}
                      className={`rounded-xl h-11 font-black tracking-wider ${formData.tipo === 'MATRIZ' ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'}`}
                    >
                      MATRIZ
                    </Button>
                    <Button 
                      type="button"
                      variant={formData.tipo === 'FILIAL' ? 'default' : 'outline'}
                      onClick={() => setFormData({...formData, tipo: 'FILIAL'})}
                      className={`rounded-xl h-11 font-black tracking-wider ${formData.tipo === 'FILIAL' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'}`}
                    >
                      FILIAL
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t dark:border-zinc-800 mt-2">
                  <Button type="button" variant="ghost" className="flex-1 rounded-xl h-11 uppercase font-bold text-xs" onClick={() => setFormOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={saveMut.isPending} className="flex-1 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white font-black uppercase tracking-wider text-xs h-11">
                    {saveMut.isPending ? 'Salvando...' : (editing ? 'Atualizar' : 'Confirmar')}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* ALERTA DE EXCLUSÃO */}
        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 border-zinc-800 rounded-2xl w-[90%]">
            <AlertDialogHeader>
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <AlertDialogTitle className="text-center dark:text-white uppercase font-black text-lg">Apagar Unidade?</AlertDialogTitle>
              <AlertDialogDescription className="text-center text-xs dark:text-zinc-400 font-medium">
                Você está prestes a apagar a unidade <strong className="text-red-500">{deleteTarget?.nome}</strong>. 
                <br/><br/>
                <span className="opacity-80">Atenção: A exclusão será bloqueada se houver usuários, funcionários ou coletores nela.</span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col sm:flex-col gap-2 mt-4">
              <AlertDialogAction onClick={handleDelete} disabled={deleteMut.isPending} className="bg-red-600 hover:bg-red-700 w-full h-11 rounded-xl text-sm font-bold uppercase tracking-wider">
                {deleteMut.isPending ? 'Apagando...' : 'Sim, Apagar'}
              </AlertDialogAction>
              <AlertDialogCancel className="w-full m-0 h-11 rounded-xl text-sm font-bold uppercase tracking-wider dark:bg-zinc-800 dark:text-white dark:border-zinc-700">
                Cancelar
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </PullToRefresh>
  );
}