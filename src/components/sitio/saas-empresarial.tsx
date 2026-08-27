import { Check } from "lucide-react";
import { saasEmpresarial } from "@/lib/site";

/**
 * Bloque destacado dentro del servicio de web / e-commerce: cuando el negocio
 * ya no cabe en una plataforma, se construye el software. Va en banda blanca
 * para cortar la seguidilla de negro y darle peso propio.
 */
export function SaasEmpresarial() {
  const [titulo1, titulo2] = saasEmpresarial.titulo;

  return (
    <section className="bg-papel py-24 text-tinta">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-12">
        <div>
          <p className="etiqueta">{saasEmpresarial.etiqueta}</p>
          <h2 className="titular mt-4 text-[clamp(1.75rem,3.4vw,2.75rem)]">
            {titulo1}
            <br />
            <span className="text-marca">{titulo2}</span>
          </h2>
          <p className="mt-7 max-w-lg text-base leading-relaxed text-apagado">
            {saasEmpresarial.cuerpo}
          </p>
          <a
            href="#contacto"
            className="mt-9 inline-flex items-center justify-center bg-tinta px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca"
          >
            {saasEmpresarial.cta}
          </a>
        </div>

        <ul className="border-t border-borde">
          {saasEmpresarial.puntos.map((p) => (
            <li
              key={p}
              className="flex items-center gap-4 border-b border-borde py-5 text-sm font-semibold"
            >
              <Check className="size-4 shrink-0 text-marca" strokeWidth={3} aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
