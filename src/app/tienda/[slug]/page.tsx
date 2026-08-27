import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/sitio/nav";
import { Pie } from "@/components/sitio/pie";
import { Comprar } from "./comprar";
import {
  playeraPorSlug,
  pesos,
  ENVIO_CENTAVOS,
  ENVIO_GRATIS_DESDE_CENTAVOS,
} from "@/lib/tienda-merch/consultas";

export async function generateMetadata({
  params,
}: PageProps<"/tienda/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const playera = await playeraPorSlug(slug);
  if (!playera) return { title: "Playera no encontrada" };
  return {
    title: playera.nombre,
    description: playera.descripcion ?? "Playera Veloce. Envío a todo México.",
  };
}

export default async function DetallePlayera({ params }: PageProps<"/tienda/[slug]">) {
  const { slug } = await params;
  const playera = await playeraPorSlug(slug);
  if (!playera) notFound();

  return (
    <>
      <Nav />
      <main className="bg-tinta pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <nav
            aria-label="Ruta"
            className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/40"
          >
            <Link href="/" className="hover:text-marca">
              Inicio
            </Link>
            <span className="px-2">/</span>
            <Link href="/tienda" className="hover:text-marca">
              Tienda
            </Link>
            <span className="px-2">/</span>
            <span className="text-papel/70">{playera.nombre}</span>
          </nav>

          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-4">
              {playera.imagenes.map((img) => (
                <div key={img.id} className="relative aspect-[4/5] overflow-hidden bg-carbon">
                  <Image
                    src={`/api/imagen/playera/${img.id}`}
                    alt={img.alt ?? playera.nombre}
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div>
              <h1 className="titular text-titulo text-papel">{playera.nombre}</h1>
              <p className="titular mt-4 text-4xl text-marca">{pesos(playera.precioCentavos)}</p>
              {playera.descripcion && (
                <p className="mt-6 text-sm leading-relaxed text-papel/65">{playera.descripcion}</p>
              )}
              <p className="mt-3 text-xs text-papel/45">
                Envío {pesos(ENVIO_CENTAVOS)} a todo México · gratis desde{" "}
                {pesos(ENVIO_GRATIS_DESDE_CENTAVOS)} · 3 a 5 días hábiles.
              </p>

              <div className="mt-10">
                <Comprar slug={playera.slug} variantes={playera.variantes} />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Pie />
    </>
  );
}
