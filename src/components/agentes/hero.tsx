import Image from "next/image";
import Link from "next/link";
import { ChatAgente } from "@/components/chat/widget";

/**
 * Recuadro 8 del mockup: titular a dos colores, el chat a la izquierda y el
 * robot a la derecha. Es el único sitio donde aparece el robot.
 */
export function HeroAgentes() {
  return (
    <section className="relative isolate overflow-hidden bg-tinta pt-32 pb-20">
      {/* Halo rojo detrás del robot, como en el mockup. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-0 -z-10 h-[34rem] w-[34rem] translate-x-1/4 rounded-full bg-marca/20 blur-[120px]"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <nav aria-label="Ruta" className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/40">
          <Link href="/" className="hover:text-marca">
            Inicio
          </Link>
          <span className="px-2">/</span>
          <Link href="/#servicios" className="hover:text-marca">
            Servicios
          </Link>
          <span className="px-2">/</span>
          <span className="text-papel/70">Agentes de IA personalizados</span>
        </nav>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-start">
          <div>
            <h1 className="titular text-titulo text-papel">
              Agentes de IA
              <br />
              <span className="text-marca">personalizados</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-papel/70">
              Automatizamos tareas, mejoramos la atención y optimizamos procesos con IA. El
              agente responde desde lo que tú configuras — catálogo, precios, políticas y tono —
              y entrega a una persona todo lo que no le toca.
            </p>

            <div className="mt-9 max-w-lg">
              <ChatAgente />
            </div>

            <a
              href="#contacto"
              className="mt-6 inline-flex items-center justify-center bg-marca px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
            >
              Automatiza y escala tu negocio
            </a>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <Image
              src="/robot.webp"
              alt="Agente de Veloce"
              width={900}
              height={1327}
              priority
              sizes="(min-width: 1024px) 26rem, 100vw"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
