/*
  Warnings:

  - A unique constraint covering the columns `[nome,empresa_id,ativo]` on the table `Coletor` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[numero_serie,empresa_id,ativo]` on the table `Coletor` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Coletor_nome_empresa_id_key";

-- DropIndex
DROP INDEX "Coletor_numero_serie_empresa_id_key";

-- AlterTable
ALTER TABLE "Coletor" ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_nome_empresa_id_ativo_key" ON "Coletor"("nome", "empresa_id", "ativo");

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_numero_serie_empresa_id_ativo_key" ON "Coletor"("numero_serie", "empresa_id", "ativo");
