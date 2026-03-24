/*
  Warnings:

  - A unique constraint covering the columns `[nome,empresa_id,ativo]` on the table `Funcionario` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Funcionario_nome_empresa_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_nome_empresa_id_ativo_key" ON "Funcionario"("nome", "empresa_id", "ativo");
