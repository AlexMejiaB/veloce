import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { EditarDocumento, Proveedor, SubirDocumento } from "./formularios";

/**
 * Cómo se configura el bot de cada cliente: su brief, su manual de marca y,
 * si lo tiene, su propio proveedor de IA.
 *
 * El texto de estos documentos entra al prompt como contexto de fondo. Los
 * precios y las existencias siguen saliendo sólo del catálogo: un brief puede
 * traer una tarifa vieja, y ahí es donde un agente empieza a mentir con
 * seguridad.
 */
export default async function DocumentosAdmin({
  params,
}: PageProps<"/admin/[tenantId]/documentos">) {
  await exigirPermiso("admin");
  const { tenantId } = await params;

  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { id: true, llmBaseUrl: true, llmClaveCifrada: true },
  });
  if (!tenant) notFound();

  const documentos = await db.documentoTenant.findMany({
    where: { tenantId },
    orderBy: { orden: "asc" },
    select: { id: true, tipo: true, nombre: true, texto: true, activo: true },
  });

  const activos = documentos.filter((d) => d.activo).length;

  return (
    <div>
      <h1 className="titular text-2xl">Documentos y modelo</h1>
      <p className="mt-2 max-w-2xl text-sm text-apagado">
        {documentos.length === 0
          ? "Sube el brief y el manual de marca del cliente: es lo que le da voz y contexto al agente."
          : `${documentos.length} documento${documentos.length === 1 ? "" : "s"}, ${activos} alimentando al agente.`}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <SubirDocumento tenantId={tenantId} />
        <Proveedor
          tenantId={tenantId}
          baseUrl={tenant.llmBaseUrl}
          tieneClave={Boolean(tenant.llmClaveCifrada)}
        />
      </div>

      {documentos.length > 0 && (
        <div className="mt-8 space-y-5">
          {documentos.map((d) => (
            <EditarDocumento
              key={d.id}
              tenantId={tenantId}
              documento={{
                id: d.id,
                tipo: d.tipo,
                nombre: d.nombre,
                texto: d.texto,
                activo: d.activo,
                caracteres: d.texto?.length ?? 0,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
