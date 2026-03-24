import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom'; // Adicionado para detectar troca de aba
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, Search, Smartphone, Pencil, Trash2, UserPlus, Ban } from 'lucide-react';
import { toast } from 'sonner';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import ColetorFormDialog from '@/components/coletores/ColetorFormDialog';
import AtribuirDialog from '@/components/coletores/AtribuirDialog';
import PullToRefresh from '@/components/PullToRefresh';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Coletores() {
  const queryClient = useQueryClient();
  const location = useLocation(); // Hook para monitorar a URL atual
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignColetor, setAssignColetor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const isMaster = userLogado?.role === 'master' || userLogado?.role === 'super_master';

  // --- BUSCA DE COLETORES COM CACHE BUSTER ---
  const { data: coletores = [], isLoading, refetch: refetchColetores } = useQuery({
    queryKey: ['coletores'],
    queryFn: async () => {
      const res = await fetch(`http://10.8.1.78:3000/api/coletores?cachebuster=${Date.now()}`, {
        headers: {
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        }
      });
      return res.json();
    },
    networkMode: 'always', 
    staleTime: 0,
    gcTime: 0,
  });

  // --- BUSCA DE FUNCIONÁRIOS COM CACHE BUSTER ---
  const { data: funcionarios = [], refetch: refetchFuncionarios } = useQuery({
    queryKey: ['funcionarios'],
    queryFn: async () => {
      const res = await fetch(`http://10.8.1.78:3000/api/funcionarios?cachebuster=${Date.now()}`, {
        headers: {
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        }
      });
      return res.json();
    },
    networkMode: 'always',
    staleTime: 0,
    gcTime: 0,
  });

  // ATUALIZAÇÃO AUTOMÁTICA AO ENTRAR NA ABA OU MUDAR ROTA
  useEffect(() => {
    refetchColetores();
    refetchFuncionarios();
  }, [location.pathname, refetchColetores, refetchFuncionarios]);

  const updateMut = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`http://10.8.1.78:3000/api/coletores/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Erro ao atualizar');
      return resData;
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['coletores'] }); 
      setFormOpen(false); 
      setEditing(null);
      toast.success('Coletor atualizado!'); 
    },
    onError: (err) => toast.error(err.message)
  });

  const deleteMut = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`http://10.8.1.78:3000/api/coletores/${id}`, {
        method: 'DELETE',
        headers: {
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id
        }
      });
      if (!res.ok) {
        const resData = await res.json();
        throw new Error(resData.error || 'Erro ao excluir');
      }
      return res.json();
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ['coletores'] }); 
      setDeleteTarget(null); 
      toast.success('Coletor excluído com sucesso'); 
    },
    onError: (err) => toast.error(err.message)
  });

  const handleSave = async (formData) => {
    if (editing) {
      updateMut.mutate({ id: editing.id, data: formData });
    } else {
      try {
        const res = await fetch('http://10.8.1.78:3000/api/coletores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'role': userLogado?.role,
            'empresa_id': userLogado?.empresa_id
          },
          body: JSON.stringify(formData)
        });
        const resData = await res.json();
        if (!res.ok) throw new Error(resData.error || 'Erro ao cadastrar');
        queryClient.invalidateQueries({ queryKey: ['coletores'] });
        setFormOpen(false);
        toast.success('Novo coletor cadastrado');
      } catch (e) {
        toast.error(e.message);
      }
    }
  };

  const handleAssign = async (coletor, func) => {
    try {
      const coletorEmUso = coletores.find(c => c.funcionario_nome === func.nome && c.id !== coletor.id);
      if (coletorEmUso) {
        toast.error(`Bloqueado: ${func.nome} já pegou o ${coletorEmUso.nome}`);
        return; 
      }
      const res = await fetch('http://10.8.1.78:3000/api/atribuir', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id 
        },
        body: JSON.stringify({
          coletor_id: coletor.id,
          funcionario_id: func.id,
          tipo: 'atribuicao',
          responsavel: userLogado?.nome || 'Sistema'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro na requisição');
      queryClient.invalidateQueries({ queryKey: ['coletores'] });
      queryClient.invalidateQueries({ queryKey: ['historico'] });
      toast.success('Atribuído com sucesso!');
      setAssignOpen(false);
    } catch (e) {
      toast.error(e.message || 'Erro ao atribuir coletor');
    }
  };

  const handleUnassign = async (coletor) => {
    try {
      const idDono = coletor.funcionario_id || coletor.funcionarioId || coletor.funcionario?.id;
      const res = await fetch('http://10.8.1.78:3000/api/atribuir', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'role': userLogado?.role,
          'empresa_id': userLogado?.empresa_id 
        },
        body: JSON.stringify({
          coletor_id: coletor.id,
          funcionario_id: idDono,
          tipo: 'remocao',
          responsavel: userLogado?.nome || 'Sistema'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro na requisição');
      queryClient.invalidateQueries({ queryKey: ['coletores'] });
      queryClient.invalidateQueries({ queryKey: ['historico'] });
      toast.success('Coletor devolvido!');
      setAssignOpen(false);
    } catch (e) {
      toast.error('Erro ao remover vínculo');
    }
  };

  const { emUso, disponiveis, outros } = useMemo(() => {
    const filtrados = coletores.filter(c =>
      c.nome?.toLowerCase().includes(search.toLowerCase()) ||
      c.numero_serie?.toLowerCase().includes(search.toLowerCase()) ||
      c.funcionario_nome?.toLowerCase().includes(search.toLowerCase())
    );
    return {
      emUso: filtrados.filter(c => c.status === 'em_uso'),
      disponiveis: filtrados.filter(c => c.status === 'disponivel'),
      outros: filtrados.filter(c => c.status !== 'em_uso' && c.status !== 'disponivel')
    };
  }, [coletores, search]);

  const chartData = [
    { name: 'Disponíveis', value: disponiveis.length, color: '#22c55e' },
    { name: 'Em Uso', value: emUso.length, color: '#4f46e5' },
  ];

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['coletores'] }),
      queryClient.invalidateQueries({ queryKey: ['funcionarios'] }),
    ]);
  };

  if (isLoading) return <div className="flex items-center justify-center py-20"><div className="w-6 h-6 border-2 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

  const RenderColetorCard = (c) => {
    const isManutencao = c.status === 'manutencao' || c.status === 'em_manutencao';
    const cardClickable = !isManutencao;

    const handleCardClick = () => {
      if (isManutencao) {
        toast.error('Este coletor está em manutenção.');
        return;
      }
      setAssignColetor(c); 
      setAssignOpen(true);
    };

    return (
      <Card 
        key={c.id} 
        className={`dark:bg-[#121214] dark:border-zinc-800 shadow-sm border-zinc-100 overflow-hidden transition-all ${
          cardClickable ? 'cursor-pointer active:scale-[0.98] hover:bg-zinc-50 dark:hover:bg-zinc-800/50' : ''
        } ${isManutencao ? 'opacity-60 grayscale-[0.2]' : ''}`}
        onClick={handleCardClick}
      >
        <div className="p-3 sm:p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isManutencao ? 'bg-zinc-200 dark:bg-zinc-800' : 'bg-indigo-50 dark:bg-indigo-900/20'}`}>
              <Smartphone className={`w-5 h-5 ${isManutencao ? 'text-zinc-500' : 'text-indigo-500'}`} />
            </div>
            <span className="text-3xl font-black text-zinc-900 dark:text-white tracking-tighter">
              {c.nome}
            </span>
          </div>

          <div className="flex-1 flex justify-center min-w-0">
            {c.status === 'em_uso' ? (
              <span className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tight truncate">
                {c.funcionario_nome}
              </span>
            ) : (
              <span className={`text-sm font-bold uppercase tracking-widest ${isManutencao ? 'text-rose-500 dark:text-rose-400' : 'text-zinc-400 dark:text-zinc-600 opacity-50'}`}>
                {isManutencao ? 'Em Conserto' : 'Disponível'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              {c.numero_serie || 'S/N'}
            </span>
            <StatusBadge status={c.status} />
            <div className="flex items-center gap-1">
              <UserPlus className={`w-5 h-5 ${isManutencao ? 'text-zinc-300' : 'text-zinc-400'}`} />
              {isMaster && (
                <>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-white transition-colors" onClick={(e) => { e.stopPropagation(); setEditing(c); setFormOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" onClick={(e) => { e.stopPropagation(); setDeleteTarget(c); }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-6 pb-20">
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight">Coletores</h1>
          </div>
          {isMaster && (
            <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-indigo-600 rounded-xl h-11">
              <Plus className="w-4 h-4 mr-1.5" /> Novo
            </Button>
          )}
        </div>

        <Card className="p-4 dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 h-[200px] shadow-sm">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius={55} outerRadius={75} paddingAngle={5} dataKey="value" animationDuration={800}>
                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px', color: '#fff' }} />
              <Legend verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <div className="relative px-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar..." className="pl-10 h-12 rounded-xl border-zinc-200 dark:border-zinc-800 shadow-none" />
        </div>

        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-2 px-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> Em Uso ({emUso.length})
            </h2>
            <div className="grid gap-2">{emUso.map(RenderColetorCard)}</div>
          </section>

          <Separator className="dark:bg-zinc-800" />

          <section className="space-y-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-2 px-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Disponíveis ({disponiveis.length})
            </h2>
            <div className="grid gap-2">{disponiveis.map(RenderColetorCard)}</div>
          </section>

          {outros.length > 0 && (
            <section className="space-y-3 opacity-60">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 px-2">Outros Status</h2>
              <div className="grid gap-2">{outros.map(RenderColetorCard)}</div>
            </section>
          )}
        </div>

        <ColetorFormDialog open={formOpen} onOpenChange={setFormOpen} coletor={editing} onSave={handleSave} isSaving={updateMut.isPending} />
        
        <AtribuirDialog 
          open={assignOpen} 
          onOpenChange={setAssignOpen} 
          coletor={assignColetor} 
          funcionarios={funcionarios} 
          coletores={coletores} 
          onAssign={handleAssign} 
          onUnassign={handleUnassign} 
          isSaving={false} 
        />

        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent className="dark:bg-zinc-900 border-zinc-800">
            <AlertDialogHeader><AlertDialogTitle className="dark:text-white uppercase text-sm">Excluir Ativo?</AlertDialogTitle></AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Voltar</AlertDialogCancel>
              <AlertDialogAction onClick={() => deleteMut.mutate(deleteTarget.id)} className="bg-red-600 rounded-xl">Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PullToRefresh>
  );
}