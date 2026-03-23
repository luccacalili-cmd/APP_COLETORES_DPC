import { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Importado para o redirecionamento
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // Inicializado aqui

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://10.8.1.78:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email.trim(), // Remove espaços extras
          senha: senha 
        })
      });

      if (response.ok) {
        const user = await response.json();
        
        // Salva no navegador para manter logado
        localStorage.setItem('user_lcalili', JSON.stringify(user));
        
        // Avisa o componente App que o usuário logou
        onLogin(user);
        
        toast.success(`Bem-vindo, ${user.nome}`);
        
        // REDIRECIONAMENTO DIRETO PARA O DASHBOARD
        navigate('/Dashboard'); 
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Credenciais inválidas');
      }
    } catch (err) {
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4 font-sans">
      <Card className="w-full max-w-md p-8 space-y-6 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xl">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold tracking-tight dark:text-white text-zinc-900 uppercase">
            DPC APLICATIVOS
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Gestão de Ativos & Coletores
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
              <Input 
                type="email" 
                placeholder="E-mail" 
                className="pl-10" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
              <Input 
                type="password" 
                placeholder="Senha" 
                className="pl-10" 
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
              />
            </div>
          </div>
          <Button 
            type="submit" 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all active:scale-95" 
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Acessando...
              </div>
            ) : "Acessar Sistema"}
          </Button>
        </form>
        
        
      </Card>
    </div>
  );
}