import Image from "next/image";
import { agencia, clientes } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Banda de clientes: los logos desfilan en bucle. La lista se pinta dos veces
 * y la animación desplaza justo la mitad, así el salto del bucle es invisible.
 *
 * Los logos vienen del zip en lienzo 1080×1350; ya se recortaron al trazo, por
 * eso aquí basta con darles un alto común y dejarlos centrar.
 */
export function Clientes() {
  const [titulo1, titulo2] = agencia.clientes.titulo;

  return (
    <section
      id="portafolio"
      className="scroll-mt-20 overflow-hidden border-y border-borde-tenue bg-tinta py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <h2 className="titular text-titulo text-papel">
          {titulo1}
          <br />
          <span className="text-marca">{titulo2}</span>
        </h2>
        <p className="mt-5 max-w-md text-sm text-papel/60 sm:text-base">
          {agencia.clientes.subtitulo}
        </p>
      </div>

      <div className="relative mt-16">
        {/* Los bordes se desvanecen para que los logos no entren de golpe. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-tinta to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-tinta to-transparent sm:w-40" />

        <div className="flex w-max animate-marquesina items-center gap-14 hover:[animation-play-state:paused] sm:gap-20">
          {[0, 1].map((vuelta) => (
            <ul
              key={vuelta}
              aria-hidden={vuelta === 1}
              className="flex shrink-0 items-center gap-14 pl-14 sm:gap-20 sm:pl-20"
            >
              {clientes.map((c) => (
                <li key={`${vuelta}-${c.id}`} className="shrink-0">
                  <span
                    className={cn(
                      "flex h-14 items-center justify-center sm:h-16",
                      // Sin placa clara estos dos desaparecen contra el negro:
                      // más de la mitad de su trazo es tinta casi negra.
                      c.placaClara && "rounded bg-papel px-5 py-2.5",
                    )}
                  >
                    <Image
                      src={c.archivo}
                      alt={c.nombre}
                      width={240}
                      height={80}
                      className="h-full w-auto max-w-[13rem] object-contain opacity-75 transition-opacity duration-200 hover:opacity-100"
                    />
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
