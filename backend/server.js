const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

// --- CONFIGURAÇÃO DE ACESSO (REDE) ---
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'role']
}));

app.use(express.json());

// --- ROTAS DE USUÁRIOS (GESTÃO DE ACESSOS) ---

// Listar todos os usuários
app.get('/api/usuarios', async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        senha: true 
      }
    });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

// Criar novo usuário
app.post('/api/usuarios', async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;
    
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' });
    }

    const existe = await prisma.usuario.findUnique({ where: { email } });
    if (existe) {
      return res.status(400).json({ error: 'Este e-mail já está cadastrado' });
    }

    const novo = await prisma.usuario.create({
      data: { nome, email, senha, role: role || 'comum' }
    });
    res.json(novo);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar conta' });
  }
});

// Editar usuário existente
app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;
    const atualizado = await prisma.usuario.update({
      where: { id: req.params.id },
      data: { nome, email, senha, role }
    });
    res.json(atualizado);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao atualizar usuário' });
  }
});

// Deletar usuário (Com trava Master e Log de terminal)
app.delete('/api/usuarios/:id', async (req, res) => {
  try {
    const userRole = req.headers['role'] || req.query.role;
    
    console.log(`[DELETE] Tentativa de exclusão do usuário ID: ${req.params.id}`);
    console.log(`[AUTH] Role recebido pelo servidor: ${userRole}`);

    if (userRole !== 'master') {
      console.log(`[BLOCK] Acesso negado para o role: ${userRole}`);
      return res.status(403).json({ error: 'Apenas Master pode remover acessos' });
    }

    await prisma.usuario.delete({ where: { id: req.params.id } });
    console.log(`[SUCCESS] Usuário removido com sucesso.`);
    res.json({ success: true });
  } catch (error) {
    console.error("[ERROR] Falha na exclusão:", error);
    res.status(400).json({ error: 'Erro ao excluir usuário' });
  }
});

// --- ROTAS DE COLETORES ---
app.get('/api/coletores', async (req, res) => {
  try {
    const coletores = await prisma.coletor.findMany({ include: { funcionario: true } });
    coletores.sort((a, b) => a.nome.localeCompare(b.nome, undefined, { numeric: true, sensitivity: 'base' }));
    res.json(coletores.map(c => ({ ...c, funcionario_nome: c.funcionario?.nome || null })));
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar' }); }
});

app.post('/api/coletores', async (req, res) => {
  try {
    const data = req.body;
    if (!data.numero_serie || data.numero_serie.trim() === "") data.numero_serie = null;
    const novo = await prisma.coletor.create({ data });
    res.json(novo);
  } catch (error) { res.status(400).json({ error: 'Erro ao criar coletor' }); }
});

app.put('/api/coletores/:id', async (req, res) => {
  try {
    const { funcionario_id, ...dadosValidos } = req.body;
    const dadosPrisma = { ...dadosValidos };
    if (dadosPrisma.numero_serie === "" || (dadosPrisma.numero_serie && dadosPrisma.numero_serie.trim() === "")) {
      dadosPrisma.numero_serie = null;
    }

    if (funcionario_id && funcionario_id !== '') {
      dadosPrisma.funcionario = { connect: { id: funcionario_id } };
    } else if (funcionario_id === '') {
      dadosPrisma.funcionario = { disconnect: true };
    }

    const atualizado = await prisma.coletor.update({
      where: { id: req.params.id },
      data: dadosPrisma
    });
    res.json(atualizado);
  } catch (e) { res.status(400).json({ error: 'Erro ao atualizar' }); }
});

app.delete('/api/coletores/:id', async (req, res) => {
  try { 
    const userRole = req.headers['role'] || req.query.role;
    if (userRole !== 'master') {
      return res.status(403).json({ error: 'Apenas usuários Master podem excluir coletores.' });
    }
    await prisma.coletor.delete({ where: { id: req.params.id } }); 
    res.json({ success: true }); 
  } 
  catch (e) { res.status(400).json({ error: 'Erro ao deletar' }); }
});

// --- ROTAS DE FUNCIONÁRIOS ---
app.get('/api/funcionarios', async (req, res) => {
  const funcionarios = await prisma.funcionario.findMany();
  funcionarios.sort((a, b) => a.nome.localeCompare(b.nome, undefined, { numeric: true, sensitivity: 'base' }));
  res.json(funcionarios);
});

app.post('/api/funcionarios', async (req, res) => {
  try {
    const data = req.body;
    if (!data.matricula || data.matricula.trim() === "") data.matricula = null;
    const novo = await prisma.funcionario.create({ data });
    res.json(novo);
  } catch (error) { res.status(400).json({ error: 'Erro ao criar funcionário' }); }
});

app.put('/api/funcionarios/:id', async (req, res) => {
  try { 
    const data = req.body;
    if (data.matricula === "" || (data.matricula && data.matricula.trim() === "")) data.matricula = null;
    const atualizado = await prisma.funcionario.update({ where: { id: req.params.id }, data }); 
    res.json(atualizado); 
  } catch (e) { res.status(400).json({ error: 'Erro ao atualizar' }); }
});

app.delete('/api/funcionarios/:id', async (req, res) => {
  try { 
    const userRole = req.headers['role'] || req.query.role;
    if (userRole !== 'master') {
      return res.status(403).json({ error: 'Apenas usuários Master podem excluir funcionários.' });
    }
    await prisma.funcionario.delete({ where: { id: req.params.id } }); 
    res.json({ success: true }); 
  } 
  catch (e) { res.status(400).json({ error: 'Erro ao deletar' }); }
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
      funcionario_nome: h.funcionario?.nome || 'Desconhecido',
      responsavel: h.responsavel || 'Sistema'
    })));
  } catch (e) { res.status(500).json({ error: 'Erro ao buscar históricos' }); }
});

app.post('/api/atribuir', async (req, res) => {
  const { coletor_id, funcionario_id, tipo, responsavel } = req.body; 
  try {
    if (tipo === 'atribuicao' && funcionario_id) {
      const coletores = await prisma.coletor.findMany({ include: { funcionario: true } });
      const jaTemColetor = coletores.find(c => c.funcionario?.id === funcionario_id && c.id !== coletor_id);
      if (jaTemColetor) {
        return res.status(400).json({ error: `O funcionário já está com o ${jaTemColetor.nome}` });
      }
    }
    const resultado = await prisma.$transaction(async (tx) => {
      const coletorAtualizado = await tx.coletor.update({
        where: { id: coletor_id },
        data: {
          status: tipo === 'atribuicao' ? 'em_uso' : 'disponivel',
          funcionario: tipo === 'atribuicao' ? { connect: { id: funcionario_id } } : { disconnect: true }
        }
      });
      const dadosHistorico = { 
        tipo, 
        responsavel: responsavel || 'Sistema', 
        coletor: { connect: { id: coletor_id } } 
      };
      if (funcionario_id) dadosHistorico.funcionario = { connect: { id: funcionario_id } };
      await tx.historicoAtribuicao.create({ data: dadosHistorico });
      return coletorAtualizado;
    });
    res.json(resultado);
  } catch (error) { res.status(500).json({ error: 'Erro interno na transação' }); }
});

// LOGIN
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
  console.log(`-----------------------------------------`);
  console.log(`Backend rodando com sucesso!`);
  console.log(`Rede: http://10.8.1.78:${PORT}`);
  console.log(`-----------------------------------------`);
});