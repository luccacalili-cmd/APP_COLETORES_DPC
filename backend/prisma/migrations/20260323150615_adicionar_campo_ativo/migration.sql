-- AlterTable
ALTER TABLE "HistoricoAtribuicao" ADD COLUMN     "responsavel" TEXT;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'comum';
