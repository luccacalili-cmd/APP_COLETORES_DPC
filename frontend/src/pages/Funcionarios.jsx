import ScannerDialog from '@/components/ScannerDialog';
import { useState } from 'react';
import { base44 } from '@/api/base44Client';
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
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // --- CONTROLE DE ACESSO ---
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const isMaster = userLogado?.role === 'master';

  const { data: funcionarios = [], isLoading } = useQuery({
    queryKey: ['funcionarios'],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const totalFuncionarios = funcionarios.length;

  const createMut = useMutation({
    mutationFn: (data) => base44.entities.Funcionario.create(data),
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios'] }); 
      setFormOpen(false); 
      toast.success('Funcionário cadastrado'); 
    },
  });

  const updateMut = useMutation({
    // AJUSTADO: Usando fetch direto para enviar o role no header e validar a edição no backend
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`http://10.8.1.78:3000/api/funcionarios/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'role': userLogado?.role
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Erro ao atualizar');
      return resData;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios'] }); 
      setFormOpen(false); 
      toast.success('Funcionário atualizado'); 
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao atualizar funcionário');
    }
  });

  const deleteMut = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`http://10.8.1.78:3000/api/funcionarios/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'role': userLogado?.role 
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir');
      return data;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['funcionarios'] }); 
      setDeleteTarget(null); 
      toast.success('Funcionário removido'); 
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao excluir funcionário');
    }
  });

  const handleSave = (formData) => {
    const nomeExiste = funcionarios.some(f => 
      f.nome.toLowerCase() === formData.nome.toLowerCase() && 
      (!editing || f.id !== editing.id)
    );
    
    if (nomeExiste) {
      toast.error('Já existe um funcionário com este nome');
      return;
    }

    if (editing) {
      updateMut.mutate({ id: editing.id, data: formData });
    } else {
      createMut.mutate(formData);
    }
  };

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['funcionarios'] });
  };

  const filtered = funcionarios.filter(f =>
    f.nome?.toLowerCase().includes(search.toLowerCase()) ||
    f.matricula?.toLowerCase().includes(search.toLowerCase()) ||
    f.cargo?.toLowerCase().includes(search.toLowerCase()) ||
    f.departamento?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
  }

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-6 pb-20">
        
        {/* CABEÇALHO */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight uppercase">Funcionários</h1>
            <div className="mt-1 text-[10px] uppercase font-bold tracking-wider">
              <span className="text-zinc-500 text-xs lowercase font-normal">Total: <strong>{totalFuncionarios}</strong></span>
            </div>
          </div>
          
          <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl" >
            <Plus className="w-4 h-4 mr-1.5" /> Novo Funcionário
          </Button>
        </div>

        {/* BARRA DE BUSCA */}
        <div className="relative max-w-sm px-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar funcionário..." className="pl-10 h-12 rounded-xl border-zinc-200 dark:border-zinc-800 shadow-none" />
        </div>

        {/* LISTAGEM */}
        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="Nenhum funcionário" description={funcionarios.length === 0 ? 'Cadastre o primeiro' : 'Tente outra busca'} />
        ) : (
          <div className="grid gap-2">
            {filtered.map(f => (
              <Card key={f.id} className="p-4 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-indigo-50 dark:bg-indigo-900/30">
                      <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white truncate uppercase tracking-tighter">{f.nome}</p>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate font-medium uppercase tracking-tight">
                        {[f.cargo, f.departamento].filter(Boolean).join(' · ') || 'OPERADOR'}
                        {f.matricula && <span className="text-zinc-300 dark:text-zinc-600"> — MAT: {f.matricula}</span>}
                      </p>
                    </div>
                  </div>

                  {/* AÇÕES */}
                  <div className="flex items-center gap-1 flex-shrink-0 border-l dark:border-zinc-800 pl-2 ml-1">
                    {/* EDITAR: Trancado só para MASTER */}
                    {isMaster && (
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditing(f); setFormOpen(true); }}>
                        <Pencil className="w-4 h-4 text-zinc-400" />
                      </Button>
                    )}
                    
                    {/* EXCLUIR: Trancado só para MASTER */}
                    {isMaster && (
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setDeleteTarget(f)}>
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <FuncionarioFormDialog open={formOpen} onOpenChange={setFormOpen} funcionario={editing} onSave={handleSave} isSaving={createMut.isPending || updateMut.isPending} />

        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 border-zinc-800">
            <AlertDialogHeader>
              <AlertDialogTitle className="dark:text-white uppercase text-sm">Excluir funcionário?</AlertDialogTitle>
              <AlertDialogDescription className="dark:text-zinc-400 text-xs">Tem certeza que deseja excluir "{deleteTarget?.nome}"? O histórico de logs será mantido nos relatórios.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => deleteMut.mutate(deleteTarget.id)} 
                disabled={deleteMut.isPending}
                className="bg-red-600 hover:bg-red-700 rounded-xl"
              >
                {deleteMut.isPending ? 'Excluindo...' : 'Confirmar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </PullToRefresh>
  );
}