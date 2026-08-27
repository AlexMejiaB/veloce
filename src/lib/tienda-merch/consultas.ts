import { db } from "@/lib/db";
import { env } from "@/lib/env";

/**
 * Lecturas de la tienda de merch.
 *
 * Todo filtra por el tenant de la casa. Que la tienda sea nuestra no la saca
 * de la regla multi-tenant del repo: si mañana montamos una tienda para un
 * cliente, estas mismas consultas sirven cambiando el slug.
 */

/** Envío fijo, y gratis a partir del umbral. Está también en el seed de FAQs. */
export const ENVIO_CENTAVOS = 15000;
export const ENVIO_GRATIS_DESDE_CENTAVOS = 99900;

export function calcularEnvio(subtotalCentavos: number): number {
  return subtotalCentavos >= ENVIO_GRATIS_DESDE_CENTAVOS ? 0 : ENVIO_CENTAVOS;
}

export function pesos(centavos: number): string {
  return (centavos / 100).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
  });
}

export async function tenantDeLaCasa() {
  return db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true, nombre: true },
  });
}

export async function listarPlayeras(limite?: number) {
  const tenant = await tenantDeLaCasa();
  if (!tenant) return [];

  return db.playera.findMany({
    where: { tenantId: tenant.id, activo: true },
    orderBy: { orden: "asc" },
    take: limite,
    select: {
      id: true,
      slug: true,
      nombre: true,
      precioCentavos: true,
      imagenes: { orderBy: { orden: "asc" }, take: 1, select: { id: true, alt: true } },
      variantes: { select: { talla: true, stock: true } },
    },
  });
}

export async function playeraPorSlug(slug: string) {
  const tenant = await tenantDeLaCasa();
  if (!tenant) return null;

  return db.playera.findFirst({
    where: { tenantId: tenant.id, slug, activo: true },
    select: {
      id: true,
      slug: true,
      nombre: true,
      descripcion: true,
      precioCentavos: true,
      imagenes: { orderBy: { orden: "asc" }, select: { id: true, alt: true } },
      variantes: { orderBy: { talla: "asc" }, select: { talla: true, stock: true } },
    },
  });
}
