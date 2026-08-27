import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Camera,
  MessagesSquare,
  MonitorSmartphone,
  PenTool,
  Target,
  type LucideIcon,
} from "lucide-react";
import { agencia, servicios, type Servicio } from "@/lib/site";

const ICONOS: Record<Servicio["icono"], LucideIcon> = {
  redes: MessagesSquare,
  camara: Camera,
  campanas: Target,
  diseno: PenTool,
  web: MonitorSmartphone,
  ia: BrainCircuit,
};

/** Recuadro 2 del mockup: retícula 3×2 sobre negro con la marca de agua detrás. */
export function Servicios() {
  const [titulo1, titulo2] = agencia.servicios.titulo;

  return (
    <section id="servicios" className="relative isolate scroll-mt-20 overflow-hidden bg-tinta py-24">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 right-0 -z-10 select-none text-[17vw] font-black leading-none tracking-tighter text-papel/[0.028]"
      >
        VELOCE
      </span>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <h2 className="titular text-titulo text-papel">
          {titulo1}
          <br />
          <span className="text-marca">{titulo2}</span>
        </h2>
        <p className="mt-5 max-w-md text-sm text-papel/60 sm:text-base">
          {agencia.servicios.subtitulo}
        </p>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((s) => (
            <li key={s.id}>
              <Tarjeta servicio={s} />
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <a
            href="#contacto"
            className="flex w-full items-center justify-center bg-marca px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
          >
            {agencia.servicios.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

function Tarjeta({ servicio }: { servicio: Servicio }) {
  const Icono = ICONOS[servicio.icono];
  const [t1, t2] = servicio.titulo;

  const contenido = (
    <>
      <Icono className="size-7 text-marca" strokeWidth={1.5} aria-hidden="true" />
      <h3 className="titular mt-7 text-lg text-papel">
        {t1}
        <br />
        {t2}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-papel/55">{servicio.resumen}</p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-marca">
        Ver el servicio
        <ArrowRight
          className="size-3.5 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </>
  );

  return (
    <Link
      href={servicio.href}
      className="group flex h-full flex-col border border-borde-tenue bg-carbon p-7 text-left transition-colors hover:border-marca/60 hover:bg-carbon-alto"
    >
      {contenido}
    </Link>
  );
}
