"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { exigirPermisoEnAccion } from "@/lib/permisos";
import { env } from "@/lib/env";
import type { EstadoPedidoMerch, Talla } from "@/generated/prisma/enums";

/**
 * Consola de tienda: alta de playeras, estado de pedidos y fotos del sitio.
 *
 * Cada acción llama a `exigirPermisoEnAccion("tienda")` por su cuenta. Proteger
 * la página y dejar la acción abierta es el fallo de autorización más común de
 * este repo, y aquí detrás hay dinero y stock.
 */

export type EstadoAccion = { ok?: string; error?: string };

const TALLAS = ["S", "M", "L", "XL", "XXL"] as const;
const TIPOS_IMAGEN = ["image/webp", "image/jpeg", "image/png", "image/avif"];
const MAX_IMAGEN = 4 * 1024 * 1024;

async function tenantCasa(): Promise<string> {
  const t = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!t) throw new Error("Falta el tenant de la casa. Corre pnpm db:seed:veloce.");
  return t.id;
}

function aSlug(nombre: string): string {
  return nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

const esquemaPlayera = z.object({
  id: z.string().optional(),
  nombre: z.string().trim().min(2, "Ponle nombre a la playera").max(120),
  descripcion: z.string().trim().max(600).optional(),
  precio: z.coerce.number().min(1, "El precio debe ser mayor a cero").max(100000),
  activo: z.coerce.boolean().optional(),
  orden: z.coerce.number().int().min(0).max(999).optional(),
});

export async function guardarPlayera(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const r = esquemaPlayera.safeParse(Object.fromEntries(datos));
  if (!r.success) return { error: r.error.issues[0]?.message ?? "Datos inválidos" };
  const d = r.data;

  // El precio se captura en pesos y se guarda en centavos: en la base nunca
  // hay decimales que redondear al cobrar.
  const precioCentavos = Math.round(d.precio * 100);

  if (d.id) {
    // El filtro por tenantId no sobra aunque el id sea único: es la regla del
    // repo y evita editar algo de otro negocio con un id filtrado.
    const actualizados = await db.playera.updateMany({
      where: { id: d.id, tenantId },
      data: {
        nombre: d.nombre,
        descripcion: d.descripcion || null,
        precioCentavos,
        activo: Boolean(d.activo),
        orden: d.orden ?? 0,
      },
    });
    if (actualizados.count === 0) return { error: "Esa playera no existe." };
  } else {
    const slug = aSlug(d.nombre);
    if (!slug) return { error: "El nombre no produce un identificador válido." };

    const existe = await db.playera.findUnique({
      where: { tenantId_slug: { tenantId, slug } },
      select: { id: true },
    });
    if (existe) return { error: "Ya hay una playera con ese nombre." };

    const playera = await db.playera.create({
      data: {
        tenantId,
        slug,
        nombre: d.nombre,
        descripcion: d.descripcion || null,
        precioCentavos,
        activo: Boolean(d.activo),
        orden: d.orden ?? 0,
      },
      select: { id: true },
    });
    // Nace con las cinco tallas en cero: publicarla sin stock es mejor que
    // venderla sin tenerla.
    await db.variantePlayera.createMany({
      data: TALLAS.map((talla) => ({ playeraId: playera.id, talla: talla as Talla, stock: 0 })),
    });
  }

  revalidatePath("/consola/playeras");
  revalidatePath("/tienda");
  revalidatePath("/");
  return { ok: "Playera guardada." };
}

const esquemaStock = z.object({
  playeraId: z.string().min(1),
  talla: z.enum(TALLAS),
  stock: z.coerce.number().int().min(0).max(9999),
});

export async function ajustarStock(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const r = esquemaStock.safeParse(Object.fromEntries(datos));
  if (!r.success) return { error: r.error.issues[0]?.message ?? "Datos inválidos" };

  const playera = await db.playera.findFirst({
    where: { id: r.data.playeraId, tenantId },
    select: { id: true },
  });
  if (!playera) return { error: "Esa playera no existe." };

  await db.variantePlayera.updateMany({
    where: { playeraId: playera.id, talla: r.data.talla as Talla },
    data: { stock: r.data.stock },
  });

  revalidatePath("/consola/playeras");
  revalidatePath("/tienda");
  return { ok: `Stock de la talla ${r.data.talla} actualizado.` };
}

export async function subirImagenPlayera(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const playeraId = String(datos.get("playeraId") ?? "");
  const archivo = datos.get("archivo");
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { error: "Elige una imagen." };
  }
  if (!TIPOS_IMAGEN.includes(archivo.type)) {
    return { error: "Formato no admitido. Usa WebP, JPG, PNG o AVIF." };
  }
  if (archivo.size > MAX_IMAGEN) {
    return { error: "La imagen pesa más de 4 MB." };
  }

  const playera = await db.playera.findFirst({
    where: { id: playeraId, tenantId },
    select: { id: true, nombre: true },
  });
  if (!playera) return { error: "Esa playera no existe." };

  const ultima = await db.imagenPlayera.findFirst({
    where: { playeraId: playera.id },
    orderBy: { orden: "desc" },
    select: { orden: true },
  });

  await db.imagenPlayera.create({
    data: {
      playeraId: playera.id,
      datos: Buffer.from(await archivo.arrayBuffer()),
      tipoMime: archivo.type,
      alt: playera.nombre,
      orden: (ultima?.orden ?? -1) + 1,
    },
  });

  revalidatePath("/consola/playeras");
  revalidatePath("/tienda");
  revalidatePath("/");
  return { ok: "Imagen subida." };
}

export async function borrarImagenPlayera(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const id = String(datos.get("imagenId") ?? "");
  const imagen = await db.imagenPlayera.findFirst({
    where: { id, playera: { tenantId } },
    select: { id: true },
  });
  if (!imagen) return { error: "Esa imagen no existe." };

  await db.imagenPlayera.delete({ where: { id: imagen.id } });
  revalidatePath("/consola/playeras");
  revalidatePath("/tienda");
  revalidatePath("/");
  return { ok: "Imagen eliminada." };
}

const ESTADOS = ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;

export async function cambiarEstadoPedido(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  const sesion = await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const esquema = z.object({
    pedidoId: z.string().min(1),
    estado: z.enum(ESTADOS),
  });
  const r = esquema.safeParse(Object.fromEntries(datos));
  if (!r.success) return { error: "Estado inválido." };

  // A PAGADO sólo lo mueve el webhook de Mercado Pago. Permitirlo desde aquí
  // sería una puerta trasera para surtir pedidos que nadie pagó.
  if (r.data.estado === "PAGADO") {
    return { error: "PAGADO lo marca el webhook de Mercado Pago, no la consola." };
  }

  const actualizados = await db.pedidoMerch.updateMany({
    where: { id: r.data.pedidoId, tenantId },
    data: { estado: r.data.estado as EstadoPedidoMerch },
  });
  if (actualizados.count === 0) return { error: "Ese pedido no existe." };

  await db.eventoAuditoria.create({
    data: {
      tenantId,
      actor: sesion.usuarioId,
      accion: "pedido_estado_cambiado",
      recurso: r.data.pedidoId,
      detalle: { estado: r.data.estado },
    },
  });

  revalidatePath("/consola/pedidos");
  return { ok: `Pedido marcado como ${r.data.estado.toLowerCase()}.` };
}

export async function subirFotoSitio(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const archivo = datos.get("archivo");
  const seccion = String(datos.get("seccion") ?? "portafolio").slice(0, 40);
  const titulo = String(datos.get("titulo") ?? "").trim().slice(0, 160);

  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Elige una imagen." };
  if (!TIPOS_IMAGEN.includes(archivo.type)) {
    return { error: "Formato no admitido. Usa WebP, JPG, PNG o AVIF." };
  }
  if (archivo.size > MAX_IMAGEN) return { error: "La imagen pesa más de 4 MB." };

  const ultima = await db.imagenSitio.findFirst({
    where: { tenantId, seccion },
    orderBy: { orden: "desc" },
    select: { orden: true },
  });

  await db.imagenSitio.create({
    data: {
      tenantId,
      seccion,
      titulo: titulo || null,
      alt: titulo || null,
      datos: Buffer.from(await archivo.arrayBuffer()),
      tipoMime: archivo.type,
      orden: (ultima?.orden ?? -1) + 1,
    },
  });

  revalidatePath("/consola/fotos");
  revalidatePath("/");
  return { ok: "Foto subida." };
}

export async function borrarFotoSitio(
  _previo: EstadoAccion,
  datos: FormData,
): Promise<EstadoAccion> {
  await exigirPermisoEnAccion("tienda");
  const tenantId = await tenantCasa();

  const id = String(datos.get("imagenId") ?? "");
  const borradas = await db.imagenSitio.deleteMany({ where: { id, tenantId } });
  if (borradas.count === 0) return { error: "Esa foto no existe." };

  revalidatePath("/consola/fotos");
  revalidatePath("/");
  return { ok: "Foto eliminada." };
}
