import { agencia } from "@/lib/site";

/** Misión, visión y valores, redactados en el deck de marca. */
export function Sobre() {
  const [titulo1, titulo2] = agencia.sobre.titulo;

  return (
    <section id="sobre" className="scroll-mt-20 bg-papel py-24 text-tinta">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,22rem)_1fr]">
          <div>
            <h2 className="titular text-titulo">
              {titulo1}
              <br />
              <span className="text-marca">{titulo2}</span>
            </h2>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-marca">
              Nuestra visión
            </p>
            <p className="mt-3 text-sm leading-relaxed text-apagado">{agencia.sobre.vision}</p>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-marca">
              Nuestra misión
            </p>
            <p className="mt-3 text-sm leading-relaxed text-apagado">{agencia.sobre.mision}</p>
          </div>

          <ul className="grid gap-px bg-borde sm:grid-cols-3">
            {agencia.sobre.valores.map((v) => (
              <li key={v.nombre} className="bg-papel p-7">
                <h3 className="titular text-lg">{v.nombre}</h3>
                <p className="mt-4 text-sm leading-relaxed text-apagado">{v.detalle}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
