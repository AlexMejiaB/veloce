import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { env } from "@/lib/env";
import { Galeria, SubirFoto } from "./formularios";

/**
 * Fotos del sitio: portafolio y cualquier otra sección que las necesite.
 * Se guardan en la base, igual que las de las playeras, para que el
 * despliegue no dependa de un volumen persistente.
 */
export default async function FotosConsola() {
  await exigirPermiso("tienda");

  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!tenant) return <p className="text-sm">Falta el tenant de la casa.</p>;

  const fotos = await db.imagenSitio.findMany({
    where: { tenantId: tenant.id },
    orderBy: [{ seccion: "asc" }, { orden: "asc" }],
    select: { id: true, titulo: true, seccion: true },
  });

  const secciones = [...new Set(["portafolio", "clientes", ...fotos.map((f) => f.seccion)])];

  return (
    <div>
      <h1 className="titular text-3xl">Fotos</h1>
      <p className="mt-2 text-sm text-apagado">
        {fotos.length} en total. Las de la sección <span className="font-bold">portafolio</span> son
        las que se muestran en la página.
      </p>

      <div className="mt-8">
        <SubirFoto secciones={secciones} />
      </div>

      <div className="mt-8">
        {fotos.length === 0 ? (
          <p className="text-sm text-apagado">Todavía no hay fotos.</p>
        ) : (
          <Galeria fotos={fotos} />
        )}
      </div>
    </div>
  );
}
