import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Nav } from "@/components/sitio/nav";
import { Contacto } from "@/components/sitio/contacto";
import { Pie } from "@/components/sitio/pie";
import { SaasEmpresarial } from "@/components/sitio/saas-empresarial";
import { VisualRedes } from "@/components/servicios/visual-redes";
import { VisualFotografia } from "@/components/servicios/visual-fotografia";
import { VisualCampanas } from "@/components/servicios/visual-campanas";
import { VisualDiseno } from "@/components/servicios/visual-diseno";
import { VisualWeb } from "@/components/servicios/visual-web";
import { servicios } from "@/lib/site";

/**
 * Plantilla de los recuadros 3 a 7 del mockup: ruta, titular a dos colores,
 * párrafo, lista con palomas rojas y —la parte que los distingue— una
 * explicación visual propia de cada servicio.
 *
 * Agentes de IA no pasa por aquí: vive en /agentes-ia porque lleva el robot y
 * el chat en vivo, que no caben en una plantilla compartida.
 */

/** Cada servicio trae su pieza; es lo único que cambia entre páginas. */
const VISUALES: Record<string, React.ComponentType> = {
  "redes-sociales": VisualRedes,
  "fotografia-video": VisualFotografia,
  "campanas-pagadas": VisualCampanas,
  "diseno-edicion": VisualDiseno,
  "web-ecommerce": VisualWeb,
};

const conPlantilla = servicios.filter((s) => s.id in VISUALES);

/**
 * Se renderizan por petición, no en el build.
 *
 * La visual de fotografía lee el portafolio de la base, que cambia cuando el
 * operador sube material — congelarla en el build la dejaría desactualizada —
 * y la imagen de Docker se construye con una DATABASE_URL falsa.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/servicios/[servicio]">): Promise<Metadata> {
  const { servicio } = await params;
  const dato = conPlantilla.find((s) => s.id === servicio);
  if (!dato) return { title: "Servicio no encontrado" };
  return { title: dato.titulo.join(" "), description: dato.subtitulo };
}

export default async function PaginaServicio({ params }: PageProps<"/servicios/[servicio]">) {
  const { servicio } = await params;
  const dato = conPlantilla.find((s) => s.id === servicio);
  if (!dato) notFound();

  const Visual = VISUALES[dato.id];
  const [titulo1, titulo2] = dato.titulo;
  const otros = servicios.filter((s) => s.id !== dato.id);

  return (
    <>
      <Nav activo="Servicios" />
      <main>
        <section className="bg-tinta pt-32 pb-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <nav
              aria-label="Ruta"
              className="text-[0.65rem] font-bold tracking-[0.16em] text-papel/40 uppercase"
            >
              <Link href="/" className="hover:text-marca">
                Inicio
              </Link>
              <span className="px-2">/</span>
              <Link href="/#servicios" className="hover:text-marca">
                Servicios
              </Link>
              <span className="px-2">/</span>
              <span className="text-papel/70">{dato.titulo.join(" ")}</span>
            </nav>

            <div className="mt-10 grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-16">
              <div>
                <h1 className="titular text-titulo text-papel">
                  {titulo1}
                  <br />
                  <span className="text-marca">{titulo2}</span>
                </h1>
                <p className="mt-7 max-w-md text-base leading-relaxed text-papel/70">
                  {dato.subtitulo}
                </p>

                <ul className="mt-9 space-y-3.5">
                  {dato.puntos.map((p) => (
                    <li key={p} className="flex items-center gap-3.5 text-sm text-papel/85">
                      <Check className="size-4 shrink-0 text-marca" strokeWidth={3} aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>

                <a
                  href="#contacto"
                  className="mt-10 inline-flex items-center justify-center bg-marca px-7 py-3.5 text-xs font-bold tracking-[0.12em] text-papel uppercase transition-colors hover:bg-marca-oscuro"
                >
                  {dato.cta}
                </a>
              </div>

              <div className="lg:pl-4">
                <Visual />
              </div>
            </div>

            {dato.stats && (
              <dl className="mt-20 grid grid-cols-2 gap-y-8 border-t border-papel/15 pt-9 lg:grid-cols-4">
                {dato.stats.map((s) => (
                  <div key={s.etiqueta}>
                    <dt className="titular text-2xl text-marca">{s.valor}</dt>
                    <dd className="mt-1.5 text-[0.65rem] font-semibold tracking-[0.14em] text-papel/55 uppercase">
                      {s.etiqueta}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* El bloque de SaaS a la medida cuelga del servicio de web. */}
        {dato.id === "web-ecommerce" && <SaasEmpresarial />}

        <section className="border-t border-borde-tenue bg-tinta py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <h2 className="text-[0.65rem] font-bold tracking-[0.16em] text-papel/45 uppercase">
              Otros servicios
            </h2>
            <ul className="mt-7 grid gap-px bg-borde-tenue sm:grid-cols-2 lg:grid-cols-5">
              {otros.map((o) => (
                <li key={o.id}>
                  <Link
                    href={o.href}
                    className="group flex h-full items-center justify-between gap-3 bg-tinta p-5 transition-colors hover:bg-carbon"
                  >
                    <span className="titular text-sm text-papel">{o.titulo.join(" ")}</span>
                    <ArrowRight
                      className="size-4 shrink-0 text-marca transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Contacto servicioInicial={dato.id} />
      </main>
      <Pie />
    </>
  );
}
