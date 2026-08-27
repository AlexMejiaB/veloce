-- CreateEnum
CREATE TYPE "TipoDocumento" AS ENUM ('BRIEFING', 'BRANDING', 'CATALOGO', 'POLITICAS', 'OTRO');

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "llmBaseUrl" TEXT,
ADD COLUMN     "llmClaveCifrada" TEXT;

-- CreateTable
CREATE TABLE "DocumentoTenant" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "tipo" "TipoDocumento" NOT NULL DEFAULT 'OTRO',
    "nombre" TEXT NOT NULL,
    "datos" BYTEA NOT NULL,
    "tipoMime" TEXT NOT NULL,
    "texto" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentoTenant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DocumentoTenant_tenantId_activo_orden_idx" ON "DocumentoTenant"("tenantId", "activo", "orden");

-- AddForeignKey
ALTER TABLE "DocumentoTenant" ADD CONSTRAINT "DocumentoTenant_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

