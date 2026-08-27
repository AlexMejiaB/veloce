/**
 * Línea de tiempo de edición y piezas de diseño, del recuadro 6 del mockup.
 * Todo son cajas y degradados: no hay imagen que mantener.
 */
export function VisualDiseno() {
  const piezas = [
    { titulo: "Identidad", tono: "from-carbon-alto to-carbon" },
    { titulo: "Campaña", tono: "from-marca to-marca-oscuro" },
    { titulo: "Motion", tono: "from-carbon-alto to-carbon" },
  ];

  const pistas = [
    { etiqueta: "V1", bloques: [18, 34, 22] },
    { etiqueta: "V2", bloques: [26, 16, 30] },
    { etiqueta: "A1", bloques: [40, 28] },
  ];

  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="grid grid-cols-3 gap-3">
        {piezas.map((p) => (
          <div key={p.titulo} className="border border-borde-tenue bg-carbon p-2.5">
            <div className={`aspect-[4/5] rounded-sm bg-gradient-to-br ${p.tono}`} />
            <p className="mt-2 text-[0.6rem] font-bold tracking-[0.14em] text-papel/50 uppercase">
              {p.titulo}
            </p>
          </div>
        ))}
      </div>

      <div className="relative border border-borde-tenue bg-carbon p-4">
        <div className="flex items-center justify-between">
          <p className="text-[0.6rem] font-bold tracking-[0.14em] text-papel/45 uppercase">
            Línea de tiempo
          </p>
          <p className="text-[0.6rem] font-semibold text-papel/35">00:24 / 01:10</p>
        </div>

        <div className="mt-3 space-y-2">
          {pistas.map((pista) => (
            <div key={pista.etiqueta} className="flex items-center gap-2.5">
              <span className="w-5 shrink-0 text-[0.6rem] font-bold text-papel/35">
                {pista.etiqueta}
              </span>
              <div className="flex h-5 flex-1 items-center gap-1">
                {pista.bloques.map((ancho, i) => (
                  <span
                    key={i}
                    style={{ width: `${ancho}%` }}
                    className={`h-full rounded-sm ${
                      pista.etiqueta === "A1" ? "bg-papel/[0.08]" : "bg-marca/25"
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Cabezal de reproducción. */}
        <span className="absolute top-11 bottom-4 left-[38%] w-px bg-marca">
          <span className="absolute -top-1 -left-[3px] size-[7px] rotate-45 bg-marca" />
        </span>
      </div>
    </div>
  );
}
