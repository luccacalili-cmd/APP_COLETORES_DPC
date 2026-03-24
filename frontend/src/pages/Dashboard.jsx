import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Smartphone, Users, Link2, AlertTriangle, ClipboardCheck, AlertCircle, Building2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import StatusBadge from '@/components/StatusBadge';
import PullToRefresh from '@/components/PullToRefresh';

// Componente de Card de Estatística
function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card className="relative overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-100">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{value}</p>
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
  
  // Identifica o contexto da unidade atual
  const userJson = localStorage.getItem('user_lcalili');
  const userLogado = userJson ? JSON.parse(userJson) : null;
  const nomeUnidade = userLogado?.empresa?.nome || 'DPC DISTRIBUIDOR';
  const isSuperMaster = userLogado?.role === 'super_master';

  // Busca de Dados (O Backend filtra pela empresa do usuário nos headers)
  // A chave inclui o empresa_id para limpar o cache ao trocar de unidade
  const { data: coletores = [], isLoading: loadingC } = useQuery({
    queryKey: ['coletores', userLogado?.empresa_id],
    queryFn: () => base44.entities.Coletor.list(),
  });

  const { data: funcionarios = [], isLoading: loadingF } = useQuery({
    queryKey: ['funcionarios', userLogado?.empresa_id],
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
  const manutencao = coletores.filter(c => c.status === 'manutencao').length;
  const disponiveis = totalColetores - emUso - manutencao;
  const ativos = funcionarios.filter(f => f.ativo !== false).length;

  // Dados Dinâmicos para o Gráfico de Pizza
  const chartData = [
    { name: 'Livres', value: disponiveis, color: '#22c55e' }, // Verde
    { name: 'Em Uso', value: emUso, color: '#6366f1' },       // Indigo
  ];

  // Só mostra a fatia de manutenção se tiver algum coletor quebrado
  if (manutencao > 0) {
    chartData.push({ name: 'Manutenção', value: manutencao, color: '#f59e0b' }); // Laranja
  }

  // Filtro de Atribuições Recentes
  const recentAssignments = coletores
    .filter(c => c.funcionario_id)
    .sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0))
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-6 pb-20">
        
        {/* Cabeçalho de Contexto da Unidade */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight uppercase">Dashboard</h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1 mt-1">
              <Building2 className="w-3 h-3 text-indigo-500" /> {nomeUnidade}
            </p>
          </div>
          {isSuperMaster && (
            <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-lg">
              Modo TI
            </div>
          )}
        </div>

        {/* Grade de Estatísticas */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={Smartphone} label="Coletores" value={totalColetores} accent="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
          <StatCard icon={Users} label="Equipe" value={ativos} accent="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" />
          <StatCard icon={Link2} label="Em Uso" value={emUso} accent="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
          <StatCard icon={AlertTriangle} label="Manutenção" value={manutencao} accent="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" />
        </div>

        {/* Seção do Gráfico de Ocupação */}
        <Card className="dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-200 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-indigo-500" />
                <h2 className="font-bold dark:text-white text-sm uppercase tracking-tight">Ocupação da Frota</h2>
              </div>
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
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#a1a1aa' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500 bg-zinc-50 dark:bg-black/20 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <AlertCircle className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-xs font-bold uppercase tracking-wider">Sem equipamentos</p>
                </div>
              )}
            </div>

            {/* Dica Gerencial */}
            {totalColetores > 0 && (
              <div className="mt-4 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50">
                <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-wide text-center">
                  {((emUso / totalColetores) * 100).toFixed(0)}% da frota local está em operação.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lista de Atribuições Recentes */}
        <div>
          <h2 className="text-[11px] font-black text-zinc-500 dark:text-zinc-400 mb-3 uppercase tracking-widest pl-1">
            Últimas Movimentações na Unidade
          </h2>
          {recentAssignments.length === 0 ? (
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-200 border-dashed">
              <CardContent className="py-10 text-center">
                <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Nenhuma atribuição</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 shadow-sm border-zinc-200 overflow-hidden">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
                {recentAssignments.map(c => (
                  <div key={c.id} className="flex items-center justify-between px-4 py-3 active:bg-zinc-50 dark:active:bg-zinc-800/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                        <Smartphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-black text-zinc-900 dark:text-white uppercase truncate">{c.nome}</p>
                        <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest truncate">{c.funcionario_nome || 'Funcionário'}</p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={c.status} />
                    </div>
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