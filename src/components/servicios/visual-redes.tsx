/**
 * Abanico de teléfonos del recuadro 3 del mockup. Las pantallas se dibujan con
 * CSS, no con capturas: así no dependemos de material que caduca y la pieza
 * pesa cero.
 */
export function VisualRedes() {
  const telefonos = [
    { rotacion: "-8deg", desplazamiento: "translateY(18px)", z: "z-10" },
    { rotacion: "0deg", desplazamiento: "translateY(0)", z: "z-20" },
    { rotacion: "8deg", desplazamiento: "translateY(18px)", z: "z-10" },
  ];

  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5" aria-hidden="true">
      {telefonos.map((t, i) => (
        <div
          key={i}
          className={`${t.z} w-28 shrink-0 rounded-[1.4rem] border border-borde-tenue bg-carbon p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:w-36`}
          style={{ transform: `rotate(${t.rotacion}) ${t.desplazamiento}` }}
        >
          <div className="rounded-[1.1rem] bg-tinta p-2.5">
            <div className="mx-auto h-1 w-8 rounded-full bg-papel/20" />

            <div className="mt-3 flex items-center gap-1.5">
              <span className="size-4 rounded-full bg-marca/80" />
              <span className="h-1.5 w-10 rounded-full bg-papel/25" />
            </div>

            {/* La pieza central de cada feed: una en rojo, las otras neutras. */}
            <div
              className={`mt-2.5 aspect-square rounded ${
                i === 1
                  ? "bg-gradient-to-br from-marca to-marca-oscuro"
                  : "bg-gradient-to-br from-carbon-alto to-carbon"
              }`}
            />

            <div className="mt-2 space-y-1">
              <span className="block h-1 w-full rounded-full bg-papel/15" />
              <span className="block h-1 w-3/4 rounded-full bg-papel/10" />
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-1">
              {[0, 1, 2].map((n) => (
                <span key={n} className="aspect-square rounded-sm bg-papel/[0.07]" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
