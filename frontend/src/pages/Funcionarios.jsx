import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, Search, Users, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '@/components/EmptyState';
import FuncionarioFormDialog from '@/components/funcionarios/FuncionarioFormDialog';
import PullToRefresh from '@/components/PullToRefresh';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Funcionarios() {
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // --- LOGICA DE ACESSO E CONTEXTO ---
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  
  const empresaAtivaId = userLogado?.empresa_id || ''; 
  
  // REGRA ATUALIZADA:
  // Master e Super Master podem Criar, Editar e Apagar.
  // Comum só pode Criar (não vê os botões de editar/excluir).
  const podeGerenciar = userLogado?.role === 'master' || userLogado?.role === 'super_master';

  // --- BUSCA DE DADOS ---
  const { data: rawData = [], isLoading, refetch } = useQuery({
    queryKey: ['funcionarios', empresaAtivaId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/funcionarios`, {
        headers: {
          'role': userLogado?.role,
          'empresa_id': empresaAtivaId
        }
      });
      if (!res.ok) throw new Error('Erro ao buscar funcionários');
      return res.json();
    },
  });

  const funcionarios = Array.isArray(rawData) ? rawData : [];
  const totalFuncionarios = funcionarios.length;

  const createMut = useMutation({
    mutationFn: async (data) => {
      const res = await fetch(`${API_URL}/funcionarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': empresaAtivaId
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Erro ao cadastrar');
      return resData;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios', empresaAtivaId] }); 
      setFormOpen(false); 
      toast.success('Funcionário cadastrado!'); 
    },
    onError: (error) => toast.error(error.message)
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`${API_URL}/funcionarios/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': empresaAtivaId
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Erro ao atualizar');
      return resData;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios', empresaAtivaId] }); 
      setFormOpen(false); 
      setEditing(null);
      toast.success('Dados atualizados'); 
    },
    onError: (error) => toast.error(error.message)
  });

  const deleteMut = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${API_URL}/funcionarios/${id}`, {
        method: 'DELETE',
        headers: {
          'role': userLogado?.role,
          'empresa_id': empresaAtivaId
        }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao remover');
      }
      return res.json();
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios', empresaAtivaId] }); 
      setDeleteTarget(null); 
      toast.success('Removido com sucesso'); 
    },
    onError: (error) => toast.error(error.message)
  });

  const handleSave = (formData) => {
    const nomeExiste = funcionarios.some(f => 
      f.nome?.toLowerCase() === formData.nome?.toLowerCase() && 
      (!editing || f.id !== editing.id)
    );
    
    if (nomeExiste) return toast.error('Nome já cadastrado nesta unidade');

    if (editing) {
      updateMut.mutate({ id: editing.id, data: formData });
    } else {
      createMut.mutate(formData);
    }
  };

  const filtered = funcionarios.filter(f =>
    f.nome?.toLowerCase().includes(search.toLowerCase()) ||
    f.matricula?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-t-indigo-600 rounded-full animate-spin" /></div>;

  return (
    <PullToRefresh onRefresh={() => refetch()}>
      <div className="space-y-6 pb-20">
        
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">Funcionários</h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase">Unidade: {userLogado?.empresa?.nome || 'Selecionada'}</p>
          </div>
          
          <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-indigo-600 h-11 rounded-xl">
            <Plus className="w-4 h-4 mr-1.5" /> Novo
          </Button>
        </div>

        <div className="relative max-w-sm px-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="pl-10 h-12 rounded-xl" />
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="Nenhum resultado" description="Tente outra busca ou mude de unidade." />
        ) : (
          <div className="grid gap-2">
            {filtered.map(f => (
              <Card key={f.id} className="p-4 dark:bg-zinc-900 shadow-sm transition-all hover:border-indigo-500/30">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                      <Users className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white uppercase truncate">{f.nome}</p>
                      <p className="text-[10px] text-zinc-400 uppercase font-medium">{f.cargo || 'Operador'} • MAT: {f.matricula || '---'}</p>
                    </div>
                  </div>

                  {/* Mostra botões de gestão apenas para Master ou Super Master */}
                  {podeGerenciar && (
                    <div className="flex items-center gap-1 border-l pl-2 dark:border-zinc-800">
                      <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => { setEditing(f); setFormOpen(true); }}>
                        <Pencil className="w-4 h-4 text-zinc-400" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setDeleteTarget(f)}>
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        <FuncionarioFormDialog open={formOpen} onOpenChange={setFormOpen} funcionario={editing} onSave={handleSave} isSaving={createMut.isPending || updateMut.isPending} />

        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 rounded-2xl">
            <AlertDialogHeader>
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <AlertDialogTitle className="uppercase font-black text-center">Desativar Funcionário?</AlertDialogTitle>
              <AlertDialogDescription className="text-center text-xs">
                O funcionário <strong>{deleteTarget?.nome}</strong> será desativado desta unidade.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col gap-2 mt-4">
              <AlertDialogAction onClick={() => deleteMut.mutate(deleteTarget.id)} className="bg-red-600 h-11 rounded-xl w-full">Confirmar Exclusão</AlertDialogAction>
              <AlertDialogCancel className="h-11 rounded-xl w-full">Cancelar</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </PullToRefresh>
  );
}