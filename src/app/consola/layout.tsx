import Link from "next/link";
import { exigirPermiso } from "@/lib/permisos";
import { Logotipo } from "@/components/marca";
import { salir } from "@/lib/acciones/auth";

/**
 * Consola de tienda, separada del `/admin` multi-tenant.
 *
 * El merch es de la casa: aquí no se administra el negocio de ningún cliente,
 * por eso vive aparte y detrás del permiso `tienda`, que sólo tiene
 * SOPORTE_VELOCE.
 */
export default async function LayoutConsola({ children }: LayoutProps<"/consola">) {
  await exigirPermiso("tienda");

  const secciones = [
    ["", "Resumen"],
    ["playeras", "Playeras"],
    ["pedidos", "Pedidos"],
    ["fotos", "Fotos"],
  ] as const;

  return (
    <div className="min-h-screen bg-papel-tenue">
      <header className="border-b border-borde bg-papel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <Logotipo />
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-apagado">
            Consola de tienda
          </span>

          <nav className="flex flex-wrap gap-5">
            {secciones.map(([ruta, texto]) => (
              <Link
                key={ruta}
                href={`/consola/${ruta}`}
                className="text-sm font-semibold hover:text-marca"
              >
                {texto}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-5">
            <Link href="/panel" className="text-xs font-semibold text-apagado hover:text-marca">
              Panel
            </Link>
            <form action={salir}>
              <button type="submit" className="text-xs font-semibold text-apagado hover:text-marca">
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </div>
  );
}
