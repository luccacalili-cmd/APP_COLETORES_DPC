import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    e.preventDefault();
    if (!form.nome.trim()) return;
    onSave(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md dark:bg-zinc-900 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="dark:text-white">{isEdit ? 'Editar Funcionário' : 'Novo Funcionário'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fnome">Nome Completo *</Label>
            <Input id="fnome" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Ex: João Silva" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cargo">Cargo</Label>
              <Input id="cargo" value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} placeholder="Ex: Operador" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="depto">Departamento</Label>
              <Input id="depto" value={form.departamento} onChange={e => setForm({ ...form, departamento: e.target.value })} placeholder="Ex: Logística" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="mat">Matrícula</Label>
              <Input id="mat" value={form.matricula} onChange={e => setForm({ ...form, matricula: e.target.value })} placeholder="Ex: 001234" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tel">Telefone</Label>
              <Input id="tel" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} placeholder="Ex: (11) 99999-0000" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSaving || !form.nome.trim()} className="bg-indigo-600 hover:bg-indigo-700">
              {isSaving ? 'Salvando...' : isEdit ? 'Salvar' : 'Cadastrar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}