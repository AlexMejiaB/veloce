import { comoTrabaja } from "@/lib/site";

/** "¿Cómo trabaja?" del mockup: cuatro pasos, del diagnóstico a la operación. */
export function ComoTrabaja() {
  return (
    <section className="bg-papel py-24 text-tinta">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <h2 className="titular max-w-2xl text-titulo">
          ¿Cómo trabaja <span className="text-marca">tu agente</span>?
        </h2>

        <ol className="mt-14 grid gap-px bg-borde sm:grid-cols-2 lg:grid-cols-4">
          {comoTrabaja.map((paso) => (
            <li key={paso.orden} className="bg-papel p-7">
              <p className="titular text-4xl text-marca">{paso.orden}</p>
              <h3 className="titular mt-5 text-base">{paso.nombre}</h3>
              <p className="mt-3 text-sm leading-relaxed text-apagado">{paso.detalle}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
