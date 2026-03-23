-- CreateTable
CREATE TABLE "Funcionario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cargo" TEXT,
    "departamento" TEXT,
    "matricula" TEXT,
    "telefone" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Funcionario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Coletor" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "modelo" TEXT,
    "numero_serie" TEXT,
    "status" TEXT NOT NULL DEFAULT 'disponivel',
    "observacoes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "funcionario_id" TEXT,

    CONSTRAINT "Coletor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistoricoAtribuicao" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "data_evento" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "coletor_id" TEXT NOT NULL,
    "funcionario_id" TEXT NOT NULL,

    CONSTRAINT "HistoricoAtribuicao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_nome_key" ON "Funcionario"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_matricula_key" ON "Funcionario"("matricula");

-- CreateIndex
CREATE INDEX "Funcionario_nome_idx" ON "Funcionario"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_nome_key" ON "Coletor"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Coletor_numero_serie_key" ON "Coletor"("numero_serie");

-- CreateIndex
CREATE INDEX "Coletor_status_idx" ON "Coletor"("status");

-- CreateIndex
CREATE INDEX "HistoricoAtribuicao_coletor_id_idx" ON "HistoricoAtribuicao"("coletor_id");

-- CreateIndex
CREATE INDEX "HistoricoAtribuicao_funcionario_id_idx" ON "HistoricoAtribuicao"("funcionario_id");

-- CreateIndex
CREATE INDEX "HistoricoAtribuicao_data_evento_idx" ON "HistoricoAtribuicao"("data_evento");

-- AddForeignKey
ALTER TABLE "Coletor" ADD CONSTRAINT "Coletor_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "Funcionario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricoAtribuicao" ADD CONSTRAINT "HistoricoAtribuicao_coletor_id_fkey" FOREIGN KEY ("coletor_id") REFERENCES "Coletor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricoAtribuicao" ADD CONSTRAINT "HistoricoAtribuicao_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "Funcionario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
