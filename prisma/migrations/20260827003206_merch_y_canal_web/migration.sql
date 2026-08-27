-- CreateEnum
CREATE TYPE "Talla" AS ENUM ('S', 'M', 'L', 'XL', 'XXL');

-- CreateEnum
CREATE TYPE "EstadoPedidoMerch" AS ENUM ('PENDIENTE', 'PAGADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO');

-- AlterEnum
ALTER TYPE "Canal" ADD VALUE 'WEB';

-- CreateTable
CREATE TABLE "Playera" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "precioCentavos" INTEGER NOT NULL DEFAULT 49900,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Playera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImagenPlayera" (
    "id" TEXT NOT NULL,
    "playeraId" TEXT NOT NULL,
    "datos" BYTEA NOT NULL,
    "tipoMime" TEXT NOT NULL,
    "alt" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ImagenPlayera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantePlayera" (
    "id" TEXT NOT NULL,
    "playeraId" TEXT NOT NULL,
    "talla" "Talla" NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "VariantePlayera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PedidoMerch" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "calle" TEXT NOT NULL,
    "colonia" TEXT,
    "ciudad" TEXT NOT NULL,
    "estadoEnvio" TEXT NOT NULL,
    "cp" TEXT NOT NULL,
    "referencias" TEXT,
    "subtotalCentavos" INTEGER NOT NULL,
    "envioCentavos" INTEGER NOT NULL,
    "totalCentavos" INTEGER NOT NULL,
    "estado" "EstadoPedidoMerch" NOT NULL DEFAULT 'PENDIENTE',
    "mpPreferenceId" TEXT,
    "mpPaymentId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pagadoEn" TIMESTAMP(3),
    "actualEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PedidoMerch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemPedido" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "playeraId" TEXT NOT NULL,
    "nombreProducto" TEXT NOT NULL,
    "precioUnitarioCentavos" INTEGER NOT NULL,
    "talla" "Talla" NOT NULL,
    "cantidad" INTEGER NOT NULL,

    CONSTRAINT "ItemPedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImagenSitio" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "seccion" TEXT NOT NULL,
    "titulo" TEXT,
    "alt" TEXT,
    "datos" BYTEA NOT NULL,
    "tipoMime" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImagenSitio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Playera_tenantId_activo_orden_idx" ON "Playera"("tenantId", "activo", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "Playera_tenantId_slug_key" ON "Playera"("tenantId", "slug");

-- CreateIndex
CREATE INDEX "ImagenPlayera_playeraId_orden_idx" ON "ImagenPlayera"("playeraId", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "VariantePlayera_playeraId_talla_key" ON "VariantePlayera"("playeraId", "talla");

-- CreateIndex
CREATE UNIQUE INDEX "PedidoMerch_numero_key" ON "PedidoMerch"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "PedidoMerch_mpPaymentId_key" ON "PedidoMerch"("mpPaymentId");

-- CreateIndex
CREATE INDEX "PedidoMerch_tenantId_estado_creadoEn_idx" ON "PedidoMerch"("tenantId", "estado", "creadoEn");

-- CreateIndex
CREATE INDEX "ItemPedido_pedidoId_idx" ON "ItemPedido"("pedidoId");

-- CreateIndex
CREATE INDEX "ImagenSitio_tenantId_seccion_activo_orden_idx" ON "ImagenSitio"("tenantId", "seccion", "activo", "orden");

-- AddForeignKey
ALTER TABLE "Playera" ADD CONSTRAINT "Playera_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImagenPlayera" ADD CONSTRAINT "ImagenPlayera_playeraId_fkey" FOREIGN KEY ("playeraId") REFERENCES "Playera"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantePlayera" ADD CONSTRAINT "VariantePlayera_playeraId_fkey" FOREIGN KEY ("playeraId") REFERENCES "Playera"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PedidoMerch" ADD CONSTRAINT "PedidoMerch_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemPedido" ADD CONSTRAINT "ItemPedido_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "PedidoMerch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemPedido" ADD CONSTRAINT "ItemPedido_playeraId_fkey" FOREIGN KEY ("playeraId") REFERENCES "Playera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImagenSitio" ADD CONSTRAINT "ImagenSitio_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

