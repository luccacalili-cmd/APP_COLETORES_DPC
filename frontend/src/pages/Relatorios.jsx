import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, FileText, Download, SortAsc, CalendarDays, UserCheck } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import EmptyState from '@/components/EmptyState';

export default function Relatorios() {
  // Estado para controlar o tipo de ordenação: 'data' ou 'nome'
  const [ordenacao, setOrdenacao] = useState('data');

  // Busca os dados diretamente da nossa rota atualizada no backend
  const { data: historico = [], isLoading } = useQuery({
    queryKey: ['historico'],
    queryFn: async () => {
      const res = await fetch('http://10.8.1.78:3000/api/historico');
      if (!res.ok) throw new Error('Erro ao buscar histórico');
      return res.json();
    }
  });

  // Lógica de ordenação baseada no botão clicado
  const dadosOrdenados = useMemo(() => {
    const lista = [...historico];
    
    if (ordenacao === 'nome') {
      // Ordem Alfabética (A-Z) do Funcionário
      return lista.sort((a, b) => (a.funcionario_nome || '').localeCompare(b.funcionario_nome || ''));
    } else {
      // Ordem Cronológica (Mais recente primeiro)
      return lista.sort((a, b) => new Date(b.data_evento) - new Date(a.data_evento));
    }
  }, [historico, ordenacao]);

  // Função para baixar o Excel (agora com a coluna do Responsável)
  const exportToCSV = () => {
    const headers = ['Data/Hora', 'Tipo', 'Coletor', 'Funcionário', 'Registrado Por'];
    const rows = dadosOrdenados.map(h => [
      format(new Date(h.data_evento), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      h.tipo === 'atribuicao' ? 'Entrega' : 'Devolucao',
      h.coletor_nome,
      h.funcionario_nome,
      h.responsavel || 'Sistema' // Puxa o responsável para o Excel
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historico_COLETORES_${format(new Date(), 'yyyyMMdd')}.csv`;
    link.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      
      {/* CABEÇALHO E BOTÃO DE EXPORTAR */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight uppercase">Relatórios</h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-0.5">Histórico de movimentação</p>
        </div>
        {historico.length > 0 && (
          <Button onClick={exportToCSV} size="icon" variant="outline" className="rounded-xl border-zinc-200 dark:border-zinc-800">
            <Download className="w-4 h-4 text-zinc-500" />
          </Button>
        )}
      </div>

      {/* OS DOIS QUADRADOS DE ORDENAÇÃO */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setOrdenacao('data')}
          className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all active:scale-95 ${
            ordenacao === 'data' 
            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
            : 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900'
          }`}
        >
          <CalendarDays className={`w-6 h-6 mb-2 ${ordenacao === 'data' ? 'text-indigo-600' : 'text-zinc-400'}`} />
          <span className={`text-[10px] font-bold uppercase ${ordenacao === 'data' ? 'text-indigo-600' : 'text-zinc-500'}`}>Por Data</span>
        </button>

        <button
          onClick={() => setOrdenacao('nome')}
          className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all active:scale-95 ${
            ordenacao === 'nome' 
            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' 
            : 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900'
          }`}
        >
          <SortAsc className={`w-6 h-6 mb-2 ${ordenacao === 'nome' ? 'text-indigo-600' : 'text-zinc-400'}`} />
          <span className={`text-[10px] font-bold uppercase ${ordenacao === 'nome' ? 'text-indigo-600' : 'text-zinc-500'}`}>Por Nome</span>
        </button>
      </div>

      {/* LISTAGEM DE CARDS */}
      {historico.length === 0 ? (
        <Card className="dark:bg-zinc-900 dark:border-zinc-800">
          <CardContent className="py-12">
            <EmptyState icon={FileText} title="Nenhum histórico" description="As atribuições aparecerão aqui" />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {dadosOrdenados.map((h) => (
            <Card key={h.id} className="dark:bg-zinc-900 dark:border-zinc-800 border-zinc-100 overflow-hidden shadow-sm">
              <CardContent className="p-4">
                
                {/* LINHA 1: NOME DO COLETOR E BADGE DE STATUS */}
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-zinc-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-zinc-900 dark:text-white truncate uppercase tracking-tight">
                          {h.coletor_nome}
                        </p>
                        <Badge
                          variant="outline"
                          className={`text-[9px] uppercase font-bold py-0 ${
                            h.tipo === 'atribuicao'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400'
                          }`}
                        >
                          {h.tipo === 'atribuicao' ? 'Entrega' : 'Devolução'}
                        </Badge>
                      </div>
                      
                      {/* NOME DO FUNCIONÁRIO QUE PEGOU/DEVOLVEU */}
                      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300 truncate">
                        {h.funcionario_nome}
                      </p>
                    </div>
                  </div>
                </div>

                {/* LINHA 2 (NOVA): DATA E NOME DE QUEM REGISTROU A OPERAÇÃO */}
                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/50 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono uppercase">
                      {format(new Date(h.data_evento), "dd MMM yyyy '—' HH:mm", { locale: ptBR })}
                    </p>
                    
                    {/* QUEM REGISTROU */}
                    <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-800/50 px-2 py-0.5 rounded-md">
                      <UserCheck className="w-3 h-3 text-indigo-500" />
                      <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                        Por: <span className="text-indigo-600 dark:text-indigo-400">{h.responsavel || 'Sistema'}</span>
                      </p>
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}