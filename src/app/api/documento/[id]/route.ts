import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";

/**
 * Descarga del documento original.
 *
 * Va detrás del permiso `admin`: un brief o un manual de marca es material
 * interno del cliente y no puede quedar accesible con sólo conocer la URL.
 * No se cachea, por lo mismo.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await exigirPermiso("admin");
  const { id } = await params;

  const doc = await db.documentoTenant.findUnique({
    where: { id },
    select: { datos: true, tipoMime: true, nombre: true },
  });
  if (!doc) return new Response("No encontrado", { status: 404 });

  return new Response(new Uint8Array(doc.datos), {
    headers: {
      "Content-Type": doc.tipoMime,
      // El nombre viaja entre comillas y sin saltos: es texto que subió una
      // persona y acaba en una cabecera HTTP.
      "Content-Disposition": `inline; filename="${doc.nombre.replace(/["\r\n]/g, "")}"`,
      "Cache-Control": "no-store",
    },
  });
}
