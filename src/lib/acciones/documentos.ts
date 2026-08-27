"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { cifrar } from "@/lib/cifrado";
import { exigirOperador } from "@/lib/acciones/operador";
import type { TipoDocumento } from "@/generated/prisma/enums";

/**
 * Documentos que definen al agente y credenciales del modelo, por cliente.
 *
 * Estas acciones son de operador (`configurar`), no del dueño: aquí se toca el
 * prompt de fondo y una llave con costo asociado. Es la regla del proyecto —
 * una perilla nueva va a la consola, no al panel del cliente.
 */

export type EstadoDocumento = { ok?: string; error?: string };

const TIPOS = ["BRIEFING", "BRANDING", "CATALOGO", "POLITICAS", "OTRO"] as const;
const MAX_ARCHIVO = 10 * 1024 * 1024;
const ACEPTADOS = [
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
];

/**
 * Extrae el texto de un PDF. Si falla —un PDF escaneado no tiene capa de
 * texto— se devuelve vacío y el operador lo pega a mano; nunca se inventa.
 */
async function extraerTexto(archivo: File): Promise<string> {
  const bytes = new Uint8Array(await archivo.arrayBuffer());

  if (archivo.type === "application/pdf") {
    try {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(bytes);
      const { text } = await extractText(pdf, { mergePages: true });
      return typeof text === "string" ? text.trim() : "";
    } catch {
      return "";
    }
  }

  return new TextDecoder().decode(bytes).trim();
}

export async function subirDocumento(
  _previo: EstadoDocumento,
  datos: FormData,
): Promise<EstadoDocumento> {
  const { tenantId } = await exigirOperador(datos);

  const archivo = datos.get("archivo");
  const tipo = String(datos.get("tipo") ?? "OTRO");
  if (!TIPOS.includes(tipo as (typeof TIPOS)[number])) {
    return { error: "Tipo de documento inválido." };
  }
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { error: "Elige un archivo." };
  }
  if (archivo.size > MAX_ARCHIVO) {
    return { error: "El archivo pesa más de 10 MB." };
  }
  if (!ACEPTADOS.includes(archivo.type)) {
    return { error: "Formato no admitido. Sube un PDF, TXT, Markdown o CSV." };
  }

  const texto = await extraerTexto(archivo);

  const ultimo = await db.documentoTenant.findFirst({
    where: { tenantId },
    orderBy: { orden: "desc" },
    select: { orden: true },
  });

  await db.documentoTenant.create({
    data: {
      tenantId,
      tipo: tipo as TipoDocumento,
      nombre: archivo.name.slice(0, 160),
      datos: Buffer.from(await archivo.arrayBuffer()),
      tipoMime: archivo.type,
      texto: texto || null,
      // Sin texto no puede alimentar al agente: nace apagado para que nadie
      // crea que ya está surtiendo efecto.
      activo: Boolean(texto),
      orden: (ultimo?.orden ?? -1) + 1,
    },
  });

  revalidatePath(`/admin/${tenantId}/documentos`);
  return texto
    ? { ok: `Documento subido. Se extrajeron ${texto.length.toLocaleString("es-MX")} caracteres.` }
    : {
        ok: "Documento subido, pero no se pudo extraer texto (¿es un PDF escaneado?). Pega el contenido a mano y actívalo.",
      };
}

const esquemaTexto = z.object({
  documentoId: z.string().min(1),
  texto: z.string().max(200_000),
  activo: z.coerce.boolean().optional(),
});

export async function guardarTextoDocumento(
  _previo: EstadoDocumento,
  datos: FormData,
): Promise<EstadoDocumento> {
  const { tenantId } = await exigirOperador(datos);

  const r = esquemaTexto.safeParse(Object.fromEntries(datos));
  if (!r.success) return { error: r.error.issues[0]?.message ?? "Datos inválidos" };

  const texto = r.data.texto.trim();
  // Activar un documento vacío lo dejaría sin efecto y con aspecto de activo.
  const activo = Boolean(r.data.activo) && texto.length > 0;

  const actualizados = await db.documentoTenant.updateMany({
    where: { id: r.data.documentoId, tenantId },
    data: { texto: texto || null, activo },
  });
  if (actualizados.count === 0) return { error: "Ese documento no existe." };

  revalidatePath(`/admin/${tenantId}/documentos`);
  return { ok: activo ? "Guardado y activo." : "Guardado. Está apagado: no alimenta al agente." };
}

export async function borrarDocumento(
  _previo: EstadoDocumento,
  datos: FormData,
): Promise<EstadoDocumento> {
  const { tenantId } = await exigirOperador(datos);

  const id = String(datos.get("documentoId") ?? "");
  const borrados = await db.documentoTenant.deleteMany({ where: { id, tenantId } });
  if (borrados.count === 0) return { error: "Ese documento no existe." };

  revalidatePath(`/admin/${tenantId}/documentos`);
  return { ok: "Documento eliminado." };
}

const esquemaProveedor = z.object({
  llmBaseUrl: z.string().trim().url("La URL del proveedor no es válida").or(z.literal("")),
  llmClave: z.string().trim().max(400),
  /** Marcada por el operador para dejar de usar el proveedor propio. */
  borrarClave: z.coerce.boolean().optional(),
});

export async function guardarProveedorLlm(
  _previo: EstadoDocumento,
  datos: FormData,
): Promise<EstadoDocumento> {
  const { tenantId } = await exigirOperador(datos);

  const r = esquemaProveedor.safeParse(Object.fromEntries(datos));
  if (!r.success) return { error: r.error.issues[0]?.message ?? "Datos inválidos" };

  if (r.data.borrarClave) {
    await db.tenant.updateMany({
      where: { id: tenantId },
      data: { llmBaseUrl: null, llmClaveCifrada: null },
    });
    revalidatePath(`/admin/${tenantId}/documentos`);
    return { ok: "Proveedor propio eliminado. Vuelve a usarse el del sistema." };
  }

  const clave = r.data.llmClave;
  const url = r.data.llmBaseUrl;

  // Los dos van juntos: una llave contra la URL de otro proveedor sólo produce
  // un 401 difícil de diagnosticar. Sin URL no se guarda la llave.
  if (clave && !url) {
    return { error: "Indica también la URL del proveedor al que pertenece la llave." };
  }

  await db.tenant.updateMany({
    where: { id: tenantId },
    data: {
      llmBaseUrl: url || null,
      // Vacío = no se toca la llave guardada. Así se puede corregir la URL sin
      // volver a escribir el secreto, que el formulario nunca muestra.
      ...(clave ? { llmClaveCifrada: cifrar(clave) } : {}),
    },
  });

  revalidatePath(`/admin/${tenantId}/documentos`);
  return { ok: "Proveedor guardado." };
}
