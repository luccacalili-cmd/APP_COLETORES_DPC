const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1. Cria a Matriz (A empresa principal)
  const matriz = await prisma.empresa.create({
    data: { nome: 'DPC - MATRIZ', tipo: 'MATRIZ' }
  });

  // 2. Cria o Super Master vinculado a ela
  await prisma.usuario.create({
    data: {
      nome: 'Lucca Admin',
      email: 'admin@calili.com',
      senha: 'admin', // Altere assim que logar!
      role: 'super_master',
      empresa_id: matriz.id
    }
  });

  console.log("✅ Sistema Inicializado!");
  console.log("Login: admin@calili.com | Senha: admin");
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());