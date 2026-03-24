/*
  Warnings:

  - You are about to drop the column `cargo` on the `Usuario` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nome,empresa_id]` on the table `Coletor` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[numero_serie,empresa_id]` on the table `Coletor` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nome,empresa_id]` on the table `Funcionario` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[matricula,empresa_id]` on the table `Funcionario` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `empresa_id` to the `Coletor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `empresa_id` to the `Funcionario` table without a default value. This is not possible if the table is not empty.
  - Added the required column `empresa_id` to the `HistoricoAtribuicao` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Coletor_nome_key";

-- DropIndex
DROP INDEX "Coletor_numero_serie_key";

-- DropIndex
DROP INDEX "Funcionario_matricula_key";

-- DropIndex
DROP INDEX "Funcionario_nome_key";

-- AlterTable
ALTER TABLE "Coletor" ADD COLUMN     "empresa_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Funcionario" ADD COLUMN     "empresa_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "HistoricoAtribuicao" ADD COLUMN     "empresa_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Usuario" DROP COLUMN "cargo",
ADD COLUMN     "empresa_id" TEXT;

-- CreateTable
CREATE TABLE "Empresa" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'FILIAL',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_nome_key" ON "Empresa"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_nome_empresa_id_key" ON "Coletor"("nome", "empresa_id");

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_numero_serie_empresa_id_key" ON "Coletor"("numero_serie", "empresa_id");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_nome_empresa_id_key" ON "Funcionario"("nome", "empresa_id");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_matricula_empresa_id_key" ON "Funcionario"("matricula", "empresa_id");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Funcionario" ADD CONSTRAINT "Funcionario_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Coletor" ADD CONSTRAINT "Coletor_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricoAtribuicao" ADD CONSTRAINT "HistoricoAtribuicao_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
