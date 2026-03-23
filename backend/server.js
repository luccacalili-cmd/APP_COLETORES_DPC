const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

// --- CONFIGURAÇÃO DE ACESSO ---
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'role']
}));

app.use(express.json());

// --- AUXILIAR: VALIDAÇÃO DE MASTER ---
const verificarMaster = (req) => {
  const role = req.headers['role'] || req.query.role;
  return role === 'master';
};

// --- ROTAS DE USUÁRIOS ---
app.get('/api/usuarios', async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: { id: true, nome: true, email: true, role: true, senha: true }
    });
    res.json(usuarios);
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar usuários' }); }
});

app.post('/api/usuarios', async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;
    const existe = await prisma.usuario.findUnique({ where: { email } });
    if (existe) return res.status(400).json({ error: 'E-mail já cadastrado' });
    const novo = await prisma.usuario.create({ 
      data: { nome, email, senha, role: role || 'comum' } 
    });
    res.json(novo);
  } catch (error) { res.status(500).json({ error: 'Erro ao criar conta' }); }
});

app.delete('/api/usuarios/:id', async (req, res) => {
  try {
    if (!verificarMaster(req)) return res.status(403).json({ error: 'Apenas Master' });
    await prisma.usuario.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) { res.status(400).json({ error: 'Erro ao excluir' }); }
});

// --- ROTAS DE COLETORES ---
app.get('/api/coletores', async (req, res) => {
  try {
    const coletores = await prisma.coletor.findMany({ include: { funcionario: true } });
    coletores.sort((a, b) => a.nome.localeCompare(b.nome, undefined, { numeric: true, sensitivity: 'base' }));
    res.json(coletores.map(c => ({ ...c, funcionario_nome: c.funcionario?.nome || null })));
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar' }); }
});

// --- ROTAS DE FUNCIONÁRIOS ---
app.get('/api/funcionarios', async (req, res) => {
  try {
    const funcionarios = await prisma.funcionario.findMany({
      where: { ativo: true } 
    });
    funcionarios.sort((a, b) => a.nome.localeCompare(b.nome, undefined, { numeric: true, sensitivity: 'base' }));
    res.json(funcionarios);
  } catch (error) { res.status(500).json({ error: 'Erro ao listar' }); }
});

app.post('/api/funcionarios', async (req, res) => {
  try {
    const data = req.body;
    const novo = await prisma.funcionario.create({ data: { ...data, ativo: true } });
    res.json(novo);
  } catch (error) { res.status(400).json({ error: 'Erro ao criar: Nome ou Matrícula já existem.' }); }
});

// NOVA ROTA: Editar funcionário (TRAVA: APENAS MASTER)
app.put('/api/funcionarios/:id', async (req, res) => {
  try {
    if (!verificarMaster(req)) {
      return res.status(403).json({ error: 'Acesso Negado: Apenas Master pode editar funcionários.' });
    }

    const data = req.body;
    // Ajuste de matrícula vazia para null
    if (data.matricula === "" || (data.matricula && data.matricula.trim() === "")) data.matricula = null;

    const atualizado = await prisma.funcionario.update({
      where: { id: req.params.id },
      data
    });
    res.json(atualizado);
  } catch (e) {
    res.status(400).json({ error: 'Erro ao atualizar funcionário' });
  }
});

app.delete('/api/funcionarios/:id', async (req, res) => {
  try { 
    if (!verificarMaster(req)) {
      return res.status(403).json({ error: 'Acesso Negado: Apenas Master pode excluir.' });
    }

    const id = req.params.id;

    await prisma.$transaction([
      prisma.coletor.updateMany({
        where: { funcionario_id: id },
        data: { funcionario_id: null, status: 'disponivel' }
      }),
      prisma.funcionario.update({
        where: { id },
        data: { ativo: false }
      })
    ]);

    console.log(`[SOFT DELETE] Funcionário ${id} desativado.`);
    res.json({ success: true }); 
  } catch (e) { 
    console.error("Erro no Delete:", e);
    res.status(400).json({ error: 'Erro ao desativar.' }); 
  }
});

// --- ROTAS DE HISTÓRICO ---
app.get('/api/historico', async (req, res) => {
  try {
    const historico = await prisma.historicoAtribuicao.findMany({
      include: { coletor: true, funcionario: true }, 
      orderBy: { data_evento: 'desc' }
    });
    res.json(historico.map(h => ({
      ...h,
      coletor_nome: h.coletor?.nome || 'Desconhecido',
      funcionario_nome: h.funcionario?.nome || 'Funcionário Excluído',
      responsavel: h.responsavel || 'Sistema'
    })));
  } catch (e) { res.status(500).json({ error: 'Erro ao buscar históricos' }); }
});

app.post('/api/atribuir', async (req, res) => {
  const { coletor_id, funcionario_id, tipo, responsavel } = req.body; 
  try {
    const resultado = await prisma.$transaction(async (tx) => {
      const coletorAtualizado = await tx.coletor.update({
        where: { id: coletor_id },
        data: {
          status: tipo === 'atribuicao' ? 'em_uso' : 'disponivel',
          funcionario: tipo === 'atribuicao' ? { connect: { id: funcionario_id } } : { disconnect: true }
        }
      });
      await tx.historicoAtribuicao.create({
        data: {
          tipo,
          responsavel: responsavel || 'Sistema',
          coletor: { connect: { id: coletor_id } },
          funcionario: funcionario_id ? { connect: { id: funcionario_id } } : undefined
        }
      });
      return coletorAtualizado;
    });
    res.json(resultado);
  } catch (error) { res.status(500).json({ error: 'Erro na transação' }); }
});

// --- LOGIN ---
app.post('/api/login', async (req, res) => {
  const { email, senha } = req.body;
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (usuario && usuario.senha === senha) {
    const { senha: _, ...userNoPassword } = usuario;
    res.json(userNoPassword); 
  } else { res.status(401).json({ error: 'Credenciais incorretas' }); }
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend rodando em http://10.8.1.78:${PORT}`);
});