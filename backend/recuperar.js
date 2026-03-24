const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const usuario = await prisma.usuario.upsert({
    where: { email: 'lucca@calili.com' }, // Coloque seu e-mail de Super Master
    update: { role: 'super_master' },
    create: {
      nome: 'Lucca Calili',
      email: 'lucca@calili.com',
      senha: 'admin',
      role: 'super_master',
      // Se você tiver uma empresa ID de matriz, coloque aqui, senão deixe null
      empresa_id: null 
    },
  });
  console.log("✅ Super Master restaurado com sucesso:", usuario.email);
}

main().catch(console.error).finally(() => prisma.$disconnect());