import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listarPlayeras, pesos } from "@/lib/tienda-merch/consultas";

/**
 * Vitrina de merch en la home. Muestra cuatro y manda a la tienda.
 *
 * Si la base todavía no tiene playeras la sección no se pinta: mejor que no
 * exista a que enseñe un hueco.
 */
export async function Merch() {
  const playeras = await listarPlayeras(4);
  if (playeras.length === 0) return null;

  return (
    <section className="bg-tinta py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="etiqueta">Merch</p>
            <h2 className="titular mt-4 text-titulo text-papel">
              Playeras
              <br />
              <span className="text-marca">Veloce</span>
            </h2>
          </div>
          <Link
            href="/tienda"
            className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-papel/80 hover:text-marca"
          >
            Ver la tienda
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {playeras.map((p) => (
            <li key={p.id}>
              <Link href={`/tienda/${p.slug}`} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-carbon">
                  {p.imagenes[0] && (
                    <Image
                      src={`/api/imagen/playera/${p.imagenes[0].id}`}
                      alt={p.imagenes[0].alt ?? p.nombre}
                      fill
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </span>
                <span className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-papel">{p.nombre}</span>
                  <span className="titular text-lg text-marca">{pesos(p.precioCentavos)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
