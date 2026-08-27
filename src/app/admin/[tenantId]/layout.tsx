import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { PLANES } from "@/lib/planes";
import { Logotipo } from "@/components/marca";
import { salir } from "@/lib/acciones/auth";

/**
 * Consola de operación, por negocio.
 *
 * Aquí configuramos nosotros lo que en un SaaS de autoservicio configuraría el
 * cliente. El guard es `admin`, no `configurar`: el permiso `configurar` existe
 * para las server actions, y quien entra aquí tiene que ser operador.
 */
export default async function LayoutNegocio({
  children,
  params,
}: LayoutProps<"/admin/[tenantId]">) {
  await exigirPermiso("admin");
  const { tenantId } = await params;

  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { id: true, nombre: true, slug: true, plan: true, activo: true },
  });
  if (!tenant) notFound();

  const secciones = [
    ["", "Resumen"],
    ["catalogo", "Catálogo"],
    ["faqs", "Preguntas"],
    ["lineas", "Líneas"],
    ["canales", "Canales"],
    ["tienda", "Tienda"],
    ["documentos", "Documentos"],
    ["configuracion", "Configuración"],
  ] as const;

  return (
    <div className="min-h-screen bg-papel-tenue">
      <header className="border-b border-borde bg-papel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
          <Logotipo />
          <Link
            href="/admin"
            className="text-xs font-bold uppercase tracking-[0.2em] text-marca hover:underline"
          >
            ← Negocios
          </Link>
          <span className="text-sm font-semibold">{tenant.nombre}</span>
          <span className="text-xs text-apagado">
            {PLANES[tenant.plan].nombre}
            {!tenant.activo && " · suspendido"}
          </span>
          <form action={salir} className="ml-auto">
            <button type="submit" className="text-sm font-semibold hover:text-marca">
              Salir
            </button>
          </form>
        </div>

        <nav className="mx-auto flex max-w-6xl flex-wrap gap-6 px-5 pb-3 text-sm font-semibold">
          {secciones.map(([ruta, etiqueta]) => (
            <Link
              key={ruta}
              href={`/admin/${tenant.id}${ruta ? `/${ruta}` : ""}`}
              className="hover:text-marca"
            >
              {etiqueta}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </div>
  );
}
