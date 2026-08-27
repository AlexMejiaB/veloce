"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { permitir } from "@/lib/rate-limit";
import { crearPreferencia, pagosConfigurados } from "@/lib/pagos/mercadopago";
import { calcularEnvio, tenantDeLaCasa } from "@/lib/tienda-merch/consultas";
import type { Talla } from "@/generated/prisma/enums";

/**
 * Compra de merch.
 *
 * Esta acción es pública a propósito — es una tienda, no el panel — así que la
 * defensa no es un permiso sino: validación estricta, límite por IP y que nada
 * de lo que manda el navegador se use para cobrar. El precio y el envío se
 * recalculan aquí desde la base; si el cliente manipula el formulario, lo
 * único que consigue es pagar lo que de verdad cuesta.
 *
 * El pedido se guarda ANTES de hablar con Mercado Pago y queda en PENDIENTE.
 * Sólo el webhook verificado lo pasa a PAGADO.
 */

const esquema = z.object({
  playeraSlug: z.string().min(1),
  talla: z.enum(["S", "M", "L", "XL", "XXL"]),
  cantidad: z.coerce.number().int().min(1).max(5),
  nombre: z.string().trim().min(2).max(120),
  correo: z.string().trim().email().max(160),
  telefono: z
    .string()
    .trim()
    .regex(/^[\d+\s()-]{10,20}$/, "Teléfono inválido")
    .transform((t) => t.replace(/[^\d]/g, "")),
  calle: z.string().trim().min(5).max(200),
  colonia: z.string().trim().max(120).optional(),
  ciudad: z.string().trim().min(2).max(120),
  estadoEnvio: z.string().trim().min(2).max(120),
  cp: z.string().trim().regex(/^\d{5}$/, "Código postal de 5 dígitos"),
  referencias: z.string().trim().max(300).optional(),
});

export type ResultadoCompra = { ok: true; url: string } | { ok: false; error: string };

export async function iniciarCompra(
  _previo: ResultadoCompra | null,
  formulario: FormData,
): Promise<ResultadoCompra> {
  const cabeceras = await headers();
  const ip = cabeceras.get("x-forwarded-for")?.split(",")[0].trim() ?? "desconocida";
  const limite = permitir(`compra:${ip}`, 10, 10 * 60_000);
  if (!limite.ok) {
    return { ok: false, error: "Demasiados intentos. Espera un momento y vuelve a probar." };
  }

  if (!pagosConfigurados()) {
    return {
      ok: false,
      error: "El cobro en línea todavía no está configurado. Escríbenos por WhatsApp y te tomamos el pedido.",
    };
  }

  const datos = esquema.safeParse(Object.fromEntries(formulario));
  if (!datos.success) {
    return { ok: false, error: datos.error.issues[0]?.message ?? "Revisa los datos del pedido." };
  }
  const d = datos.data;

  const tenant = await tenantDeLaCasa();
  if (!tenant) return { ok: false, error: "La tienda no está disponible." };

  const playera = await db.playera.findFirst({
    where: { tenantId: tenant.id, slug: d.playeraSlug, activo: true },
    select: {
      id: true,
      nombre: true,
      precioCentavos: true,
      variantes: { where: { talla: d.talla as Talla }, select: { stock: true } },
    },
  });
  if (!playera) return { ok: false, error: "Esa playera ya no está disponible." };

  const stock = playera.variantes[0]?.stock ?? 0;
  if (stock < d.cantidad) {
    return {
      ok: false,
      error: stock === 0 ? "Se agotó esa talla." : `Sólo quedan ${stock} piezas de esa talla.`,
    };
  }

  // Precio y envío salen de la base, nunca del formulario.
  const subtotal = playera.precioCentavos * d.cantidad;
  const envio = calcularEnvio(subtotal);

  const pedido = await db.pedidoMerch.create({
    data: {
      tenantId: tenant.id,
      nombre: d.nombre,
      correo: d.correo,
      telefono: d.telefono,
      calle: d.calle,
      colonia: d.colonia,
      ciudad: d.ciudad,
      estadoEnvio: d.estadoEnvio,
      cp: d.cp,
      referencias: d.referencias,
      subtotalCentavos: subtotal,
      envioCentavos: envio,
      totalCentavos: subtotal + envio,
      items: {
        create: {
          playeraId: playera.id,
          nombreProducto: playera.nombre,
          precioUnitarioCentavos: playera.precioCentavos,
          talla: d.talla as Talla,
          cantidad: d.cantidad,
        },
      },
    },
    select: { id: true, numero: true },
  });

  const urlBase = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  try {
    const preferencia = await crearPreferencia({
      pedidoId: pedido.id,
      numero: pedido.numero,
      items: [
        {
          id: playera.id,
          titulo: `${playera.nombre} · Talla ${d.talla}`,
          cantidad: d.cantidad,
          precioCentavos: playera.precioCentavos,
        },
      ],
      envioCentavos: envio,
      comprador: { nombre: d.nombre, correo: d.correo, telefono: d.telefono },
      urlBase,
    });

    // Queda registrado el efecto externo: si el comprador reintenta, se
    // reutiliza esta preferencia en vez de abrir otra.
    await db.claveIdempotencia.create({
      data: {
        tenantId: tenant.id,
        clave: `mp:preferencia:${pedido.id}`,
        operacion: "crear_preferencia_mp",
        resultado: { preferenciaId: preferencia.id, initPoint: preferencia.initPoint },
      },
    });

    await db.pedidoMerch.update({
      where: { id: pedido.id },
      data: { mpPreferenceId: preferencia.id },
    });

    return { ok: true, url: preferencia.initPoint };
  } catch (e) {
    // El pedido queda en PENDIENTE y visible en la consola: se puede rescatar
    // a mano en vez de perder la venta.
    await db.eventoAuditoria.create({
      data: {
        tenantId: tenant.id,
        actor: "tienda",
        accion: "preferencia_mp_fallida",
        recurso: pedido.id,
        detalle: { mensaje: e instanceof Error ? e.message : String(e) },
      },
    });
    return {
      ok: false,
      error: "No pudimos abrir el pago. Escríbenos por WhatsApp y lo resolvemos.",
    };
  }
}
