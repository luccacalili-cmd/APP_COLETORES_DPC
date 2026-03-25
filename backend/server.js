const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'role', 'empresa_id']
}));

app.use(express.json());

// ==========================================
// --- AUXILIARES DE CONTEXTO E SEGURANÇA ---
// ==========================================

const getContexto = (req) => {
  const role = req.headers['role'];
  const empresa_id = req.headers['empresa_id'];
  
  if (role === 'super_master') return {};
  if (!empresa_id || empresa_id === 'undefined' || empresa_id === 'null') {
    return { empresa_id: 'bloqueado' };
  }
  return { empresa_id }; 
};

// Permite Master E Super Master
const verificarMaster = (req) => {
  const role = req.headers['role'];
  return role === 'master' || role === 'super_master';
};

// Permite APENAS Super Master
const verificarSuperMaster = (req) => {
  return req.headers['role'] === 'super_master';
};

// ==========================================
// 1. ROTAS DE EMPRESAS (COMPLETO)
// ==========================================

// GET (já tinha)
app.get('/api/empresas', async (req, res) => {
  try {
    const empresas = await prisma.empresa.findMany({
      orderBy: { nome: 'asc' }
    });
    res.json(empresas);
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: 'Erro ao buscar empresas' });
  }
});

// POST (novo)
app.post('/api/empresas', async (req, res) => {
  try {
    const { nome } = req.body;

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    const nova = await prisma.empresa.create({
      data: { nome }
    });

    res.json(nova);

  } catch (e) {
    console.log("ERRO EMPRESA:", e);
    res.status(400).json({
      error: 'Erro ao criar empresa',
      detalhe: e.message
    });
  }
});

// PUT (editar)
app.put('/api/empresas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { nome } = req.body;

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    const atualizada = await prisma.empresa.update({
      where: { id },
      data: { nome }
    });

    res.json(atualizada);

  } catch (e) {
    console.log("ERRO EMPRESA PUT:", e);
    res.status(400).json({
      error: 'Erro ao atualizar empresa',
      detalhe: e.message
    });
  }
});

// DELETE
app.delete('/api/empresas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.empresa.delete({
      where: { id }
    });

    res.json({ success: true });

  } catch (e) {
    console.log("ERRO EMPRESA DELETE:", e);
    res.status(400).json({
      error: 'Erro ao excluir empresa',
      detalhe: e.message
    });
  }
});

// ==========================================
// 2. ROTAS DE USUÁRIOS
// ==========================================
app.get('/api/usuarios', async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({ 
      where: getContexto(req), 
      include: { empresa: true } 
    });
    res.json(usuarios);
  } catch (error) { 
    console.log(error);
    res.status(500).json({ error: 'Erro ao buscar usuários' }); 
  }
});

app.post('/api/usuarios', async (req, res) => {
  try {
    const { nome, email, senha, role, empresa_id } = req.body;
    const target = verificarSuperMaster(req) ? empresa_id : req.headers['empresa_id'];
    const novo = await prisma.usuario.create({
      data: { nome, email, senha, role: role || 'comum', empresa_id: target }
    });
    res.json(novo);
  } catch (e) { 
    console.log(e);
    res.status(400).json({ error: 'Erro ao criar usuário' }); 
  }
});

app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const { id: _, created_at, updated_at, empresa, ...dados } = req.body;

    const filtro = verificarSuperMaster(req)
      ? { id: req.params.id }
      : { id: req.params.id, empresa_id: req.headers['empresa_id'] };

    const atualizado = await prisma.usuario.update({
      where: filtro,
      data: dados
    });

    res.json(atualizado);
  } catch (e) { 
    console.log(e);
    res.status(400).json({ error: 'Erro ao editar usuário' }); 
  }
});

app.delete('/api/usuarios/:id', async (req, res) => {
  try {
    const filtro = verificarSuperMaster(req)
      ? { id: req.params.id }
      : { id: req.params.id, empresa_id: req.headers['empresa_id'] };

    await prisma.usuario.delete({ where: filtro });
    res.json({ success: true });
  } catch (e) { 
    console.log(e);
    res.status(400).json({ error: 'Erro ao excluir usuário' }); 
  }
});

// ==========================================
// 3. FUNCIONÁRIOS
// ==========================================
app.get('/api/funcionarios', async (req, res) => {
  try {
    const filtro = getContexto(req);
    if (filtro.empresa_id === 'bloqueado') return res.json([]);

    const funcionarios = await prisma.funcionario.findMany({ 
      where: { ...filtro, ativo: true } 
    });

    res.json(funcionarios);
  } catch (e) { 
    console.log(e);
    res.status(500).json({ error: 'Erro ao listar' }); 
  }
});

app.post('/api/funcionarios', async (req, res) => {
  try {
    const empresa_id = req.headers['empresa_id'];
    let { nome, cargo, departamento, matricula, telefone } = req.body;

    if (!empresa_id) {
      return res.status(400).json({ error: 'empresa_id não informado' });
    }

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    // 🔥 REMOVE MATRÍCULA VAZIA
    if (!matricula || matricula.trim() === '') {
      matricula = null;
    }

    // 🔥 VALIDAÇÃO DE MATRÍCULA
    if (matricula) {
      const existeMatricula = await prisma.funcionario.findFirst({
        where: { matricula, empresa_id }
      });

      if (existeMatricula) {
        return res.status(400).json({
          error: 'Já existe um funcionário com essa matrícula nesta empresa'
        });
      }
    }

    const novo = await prisma.funcionario.create({
      data: {
        nome,
        cargo,
        departamento,
        matricula,
        telefone,
        empresa_id,
        ativo: true
      }
    });

    res.json(novo);

  } catch (e) {
    console.log("ERRO FUNCIONARIO POST:", e);
    res.status(400).json({
      error: 'Erro ao salvar',
      detalhe: e.message
    });
  }
});


// ==========================================
// EDITAR FUNCIONÁRIO (Com proteção de Matrícula)
// ==========================================
app.put('/api/funcionarios/:id', async (req, res) => {
  try {
    if (!verificarMaster(req)) return res.status(403).json({ error: 'Acesso Negado' });

    // Faxina nos dados que vêm do frontend (removemos o que não deve ser atualizado)
    const { id, created_at, updated_at, empresa_id, empresa, ...dadosLimpos } = req.body;

    // Converte strings vazias para null
    Object.keys(dadosLimpos).forEach(key => { 
      if (dadosLimpos[key] === '') dadosLimpos[key] = null; 
    });

    const filtro = verificarSuperMaster(req) 
      ? { id: req.params.id } 
      : { id: req.params.id, empresa_id: req.headers['empresa_id'] };

    const atualizado = await prisma.funcionario.update({
      where: filtro,
      data: dadosLimpos
    });
    
    res.json(atualizado);
  } catch (e) {
    console.error("\n[ERRO FUNCIONARIO PUT]:", e.message);
    
    // 👇 CAPTURA EXATA DO SEU ERRO P2002 👇
    if (e.code === 'P2002') {
      return res.status(400).json({ 
        error: 'Já existe um funcionário cadastrado com esta matrícula nesta unidade.' 
      });
    }

    res.status(400).json({ error: 'Erro ao atualizar funcionário.' });
  }
});

// ==========================================
// EXCLUIR FUNCIONÁRIO (Bypass da Constraint de Nome)
// ==========================================
app.delete('/api/funcionarios/:id', async (req, res) => {
  try { 
    if (!verificarMaster(req)) return res.status(403).json({ error: 'Acesso Negado' });
    
    const id = req.params.id;
    const filtro = getContexto(req);

    // 1. Pega os dados atuais do funcionário
    const func = await prisma.funcionario.findUnique({ where: { id, ...filtro } });
    if (!func) return res.status(404).json({ error: 'Funcionário não encontrado' });

    // 2. Cria um sufixo único para não dar conflito no banco
    const sufixoInativo = ` (Inativo ${Date.now().toString().slice(-4)})`;

    // 3. Transação: Libera os coletores e inativa o funcionário alterando o nome
    await prisma.$transaction([
      prisma.coletor.updateMany({ 
        where: { funcionario_id: id, ...filtro }, 
        data: { funcionario_id: null, status: 'disponivel' } 
      }),
      prisma.funcionario.update({ 
        where: { id, ...filtro }, 
        data: { 
          ativo: false, 
          // A MÁGICA AQUI: Mudamos o nome para "João Silva (Inativo 1234)"
          nome: `${func.nome}${sufixoInativo}`
        } 
      })
    ]);
    
    res.json({ success: true }); 
  } catch (e) { 
    console.error("\n[ERRO FUNCIONARIO DELETE]:", e.message);
    res.status(400).json({ error: 'Erro ao desativar funcionário' }); 
  }
});
// ==========================================
// 4. COLETORES
// ==========================================

// LISTAR (somente ativos)
app.get('/api/coletores', async (req, res) => {
  try {
    const coletores = await prisma.coletor.findMany({
      where: {
        ...getContexto(req),
        ativo: true // 🔥 só ativos
      },
      include: { funcionario: true }
    });

    res.json(coletores.map(c => ({
      ...c,
      funcionario_nome: c.funcionario?.nome || null
    })));

  } catch (e) {
    console.log(e);
    res.status(500).json({ error: 'Erro ao buscar coletores' });
  }
});


// CRIAR
app.post('/api/coletores', async (req, res) => {
  try {
    const empresa_id = req.headers['empresa_id'];
    let { nome, modelo, numero_serie, observacoes } = req.body;

    if (!empresa_id) {
      return res.status(400).json({ error: 'empresa_id não informado' });
    }

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    // 🔥 trata número de série vazio
    if (!numero_serie || numero_serie.trim() === '') {
      numero_serie = null;
    }

    // 🔥 valida nome (somente ativos)
    const existeNome = await prisma.coletor.findFirst({
      where: {
        nome,
        empresa_id,
        ativo: true
      }
    });

    if (existeNome) {
      return res.status(400).json({
        error: 'Já existe um coletor ativo com esse nome nesta empresa'
      });
    }

    // 🔥 valida número de série
    if (numero_serie) {
      const existeSerie = await prisma.coletor.findFirst({
        where: {
          numero_serie,
          empresa_id,
          ativo: true
        }
      });

      if (existeSerie) {
        return res.status(400).json({
          error: 'Já existe um coletor ativo com esse número de série'
        });
      }
    }

    const novo = await prisma.coletor.create({
      data: {
        nome,
        modelo,
        numero_serie,
        observacoes,
        empresa_id,
        status: 'disponivel',
        ativo: true // 🔥 essencial
      }
    });

    res.json(novo);

  } catch (e) {
    console.log("ERRO COLETOR POST:", e);
    res.status(400).json({
      error: 'Erro ao criar coletor',
      detalhe: e.message
    });
  }
});

// ==========================================
// EDITAR COLETOR (Correção do Erro 400)
// ==========================================
app.put('/api/coletores/:id', async (req, res) => {
  try {
    if (!verificarMaster(req)) return res.status(403).json({ error: 'Acesso Negado' });
    
    // FAZENDO A FAXINA: Tiramos "funcionario", "empresa" e outros dados que o Prisma rejeita no update
    const { 
      id, 
      funcionario_nome, 
      created_at, 
      updated_at, 
      empresa_id, 
      funcionario, // <--- O CULPADO DO ERRO 400
      empresa,
      ...dadosLimpos 
    } = req.body;
    
    // Transforma strings vazias em null para o banco não reclamar
    Object.keys(dadosLimpos).forEach(key => { 
      if (dadosLimpos[key] === '') dadosLimpos[key] = null; 
    });

    const atualizado = await prisma.coletor.update({
      where: { id: req.params.id, ...getContexto(req) },
      data: dadosLimpos
    });
    
    res.json(atualizado);
  } catch (e) { 
    // DICA: Se der erro de novo, olhe o terminal do VS Code. O motivo exato vai aparecer lá!
    console.error("\n[ERRO COLETOR PUT]:", e.message);
    res.status(400).json({ error: 'Erro ao atualizar o coletor.' }); 
  }
});

// ==========================================
// EXCLUIR COLETOR (Correção do Erro 400)
// ==========================================
app.delete('/api/coletores/:id', async (req, res) => {
  try {
    if (!verificarMaster(req)) return res.status(403).json({ error: 'Acesso Negado' });
    
    // 1. Usamos deleteMany porque estamos passando mais de um filtro (id + empresa_id)
    const deletado = await prisma.coletor.deleteMany({
      where: { 
        id: req.params.id, 
        ...getContexto(req) 
      }
    });

    if (deletado.count === 0) {
      return res.status(404).json({ error: 'Coletor não encontrado na sua unidade.' });
    }

    res.json({ success: true });
  } catch (e) { 
    console.error("\n[ERRO COLETOR DELETE]:", e.message);
    
    // 2. Proteção contra Chave Estrangeira (Histórico)
    if (e.message.includes('Foreign key constraint') || e.message.includes('Foreign key')) {
      return res.status(400).json({ 
        error: 'Bloqueado: Este coletor possui histórico de movimentação. Mude o status dele para inativo/manutenção em vez de excluir.' 
      });
    }

    res.status(400).json({ error: 'Erro interno ao apagar o coletor.' }); 
  }
});
// ==========================================
// 5. ATRIBUIR E LOGS
// ==========================================
app.post('/api/atribuir', async (req, res) => {
  try {
    const { coletor_id, funcionario_id, tipo, responsavel } = req.body;
    const empresa_id = req.headers['empresa_id'];

    const resultado = await prisma.$transaction(async (tx) => {

      // 🔍 busca estado atual
      const coletorAtual = await tx.coletor.findUnique({
        where: { id: coletor_id }
      });

      // 🔴 SE JÁ TEM ALGUÉM E VAI ATRIBUIR PRA OUTRO
      if (
        tipo === 'atribuicao' &&
        coletorAtual.funcionario_id &&
        coletorAtual.funcionario_id !== funcionario_id
      ) {
        // 🔥 REGISTRA REMOÇÃO DO ANTIGO
        await tx.historicoAtribuicao.create({
          data: {
            tipo: 'remocao',
            responsavel,
            empresa_id,
            coletor_id,
            funcionario_id: coletorAtual.funcionario_id
          }
        });
      }

      // 🟢 ATUALIZA COLETOR
      const col = await tx.coletor.update({
        where: { id: coletor_id },
        data: {
          status: tipo === 'atribuicao' ? 'em_uso' : 'disponivel',
          funcionario_id: tipo === 'atribuicao' ? funcionario_id : null
        }
      });

      // 🟢 REGISTRA AÇÃO ATUAL
      await tx.historicoAtribuicao.create({
        data: {
          tipo: tipo === 'atribuicao' ? 'atribuicao' : 'remocao',
          responsavel,
          empresa_id,
          coletor_id,
          funcionario_id: funcionario_id || null
        }
      });

      return col;
    });

    res.json(resultado);

  } catch (e) {
    console.log("ERRO ATRIBUIÇÃO:", e);
    res.status(500).json({ error: 'Erro na operação' });
  }
});

app.get('/api/historico', async (req, res) => {
  try {
    const historico = await prisma.historicoAtribuicao.findMany({
      where: getContexto(req),
      include: { coletor: true, funcionario: true },
      orderBy: { data_evento: 'desc' }
    });

    res.json(historico.map(h => ({
      ...h,
      coletor_nome: h.coletor?.nome || 'S/N',
      funcionario_nome: h.funcionario?.nome || 'Excluído'
    })));
  } catch (e) { 
    console.log(e);
    res.status(500).json({ error: 'Erro' }); 
  }
});

// ==========================================
// 6. LOGIN 
// ==========================================
app.post('/api/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { empresa: true }
    });

    if (usuario && usuario.senha === senha) {
      const { senha: _, ...userNoPassword } = usuario;
      res.json(userNoPassword);
    } else {
      res.status(401).json({ error: 'Credenciais incorretas' });
    }
  } catch (e) { 
    console.log(e);
    res.status(500).json({ error: 'Erro' }); 
  }
});

const PORT = 3000;
const PUBLIC_API_URL = process.env.PUBLIC_API_URL || `http://localhost:${PORT}`;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend rodando em: ${PUBLIC_API_URL}`);
});