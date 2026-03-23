import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Check } from 'lucide-react'; // Importado para marcar o selecionado

const emptyForm = { nome: '', modelo: '', numero_serie: '', status: 'disponivel', observacoes: '' };

export default function ColetorFormDialog({ open, onOpenChange, coletor, onSave, isSaving }) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = !!coletor;

  useEffect(() => {
    if (coletor) {
      setForm({
        nome: coletor.nome || '',
        modelo: coletor.modelo || '',
        numero_serie: coletor.numero_serie || '',
        status: coletor.status || 'disponivel',
        observacoes: coletor.observacoes || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [coletor, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nome.trim()) return;
    onSave(form);
  };

  // Opções de status com cores para facilitar a identificação visual
  const statusOptions = [
    { value: 'disponivel', label: 'Livre', color: 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' },
    { value: 'manutencao', label: 'Manutenção', color: 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20' },
    { value: 'inativo', label: 'Inativo', color: 'border-red-500 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md dark:bg-zinc-900 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="dark:text-white uppercase text-sm tracking-wider">
            {isEdit ? `Editar ${form.nome}` : 'Novo Coletor'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="nome" className="text-[10px] uppercase font-bold text-zinc-500">Nome do Ativo *</Label>
            <Input id="nome" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Coletor 01" className="h-11" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="modelo" className="text-[10px] uppercase font-bold text-zinc-500">Modelo</Label>
              <Input id="modelo" value={form.modelo} onChange={e => setForm({ ...form, modelo: e.target.value })} placeholder="Ex: MC3300" className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="serie" className="text-[10px] uppercase font-bold text-zinc-500">Nº de Série</Label>
              <Input id="serie" value={form.numero_serie} onChange={e => setForm({ ...form, numero_serie: e.target.value })} placeholder="Ex: SN-123" className="h-11" />
            </div>
          </div>

          {/* NOVO SELETOR DE STATUS EM BOTÕES (Resolve o erro de fechar a janela) */}
          <div className="space-y-2">
            <Label className="text-[10px] uppercase font-bold text-zinc-500">Definir Status</Label>
            <div className="grid grid-cols-3 gap-2">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, status: opt.value })}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all active:scale-95 ${
                    form.status === opt.value 
                    ? `${opt.color} ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900` 
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase">{opt.label}</span>
                  {form.status === opt.value && <Check className="w-3 h-3 mt-1" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="obs" className="text-[10px] uppercase font-bold text-zinc-500">Observações Técnicas</Label>
            <Textarea id="obs" value={form.observacoes} onChange={e => setForm({ ...form, observacoes: e.target.value })} rows={2} placeholder="Notas sobre o estado do aparelho..." />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="flex-1 sm:flex-none">Cancelar</Button>
            <Button type="submit" disabled={isSaving || !form.nome.trim()} className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase text-xs">
              {isSaving ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Cadastrar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}