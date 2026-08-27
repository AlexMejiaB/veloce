import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/sitio/nav";
import { Pie } from "@/components/sitio/pie";
import { listarPlayeras, pesos, ENVIO_GRATIS_DESDE_CENTAVOS } from "@/lib/tienda-merch/consultas";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Playeras Veloce. Algodón peinado, estampado a la medida. Envío a todo México.",
};

/**
 * Se renderiza por petición, no en el build.
 *
 * La vitrina de merch consulta la base, y la imagen de Docker se construye con
 * una DATABASE_URL falsa (ver infra/Dockerfile): prerenderizar aquí reventaría
 * el build. Además el stock cambia, así que servir una copia congelada sería
 * incorrecto de todas formas.
 */
export const dynamic = "force-dynamic";

export default async function Tienda() {
  const playeras = await listarPlayeras();

  return (
    <>
      <Nav />
      <main className="bg-tinta pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <h1 className="titular text-titulo text-papel">
            Playeras
            <br />
            <span className="text-marca">Veloce</span>
          </h1>
          <p className="mt-6 max-w-md text-sm text-papel/60 sm:text-base">
            Algodón peinado, corte regular, estampado a la medida. Envío a todo México y gratis
            desde {pesos(ENVIO_GRATIS_DESDE_CENTAVOS)}.
          </p>

          {playeras.length === 0 ? (
            <p className="mt-16 text-sm text-papel/50">
              Todavía no hay playeras publicadas.
            </p>
          ) : (
            <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {playeras.map((p) => {
                const agotada = p.variantes.every((v) => v.stock <= 0);
                return (
                  <li key={p.id}>
                    <Link
                      href={`/tienda/${p.slug}`}
                      className="group flex h-full flex-col border border-borde-tenue bg-carbon transition-colors hover:border-marca/60"
                    >
                      <span className="relative block aspect-[4/5] overflow-hidden bg-tinta">
                        {p.imagenes[0] && (
                          <Image
                            src={`/api/imagen/playera/${p.imagenes[0].id}`}
                            alt={p.imagenes[0].alt ?? p.nombre}
                            fill
                            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                        {agotada && (
                          <span className="absolute top-3 left-3 bg-tinta/90 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-papel/70">
                            Agotada
                          </span>
                        )}
                      </span>
                      <span className="flex items-center justify-between gap-3 p-5">
                        <span className="text-sm font-bold text-papel">{p.nombre}</span>
                        <span className="titular text-lg text-marca">
                          {pesos(p.precioCentavos)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
      <Pie />
    </>
  );
}
