import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

/**
 * Mercado Pago — Checkout Pro.
 *
 * Reglas que no se negocian, y que el resto del repo ya sigue para WhatsApp:
 *
 *  - El pedido se persiste ANTES de pedir la preferencia, con clave de
 *    idempotencia derivada de su id. Un reintento reutiliza la preferencia
 *    guardada en vez de abrir un cobro nuevo.
 *  - Un pedido pasa a pagado SÓLO por webhook verificado. Ni el regreso del
 *    navegador ni la palabra del comprador cuentan: quien confía en el
 *    `back_url` termina surtiendo pedidos que nadie pagó.
 *  - La firma se valida sobre el manifiesto exacto y en tiempo constante.
 *
 * Aquí no se toca ni un dato de tarjeta: el comprador los teclea en Mercado
 * Pago, no en nuestro dominio.
 */

const API = "https://api.mercadopago.com";

export type ItemPreferencia = {
  id: string;
  titulo: string;
  cantidad: number;
  precioCentavos: number;
};

export type Preferencia = { id: string; initPoint: string };

export function pagosConfigurados(): boolean {
  return Boolean(env().MP_ACCESS_TOKEN);
}

function token(): string {
  const t = env().MP_ACCESS_TOKEN;
  if (!t) throw new Error("Falta MP_ACCESS_TOKEN: la tienda no puede cobrar.");
  return t;
}

export async function crearPreferencia(opciones: {
  /** Id del pedido. Viaja como external_reference y como clave de idempotencia. */
  pedidoId: string;
  numero: number;
  items: ItemPreferencia[];
  envioCentavos: number;
  comprador: { nombre: string; correo: string; telefono: string };
  urlBase: string;
}): Promise<Preferencia> {
  const cuerpo = {
    items: opciones.items.map((i) => ({
      id: i.id,
      title: i.titulo,
      quantity: i.cantidad,
      unit_price: i.precioCentavos / 100,
      currency_id: "MXN",
    })),
    payer: {
      name: opciones.comprador.nombre,
      email: opciones.comprador.correo,
      phone: { number: opciones.comprador.telefono },
    },
    shipments: {
      cost: opciones.envioCentavos / 100,
      mode: "not_specified",
    },
    external_reference: opciones.pedidoId,
    statement_descriptor: "VELOCE",
    back_urls: {
      success: `${opciones.urlBase}/tienda/gracias?pedido=${opciones.numero}`,
      pending: `${opciones.urlBase}/tienda/pago-pendiente?pedido=${opciones.numero}`,
      failure: `${opciones.urlBase}/tienda/pago-pendiente?pedido=${opciones.numero}`,
    },
    auto_return: "approved",
    notification_url: `${opciones.urlBase}/api/webhooks/mercadopago`,
  };

  const r = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      // Mercado Pago deduplica por esta cabecera: dos intentos con la misma
      // clave devuelven la misma preferencia en vez de crear dos cobros.
      "X-Idempotency-Key": opciones.pedidoId,
    },
    body: JSON.stringify(cuerpo),
  });

  if (!r.ok) {
    const detalle = await r.text();
    throw new Error(`Mercado Pago rechazó la preferencia (${r.status}): ${detalle.slice(0, 300)}`);
  }

  const datos = (await r.json()) as { id: string; init_point: string; sandbox_init_point?: string };
  // Con credenciales de prueba el cobro real no existe: hay que mandar al
  // comprador al init_point de sandbox o verá un error.
  const esPrueba = token().startsWith("TEST-");
  return {
    id: datos.id,
    initPoint: (esPrueba && datos.sandbox_init_point) || datos.init_point,
  };
}

/**
 * Firma del webhook. Mercado Pago manda `x-signature: ts=...,v1=...` y el
 * manifiesto se arma con el id del recurso, el request-id y el ts, en ese
 * orden exacto y con los puntos y comas finales.
 */
export function firmaMercadoPagoValida(opciones: {
  cabeceraFirma: string | null;
  requestId: string | null;
  dataId: string | null;
}): boolean {
  const secreto = env().MP_WEBHOOK_SECRET;
  if (!secreto || !opciones.cabeceraFirma || !opciones.dataId) return false;

  const partes = Object.fromEntries(
    opciones.cabeceraFirma.split(",").map((p) => {
      const [clave, ...resto] = p.split("=");
      return [clave.trim(), resto.join("=").trim()];
    }),
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;

  // Los ids alfanuméricos viajan en minúsculas dentro del manifiesto.
  const id = /^[a-zA-Z0-9]+$/.test(opciones.dataId)
    ? opciones.dataId.toLowerCase()
    : opciones.dataId;

  const manifiesto = `id:${id};request-id:${opciones.requestId ?? ""};ts:${ts};`;
  const esperada = createHmac("sha256", secreto).update(manifiesto).digest("hex");

  const a = Buffer.from(esperada, "hex");
  const b = Buffer.from(v1, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export type EstadoPago = {
  estado: string;
  aprobado: boolean;
  pedidoId: string | null;
  montoCentavos: number | null;
};

/**
 * Se consulta el pago a la API en vez de creer lo que trae la notificación:
 * el webhook sólo dice "mira este id", no cuánto ni si se aprobó.
 */
export async function consultarPago(pagoId: string): Promise<EstadoPago | null> {
  const r = await fetch(`${API}/v1/payments/${pagoId}`, {
    headers: { Authorization: `Bearer ${token()}` },
  });
  if (!r.ok) return null;

  const d = (await r.json()) as {
    status: string;
    external_reference?: string;
    transaction_amount?: number;
  };
  return {
    estado: d.status,
    aprobado: d.status === "approved",
    pedidoId: d.external_reference ?? null,
    montoCentavos: d.transaction_amount != null ? Math.round(d.transaction_amount * 100) : null,
  };
}
