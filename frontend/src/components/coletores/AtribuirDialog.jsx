import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, UserMinus, AlertCircle, QrCode } from 'lucide-react';
import ScannerDialog from '@/components/ScannerDialog';
import { toast } from 'sonner'; // Importando para avisar se o funcionário estiver ocupado

export default function AtribuirDialog({ open, onOpenChange, coletor, funcionarios, coletores, onAssign, onUnassign, isSaving }) {
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    setSearch('');
  }, [open]);

  // Função para gerar o som de "Bip"
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); // Frequência do bip
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.2);
    } catch (e) {
      console.error("Erro ao tocar bip", e);
    }
  };

  const handleScan = (decodedText) => {
    playBeep(); // Toca o som assim que bipa
    setSearch(decodedText);

    // 1. Procura o funcionário pelo nome ou matrícula exata (sem diferenciar maiúsculas/minúsculas)
    const encontrado = (funcionarios || []).find(f => 
      f.nome?.toLowerCase() === decodedText.toLowerCase() || 
      f.matricula?.toLowerCase() === decodedText.toLowerCase()
    );

    if (encontrado) {
      // 2. Verifica se ele já está com outro coletor
      const ocupado = coletores?.find(c => 
        (c.funcionario_id === encontrado.id || c.funcionarioId === encontrado.id || c.funcionario?.id === encontrado.id) 
        && c.id !== coletor?.id
      );

      if (!ocupado) {
        // 3. SE ENCONTRADO E LIVRE: ATRIBUI AUTOMÁTICO
        onAssign(coletor, encontrado);
        setScannerOpen(false); // Fecha câmera
        onOpenChange(false);   // Fecha o modal de atribuição
        toast.success(`Atribuído para ${encontrado.nome}`);
      } else {
        toast.error(`${encontrado.nome} já está com o ${ocupado.nome}`);
      }
    } else {
      toast.error("Funcionário não encontrado no sistema");
    }
  };

  const filtered = (funcionarios || []).filter(f =>
    f.nome?.toLowerCase().includes(search.toLowerCase()) ||
    f.matricula?.toLowerCase().includes(search.toLowerCase())
  );

  const hasAssignment = coletor?.funcionario_id || coletor?.funcionarioId || coletor?.funcionario?.id;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md dark:bg-zinc-900 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="dark:text-white uppercase text-sm tracking-tighter">
            Atribuir Funcionário — {coletor?.nome}
          </DialogTitle>
        </DialogHeader>

        {hasAssignment && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
                {coletor.funcionario_nome || coletor.funcionario?.nome}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400">Atribuído atualmente</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => onUnassign(coletor)} disabled={isSaving}
              className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
              <UserMinus className="w-3.5 h-3.5 mr-1" /> Remover
            </Button>
          </div>
        )}

        <div className="space-y-3">
          <Label className="text-[10px] font-bold uppercase text-zinc-500">Buscar funcionário</Label>
          
          <div className="flex w-full items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                placeholder="Nome ou matrícula..." 
                className="pl-9 h-11" 
              />
            </div>
            
            <Button 
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setScannerOpen(true)}
              className="h-11 w-11 shrink-0 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 active:scale-90 transition-all"
            >
              <QrCode className="w-5 h-5" />
            </Button>
          </div>

          <div className="max-h-60 overflow-y-auto border dark:border-zinc-800 rounded-lg divide-y dark:divide-zinc-800 bg-white/50 dark:bg-black/20">
            {filtered.length === 0 ? (
              <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center py-6">Nenhum funcionário encontrado</p>
            ) : (
              filtered.map(f => {
                const coletorOcupado = coletores?.find(c => 
                    (c.funcionario_id === f.id || c.funcionarioId === f.id || c.funcionario?.id === f.id) 
                    && c.id !== coletor?.id
                );

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onAssign(coletor, f)}
                    disabled={isSaving}
                    className="w-full flex items-center justify-between px-3 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold truncate ${coletorOcupado ? 'text-red-500' : 'text-zinc-900 dark:text-white'}`}>
                        {f.nome}
                      </p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">
                        {coletorOcupado 
                          ? `Ocupado: ${coletorOcupado.nome}` 
                          : ([f.cargo, f.departamento].filter(Boolean).join(' · ') || 'Sem cargo')
                        }
                      </p>
                    </div>
                    {coletorOcupado && <AlertCircle className="w-4 h-4 text-red-500 ml-2" />}
                    {f.matricula && !coletorOcupado && (
                      <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500 ml-2">
                        {f.matricula}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => onOpenChange(false)}>Fechar</Button>
        </DialogFooter>
      </DialogContent>

      <ScannerDialog 
        open={scannerOpen} 
        onOpenChange={setScannerOpen} 
        onScan={handleScan} 
      />
    </Dialog>
  );
}