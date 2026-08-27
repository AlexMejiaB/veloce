import { after } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { ipDe, permitir } from "@/lib/rate-limit";
import { responder } from "@/lib/agente/motor";
import { redactarDatosSensibles } from "@/lib/agente/guardrails";
import { avisarAlEquipo } from "@/lib/agente/notificar";

/**
 * Chat de la página, contra el mismo motor que WhatsApp.
 *
 * Responde desde el contexto configurado del tenant de la casa: catálogo,
 * FAQs, políticas y tono salen de la base, igual que para cualquier cliente.
 * Si un dato no está ahí, el agente dice que no lo sabe — los guardrails de
 * `src/lib/agente/guardrails.ts` son los mismos y no se relajan por ser web.
 *
 * El visitante deja nombre y teléfono antes de abrir el chat. Eso resuelve dos
 * cosas de golpe: el `Contacto` se crea como cualquier otro (sin sesión
 * anónima) y el prospecto queda capturado aunque la conversación se corte.
 *
 * Aviso conocido: `permitir` es un limitador en memoria por proceso. Con más
 * de una instancia detrás de nginx el límite efectivo se multiplica.
 */

const esquema = z.object({
  nombre: z.string().trim().min(2).max(80),
  telefono: z
    .string()
    .trim()
    .regex(/^[\d+\s()-]{10,20}$/, "Teléfono inválido")
    .transform((t) => t.replace(/[^\d]/g, "")),
  mensaje: z.string().trim().min(1).max(1000),
});

/** Ventanas holgadas para una demo, cerradas para un bot. */
const LIMITE_IP = { intentos: 30, ventanaMs: 10 * 60_000 };
const LIMITE_TELEFONO = { intentos: 20, ventanaMs: 10 * 60_000 };

export async function POST(request: Request) {
  const ip = ipDe(request);
  const porIp = permitir(`chat:ip:${ip}`, LIMITE_IP.intentos, LIMITE_IP.ventanaMs);
  if (!porIp.ok) {
    return Response.json(
      { error: "Demasiados mensajes. Intenta de nuevo en un momento." },
      { status: 429, headers: { "Retry-After": String(porIp.reintentarEnSeg) } },
    );
  }

  const cuerpo = await request.json().catch(() => null);
  const datos = esquema.safeParse(cuerpo);
  if (!datos.success) {
    return Response.json({ error: "Datos incompletos o inválidos." }, { status: 400 });
  }
  const { nombre, telefono, mensaje } = datos.data;

  const porTelefono = permitir(
    `chat:tel:${telefono}`,
    LIMITE_TELEFONO.intentos,
    LIMITE_TELEFONO.ventanaMs,
  );
  if (!porTelefono.ok) {
    return Response.json(
      { error: "Demasiados mensajes. Intenta de nuevo en un momento." },
      { status: 429, headers: { "Retry-After": String(porTelefono.reintentarEnSeg) } },
    );
  }

  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true, activo: true, waPhoneNumberId: true, waTokenCifrado: true },
  });
  if (!tenant?.activo) {
    return Response.json({ error: "El chat no está disponible ahora mismo." }, { status: 503 });
  }

  const contacto = await db.contacto.upsert({
    where: { tenantId_telefono: { tenantId: tenant.id, telefono } },
    create: { tenantId: tenant.id, telefono, nombre },
    update: { nombre },
    select: { id: true, nombre: true },
  });

  // Se reutiliza la conversación web abierta para no fragmentar el historial.
  const conversacion =
    (await db.conversacion.findFirst({
      where: {
        tenantId: tenant.id,
        contactoId: contacto.id,
        estado: "ABIERTA",
        canal: "WEB",
      },
      select: { id: true, creadoEn: true, primeraRespuestaMs: true, etiquetas: true },
    })) ??
    (await db.conversacion.create({
      data: { tenantId: tenant.id, contactoId: contacto.id, canal: "WEB" },
      select: { id: true, creadoEn: true, primeraRespuestaMs: true, etiquetas: true },
    }));

  const textoSeguro = redactarDatosSensibles(mensaje);

  await db.mensaje.create({
    data: { conversacionId: conversacion.id, direccion: "ENTRANTE", texto: textoSeguro },
  });

  const previos = await db.mensaje.findMany({
    where: { conversacionId: conversacion.id },
    orderBy: { creadoEn: "desc" },
    take: 10,
    select: { direccion: true, texto: true },
  });
  const historial = previos
    .reverse()
    .map((p) => `${p.direccion === "ENTRANTE" ? "Cliente" : "Agente"}: ${p.texto}`)
    .join("\n");

  const resultado = await responder(tenant.id, textoSeguro, historial, telefono);

  const ahora = Date.now();
  const etiquetas = [...new Set([...conversacion.etiquetas, ...resultado.etiquetas])];
  let escalamientoId: string | null = null;

  await db.$transaction(async (tx) => {
    await tx.mensaje.create({
      data: {
        conversacionId: conversacion.id,
        direccion: "SALIENTE",
        texto: resultado.respuesta,
        intencion: resultado.intencion,
        confianza: resultado.confianza,
        generadoPorIA: true,
      },
    });

    await tx.conversacion.update({
      where: { id: conversacion.id },
      data: {
        intencion: resultado.intencion,
        resumen: resultado.resumen,
        estado: resultado.escalar ? "ESCALADA" : "ABIERTA",
        etiquetas,
        ...(conversacion.primeraRespuestaMs === null
          ? { primeraRespuestaMs: ahora - conversacion.creadoEn.getTime() }
          : {}),
      },
    });

    if (resultado.escalar) {
      const e = await tx.escalamiento.create({
        data: {
          tenantId: tenant.id,
          conversacionId: conversacion.id,
          motivo: resultado.motivoEscalamiento ?? "Sin motivo especificado",
          resumen: resultado.resumen,
          accionSugerida: resultado.accionSugerida,
          referencia: resultado.lead?.productoInteres,
        },
        select: { id: true },
      });
      escalamientoId = e.id;
    }

    // Todo el que abre el chat deja nombre y teléfono: es un prospecto desde
    // el primer mensaje, sin esperar a que la intención lo confirme.
    const yaHayLead = await tx.lead.findFirst({
      where: { tenantId: tenant.id, contactoId: contacto.id },
      select: { id: true },
    });
    if (!yaHayLead) {
      await tx.lead.create({
        data: {
          tenantId: tenant.id,
          contactoId: contacto.id,
          conversacionId: conversacion.id,
          nombre: resultado.lead?.nombre ?? contacto.nombre,
          telefono,
          productoInteres: resultado.lead?.productoInteres,
          intencion: resultado.intencion,
          resumen: resultado.resumen,
        },
      });
    }
  });

  // El aviso al equipo va fuera de la respuesta: el visitante no tiene por qué
  // esperar a que WhatsApp conteste.
  if (escalamientoId && tenant.waPhoneNumberId && tenant.waTokenCifrado) {
    const id = escalamientoId;
    after(async () => {
      await avisarAlEquipo({
        tenantId: tenant.id,
        phoneNumberId: tenant.waPhoneNumberId!,
        tokenCifrado: tenant.waTokenCifrado!,
        escalamientoId: id,
        contacto: { nombre: contacto.nombre, telefono },
        motivo: resultado.motivoEscalamiento ?? "Sin motivo especificado",
        resumen: resultado.resumen,
        accionSugerida: resultado.accionSugerida,
        referencia: resultado.lead?.productoInteres,
      });
    });
  }

  return Response.json({
    respuesta: resultado.respuesta,
    escalado: resultado.escalar,
  });
}
