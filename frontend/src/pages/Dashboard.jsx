import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Smartphone, Users, Link2, AlertTriangle, ClipboardCheck, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import StatusBadge from '@/components/StatusBadge';
import PullToRefresh from '@/components/PullToRefresh';

// Componente de Card de Estatística atualizado
function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card className="relative overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{value}</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  
  // Busca de Dados
  const { data: coletores = [], isLoading: loadingC } = useQuery({
    queryKey: ['coletores'],
    queryFn: () => base44.entities.Coletor.list(),
  });

  const { data: funcionarios = [], isLoading: loadingF } = useQuery({
    queryKey: ['funcionarios'],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['coletores'] }),
      queryClient.invalidateQueries({ queryKey: ['funcionarios'] }),
    ]);
  };

  const isLoading = loadingC || loadingF;

  // Cálculos de Status
  const totalColetores = coletores.length;
  const emUso = coletores.filter(c => c.status === 'em_uso' || c.funcionario_id).length;
  const disponiveis = totalColetores - emUso;
  const manutencao = coletores.filter(c => c.status === 'manutencao').length;
  const ativos = funcionarios.filter(f => f.ativo !== false).length;

  // Dados para o Gráfico de Pizza
  const chartData = [
    { name: 'Livres', value: disponiveis, color: '#22c55e' },
    { name: 'Em Uso', value: emUso, color: '#4f46e5' },
  ];

  // Filtro de Atribuições Recentes
  const recentAssignments = coletores
    .filter(c => c.funcionario_id)
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-6 pb-10">
        {/* Título e Boas-vindas */}
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight uppercase">Painel de Controle</h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-1">COLETORES — Monitoramento em tempo real</p>
        </div>

        {/* Grade de Estatísticas */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={Smartphone} label="Total Coletores" value={totalColetores} accent="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
          <StatCard icon={Users} label="Funcionários" value={ativos} accent="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" />
          <StatCard icon={Link2} label="Atribuídos" value={emUso} accent="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
          <StatCard icon={AlertTriangle} label="Manutenção" value={manutencao} accent="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" />
        </div>

        {/* Seção do Gráfico de Ocupação */}
        <Card className="dark:bg-zinc-900 dark:border-zinc-800 border-zinc-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardCheck className="w-5 h-5 text-indigo-500" />
              <h2 className="font-semibold dark:text-white text-base">Ocupação da Frota</h2>
            </div>
            
            <div className="h-[220px] w-full">
              {totalColetores > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                  <AlertCircle className="w-10 h-10 mb-2 opacity-10" />
                  <p className="text-sm">Nenhum dado cadastrado</p>
                </div>
              )}
            </div>

            {/* Dica Gerencial */}
            {ativos > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">
                  Status: {((emUso / Math.max(ativos, 1)) * 100).toFixed(0)}% da sua equipe está operando um coletor agora.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lista de Atribuições Recentes */}
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white mb-3 uppercase tracking-wider">Últimas Movimentações</h2>
          {recentAssignments.length === 0 ? (
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardContent className="py-10 text-center">
                <p className="text-sm text-zinc-400 dark:text-zinc-500">Aguardando primeira movimentação...</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 overflow-hidden">
              <div className="divide-y dark:divide-zinc-800">
                {recentAssignments.map(c => (
                  <div key={c.id} className="flex items-center justify-between px-4 py-3 active:bg-zinc-100 dark:active:bg-zinc-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                        <Smartphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{c.nome}</p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">{c.funcionario_nome || 'Funcionário'}</p>
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </PullToRefresh>
  );
}