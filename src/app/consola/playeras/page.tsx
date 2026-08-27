import Link from "next/link";
import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { env } from "@/lib/env";
import { EditarPlayera, Imagenes, NuevaPlayera, Stock } from "./formularios";

export default async function PlayerasConsola() {
  await exigirPermiso("tienda");

  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!tenant) {
    return (
      <p className="border border-marca bg-marca-suave p-5 text-sm">
        Falta el tenant de la casa. Corre <code className="font-bold">pnpm db:seed:veloce</code>.
      </p>
    );
  }

  const playeras = await db.playera.findMany({
    where: { tenantId: tenant.id },
    orderBy: [{ orden: "asc" }, { creadoEn: "asc" }],
    select: {
      id: true,
      slug: true,
      nombre: true,
      descripcion: true,
      precioCentavos: true,
      activo: true,
      orden: true,
      imagenes: { orderBy: { orden: "asc" }, select: { id: true, alt: true } },
      variantes: { orderBy: { talla: "asc" }, select: { talla: true, stock: true } },
    },
  });

  return (
    <div>
      <h1 className="titular text-3xl">Playeras</h1>
      <p className="mt-2 text-sm text-apagado">
        {playeras.length} en total · el precio se captura en pesos y se guarda en centavos.
      </p>

      <div className="mt-8">
        <NuevaPlayera />
      </div>

      <ul className="mt-8 space-y-4">
        {playeras.map((p) => (
          <li key={p.id} className="border border-borde bg-papel p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                /{p.slug}
              </p>
              <Link
                href={`/tienda/${p.slug}`}
                target="_blank"
                className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-marca hover:underline"
              >
                Ver en la tienda
              </Link>
            </div>

            <div className="mt-4">
              <EditarPlayera playera={p} />
            </div>

            <div className="mt-6 border-t border-borde pt-5">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                Stock por talla
              </p>
              <div className="mt-3">
                <Stock playeraId={p.id} variantes={p.variantes} />
              </div>
            </div>

            <div className="mt-6 border-t border-borde pt-5">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                Imágenes
              </p>
              <div className="mt-3">
                <Imagenes playeraId={p.id} imagenes={p.imagenes} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
