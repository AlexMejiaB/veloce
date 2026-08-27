import Image from "next/image";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

/**
 * Mosaico del recuadro 4 del mockup.
 *
 * Si hay fotos cargadas en la consola (sección "portafolio") se enseñan ésas —
 * es trabajo real. Si todavía no hay ninguna, cae a un contacto de hoja
 * abstracto en vez de inventarse muestras que no existen.
 */
export async function VisualFotografia() {
  // Si la base no responde, la página del servicio no debe caerse: se enseña
  // la hoja de contacto y ya. Es material decorativo, no el precio de nada.
  const fotos = await cargarPortafolio().catch(() => []);

  if (fotos.length >= 3) {
    const [principal, ...resto] = fotos;
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="relative col-span-2 aspect-[16/9] overflow-hidden bg-carbon">
          <Image
            src={`/api/imagen/sitio/${principal.id}`}
            alt={principal.alt ?? ""}
            fill
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-cover"
          />
        </div>
        {resto.map((f) => (
          <div key={f.id} className="relative aspect-square overflow-hidden bg-carbon">
            <Image
              src={`/api/imagen/sitio/${f.id}`}
              alt={f.alt ?? ""}
              fill
              sizes="(min-width: 1024px) 22vw, 45vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  return <HojaDeContacto />;
}

async function cargarPortafolio() {
  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!tenant) return [];

  return db.imagenSitio.findMany({
    where: { tenantId: tenant.id, seccion: "portafolio", activo: true },
    orderBy: { orden: "asc" },
    take: 5,
    select: { id: true, alt: true },
  });
}

function HojaDeContacto() {
  const celdas = [
    "col-span-2 aspect-[16/9] bg-gradient-to-br from-carbon-alto to-tinta",
    "aspect-square bg-gradient-to-tr from-marca/25 to-carbon",
    "aspect-square bg-gradient-to-bl from-carbon-alto to-tinta",
    "aspect-square bg-gradient-to-tl from-carbon-alto to-tinta",
    "aspect-square bg-gradient-to-br from-carbon to-carbon-alto",
  ];

  return (
    <div aria-hidden="true">
      {/* Perforación de película: dice "video" sin necesitar un fotograma. */}
      <div className="flex gap-2 border-x border-t border-borde-tenue bg-carbon px-3 py-2">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="h-2 w-3 shrink-0 rounded-[2px] bg-tinta" />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 border border-borde-tenue bg-carbon p-2">
        {celdas.map((clase, i) => (
          <div key={i} className={`relative ${clase}`}>
            {i === 0 && (
              <>
                {/* Marco de enfoque. */}
                <span className="absolute top-3 left-3 size-4 border-t-2 border-l-2 border-marca" />
                <span className="absolute right-3 bottom-3 size-4 border-r-2 border-b-2 border-marca" />
                <span className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-papel/70">
                  <span className="ml-1 size-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-papel/70" />
                </span>
              </>
            )}
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-papel/35">
        La galería se llena desde la consola, en Fotos.
      </p>
    </div>
  );
}
