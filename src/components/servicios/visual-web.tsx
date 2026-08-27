import { pesos } from "@/lib/tienda-merch/consultas";

/**
 * Navegador y móvil del recuadro 7 del mockup. El móvil enseña una ficha de
 * producto con el precio real del merch: la tienda de la casa es el ejemplo
 * más honesto que tenemos de lo que construimos.
 */
export function VisualWeb() {
  return (
    <div className="relative pb-10 sm:pb-14" aria-hidden="true">
      <div className="border border-borde-tenue bg-carbon shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-1.5 border-b border-borde-tenue px-3 py-2.5">
          <span className="size-2 rounded-full bg-marca/70" />
          <span className="size-2 rounded-full bg-papel/20" />
          <span className="size-2 rounded-full bg-papel/20" />
          <span className="ml-2 h-3.5 flex-1 rounded-sm bg-tinta" />
        </div>

        <div className="p-5 sm:p-7">
          <span className="block h-1.5 w-16 rounded-full bg-marca" />
          <span className="mt-3 block h-5 w-3/5 rounded bg-papel/80" />
          <span className="mt-2 block h-5 w-2/5 rounded bg-marca/80" />
          <div className="mt-4 space-y-1.5">
            <span className="block h-1.5 w-4/5 rounded-full bg-papel/15" />
            <span className="block h-1.5 w-3/5 rounded-full bg-papel/10" />
          </div>
          <span className="mt-5 block h-7 w-32 rounded-sm bg-marca" />

          <div className="mt-7 grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className="block aspect-[4/3] rounded-sm bg-gradient-to-br from-carbon-alto to-carbon"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Ficha de producto, montada sobre la esquina del navegador. */}
      <div className="absolute right-2 -bottom-1 w-40 rounded-[1.2rem] border border-borde-tenue bg-carbon p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.7)] sm:right-6 sm:w-48">
        <div className="rounded-[0.9rem] bg-tinta p-3">
          <div className="aspect-square rounded bg-gradient-to-br from-carbon-alto to-tinta" />
          <p className="mt-2.5 text-[0.6rem] font-bold tracking-[0.12em] text-papel/70 uppercase">
            Playera Veloce
          </p>
          <p className="mt-1 text-lg font-bold text-marca">{pesos(49900)}</p>
          <span className="mt-2 block h-6 rounded-sm bg-marca" />
        </div>
      </div>
    </div>
  );
}
