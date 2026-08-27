import { ArrowRight } from "lucide-react";
import { agencia } from "@/lib/site";

/**
 * Recuadro 1 del mockup, con el video de fondo ocupando todo el alto: el
 * titular se apoya en la mitad oscura de la izquierda y la barra de cifras
 * cierra abajo.
 *
 * El clip es un bucle de ida y vuelta de 9 s — el tramo original pegado con su
 * propio reverso — para que el corte no se note. Menos de 1 MB por formato,
 * desde los 77 MB del original.
 *
 * Con `prefers-reduced-motion` el video se oculta por CSS y queda el cartel de
 * fondo: sin JavaScript no se puede cancelar el autoplay, pero sí no enseñarlo.
 */
export function Hero() {
  const [linea1, linea2, linea3] = agencia.hero.titulo;

  return (
    <section
      id="inicio"
      className="relative isolate flex min-h-[92svh] flex-col bg-tinta bg-cover bg-center"
      style={{ backgroundImage: "url(/video/hero-poster.webp)" }}
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/hero-poster.webp"
        aria-hidden="true"
        className="absolute inset-0 -z-10 size-full object-cover motion-reduce:hidden"
      >
        <source src="/video/hero.webm" type="video/webm" />
        <source src="/video/hero.mp4" type="video/mp4" />
      </video>
      {/* Dos velos: uno lateral para el titular y otro al pie para las cifras. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-tinta via-tinta/80 to-tinta/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-tinta to-transparent" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pt-32 pb-10 sm:px-8 lg:px-12">
        <h1 className="titular max-w-3xl text-display text-papel animate-entrada">
          {linea1}
          <br />
          {linea2}
          <br />
          <span className="text-marca">{linea3}</span>
        </h1>

        <p className="mt-8 max-w-md text-base text-papel/75 sm:text-lg">
          {agencia.hero.subtitulo}
        </p>

        <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
          <a
            href="#servicios"
            className="inline-flex items-center justify-center bg-marca px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
          >
            {agencia.hero.cta}
          </a>
          <a
            href="#portafolio"
            className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-papel hover:text-marca"
          >
            {agencia.hero.ctaSecundario}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <div className="relative border-t border-papel/15">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-5 py-9 sm:px-8 lg:grid-cols-4 lg:px-12">
          {agencia.stats.map((s) => (
            <div key={s.etiqueta} className="flex items-start gap-3">
              <span className="mt-1.5 h-3 w-3 shrink-0 border-2 border-marca" aria-hidden="true" />
              <div>
                <dt className="text-lg font-extrabold uppercase tracking-tight text-papel sm:text-xl">
                  {s.valor}
                </dt>
                <dd className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-papel/55">
                  {s.etiqueta}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
