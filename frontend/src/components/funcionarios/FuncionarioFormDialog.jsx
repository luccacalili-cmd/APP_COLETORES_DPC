import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const emptyForm = { nome: '', cargo: '', departamento: '', matricula: '', telefone: '' };

export default function FuncionarioFormDialog({ open, onOpenChange, funcionario, onSave, isSaving }) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = !!funcionario;

  useEffect(() => {
    if (funcionario) {
      setForm({
        nome: funcionario.nome || '',
        cargo: funcionario.cargo || '',
        departamento: funcionario.departamento || '',
        matricula: funcionario.matricula || '',
        telefone: funcionario.telefone || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [funcionario, open]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!form.nome || !form.nome.trim()) {
      toast.error('O nome é obrigatório!');
      return;
    }
    // Dispara a função de salvar que está no arquivo pai (Funcionarios.jsx)
    onSave(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md dark:bg-zinc-900 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="dark:text-white uppercase font-black">
            {isEdit ? 'Editar Funcionário' : 'Novo Funcionário'}
          </DialogTitle>
        </DialogHeader>
        
        {/* Usamos div em vez de form para evitar bloqueios do navegador */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fnome" className="text-[10px] font-bold uppercase text-zinc-500">Nome Completo *</Label>
            <Input id="fnome" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Ex: João Silva" className="dark:bg-black rounded-xl h-11" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cargo" className="text-[10px] font-bold uppercase text-zinc-500">Cargo</Label>
              <Input id="cargo" value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="Ex: Operador" className="dark:bg-black rounded-xl h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="depto" className="text-[10px] font-bold uppercase text-zinc-500">Departamento</Label>
              <Input id="depto" value={form.departamento} onChange={e => setForm({ ...form, departamento: e.target.value })} placeholder="Ex: Logística" className="dark:bg-black rounded-xl h-11" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="mat" className="text-[10px] font-bold uppercase text-zinc-500">Matrícula</Label>
              <Input id="mat" value={form.matricula} onChange={e => setForm({ ...form, matricula: e.target.value })} placeholder="Ex: 001234" className="dark:bg-black rounded-xl h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tel" className="text-[10px] font-bold uppercase text-zinc-500">Telefone</Label>
              <Input id="tel" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} placeholder="Ex: (11) 99999-0000" className="dark:bg-black rounded-xl h-11" />
            </div>
          </div>
          
          <div className="flex gap-2 pt-4 border-t dark:border-zinc-800 mt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="flex-1 h-11 rounded-xl text-xs uppercase font-bold">
              Cancelar
            </Button>
            <Button 
              type="button" 
              onClick={handleSubmit} 
              disabled={isSaving || !form.nome?.trim()} 
              className="flex-1 rounded-xl h-11 bg-indigo-600 hover:bg-indigo-700 text-xs uppercase font-black tracking-wider text-white shadow-lg shadow-indigo-500/20"
            >
              {isSaving ? 'Salvando...' : isEdit ? 'Atualizar' : 'Cadastrar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}