import { after } from "next/server";
import { db } from "@/lib/db";
import { consultarPago, firmaMercadoPagoValida } from "@/lib/pagos/mercadopago";

/**
 * Webhook de Mercado Pago: lo único que marca un pedido como pagado.
 *
 * Mismo contrato que el webhook de Meta en este repo:
 *  - firma verificada en tiempo constante antes de tocar nada;
 *  - 200 inmediato y trabajo en `after()`, porque contestar tarde provoca
 *    reintentos;
 *  - deduplicación por `mpPaymentId`, que es único en la base: Mercado Pago
 *    reentrega la misma notificación por diseño.
 *
 * El monto de la notificación no se usa: se consulta el pago a la API. Y el
 * stock se descuenta aquí, dentro de la misma transacción que marca el pago,
 * para que una reentrega no lo baje dos veces.
 */

export async function POST(request: Request) {
  const url = new URL(request.url);
  const cuerpo = (await request.json().catch(() => null)) as {
    type?: string;
    action?: string;
    data?: { id?: string };
  } | null;

  // El id del recurso llega en el cuerpo o en la query, según el tipo de aviso.
  const dataId = cuerpo?.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id");

  const firmaOk = firmaMercadoPagoValida({
    cabeceraFirma: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
  });
  if (!firmaOk) return new Response("Firma inválida", { status: 401 });

  const tipo = cuerpo?.type ?? url.searchParams.get("type");
  if (tipo !== "payment" || !dataId) return new Response("ok", { status: 200 });

  after(async () => {
    await procesarPago(dataId);
  });

  return new Response("ok", { status: 200 });
}

async function procesarPago(pagoId: string) {
  // Si ya se procesó, el unique de mpPaymentId lo dice sin tocar la API.
  const yaProcesado = await db.pedidoMerch.findUnique({
    where: { mpPaymentId: pagoId },
    select: { id: true },
  });
  if (yaProcesado) return;

  const pago = await consultarPago(pagoId);
  if (!pago?.pedidoId) return;

  const pedido = await db.pedidoMerch.findUnique({
    where: { id: pago.pedidoId },
    select: { id: true, tenantId: true, estado: true, totalCentavos: true },
  });
  if (!pedido) return;

  if (!pago.aprobado) {
    await db.eventoAuditoria.create({
      data: {
        tenantId: pedido.tenantId,
        actor: "mercadopago",
        accion: "pago_no_aprobado",
        recurso: pedido.id,
        detalle: { pagoId, estado: pago.estado },
      },
    });
    return;
  }

  // Cobrar de menos es un fraude clásico: se compara contra el total guardado,
  // no contra lo que dijo el navegador.
  if (pago.montoCentavos !== null && pago.montoCentavos < pedido.totalCentavos) {
    await db.eventoAuditoria.create({
      data: {
        tenantId: pedido.tenantId,
        actor: "mercadopago",
        accion: "monto_insuficiente",
        recurso: pedido.id,
        detalle: { pagoId, pagado: pago.montoCentavos, esperado: pedido.totalCentavos },
      },
    });
    return;
  }

  try {
    await db.$transaction(async (tx) => {
      // El update condicionado a PENDIENTE es la segunda barrera contra la
      // reentrega: si dos avisos entran a la vez, sólo uno afecta filas.
      const actualizados = await tx.pedidoMerch.updateMany({
        where: { id: pedido.id, tenantId: pedido.tenantId, estado: "PENDIENTE" },
        data: { estado: "PAGADO", mpPaymentId: pagoId, pagadoEn: new Date() },
      });
      if (actualizados.count === 0) return;

      const items = await tx.itemPedido.findMany({
        where: { pedidoId: pedido.id },
        select: { playeraId: true, talla: true, cantidad: true },
      });
      for (const i of items) {
        await tx.variantePlayera.updateMany({
          where: { playeraId: i.playeraId, talla: i.talla },
          data: { stock: { decrement: i.cantidad } },
        });
      }

      await tx.eventoAuditoria.create({
        data: {
          tenantId: pedido.tenantId,
          actor: "mercadopago",
          accion: "pedido_pagado",
          recurso: pedido.id,
          detalle: { pagoId, monto: pago.montoCentavos },
        },
      });
    });
  } catch {
    // Choque con el unique de mpPaymentId: otra entrega ganó la carrera.
  }
}
