import { db } from "@/lib/db";

/**
 * Sirve las imágenes que viven en la base.
 *
 * Guardarlas en Postgres en vez de en disco o en un bucket evita que el
 * despliegue dependa de un volumen persistente: el contenedor es desechable y
 * la imagen viaja con los datos. A cambio hay que cachearlas bien, que es lo
 * que hace la cabecera de abajo: son inmutables porque el id cambia con el
 * contenido.
 */

const UN_ANO = 60 * 60 * 24 * 365;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tipo: string; id: string }> },
) {
  const { tipo, id } = await params;

  const imagen =
    tipo === "playera"
      ? await db.imagenPlayera.findUnique({
          where: { id },
          select: { datos: true, tipoMime: true },
        })
      : tipo === "sitio"
        ? await db.imagenSitio.findUnique({
            where: { id },
            select: { datos: true, tipoMime: true },
          })
        : null;

  if (!imagen) return new Response("No encontrada", { status: 404 });

  return new Response(new Uint8Array(imagen.datos), {
    headers: {
      "Content-Type": imagen.tipoMime,
      "Cache-Control": `public, max-age=${UN_ANO}, immutable`,
    },
  });
}
