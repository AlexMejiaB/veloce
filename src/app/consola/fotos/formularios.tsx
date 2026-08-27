"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Trash2, Upload } from "lucide-react";
import { borrarFotoSitio, subirFotoSitio, type EstadoAccion } from "@/lib/acciones/consola";

const inicial: EstadoAccion = {};

export function SubirFoto({ secciones }: { secciones: string[] }) {
  const [estado, accion, pendiente] = useActionState(subirFotoSitio, inicial);

  return (
    <form action={accion} className="border border-borde bg-papel p-6">
      <h2 className="titular text-xl">Subir foto</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3 sm:items-end">
        <div>
          <label
            htmlFor="seccion"
            className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado"
          >
            Sección
          </label>
          <input
            id="seccion"
            name="seccion"
            list="secciones"
            defaultValue="portafolio"
            className="mt-1 w-full border border-borde bg-papel px-4 py-2.5 text-sm"
          />
          <datalist id="secciones">
            {secciones.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <div>
          <label
            htmlFor="titulo"
            className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado"
          >
            Título
          </label>
          <input
            id="titulo"
            name="titulo"
            placeholder="Marca o proyecto"
            className="mt-1 w-full border border-borde bg-papel px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="archivo"
            className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado"
          >
            Imagen
          </label>
          <input
            id="archivo"
            type="file"
            name="archivo"
            accept="image/webp,image/jpeg,image/png,image/avif"
            required
            className="mt-1 w-full text-xs file:mr-2 file:border file:border-borde file:bg-papel file:px-3 file:py-2 file:text-xs"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={pendiente}
        className="mt-5 inline-flex items-center gap-2 bg-marca px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-papel hover:bg-marca-oscuro disabled:opacity-50"
      >
        <Upload className="size-3.5" aria-hidden="true" />
        {pendiente ? "Subiendo…" : "Subir"}
      </button>
      <p className="mt-2 text-xs text-apagado">Máximo 4 MB. WebP, JPG, PNG o AVIF.</p>
      {(estado.ok || estado.error) && (
        <p className={`mt-2 text-xs font-semibold ${estado.error ? "text-marca-oscuro" : "text-apagado"}`}>
          {estado.error ?? estado.ok}
        </p>
      )}
    </form>
  );
}

export function Galeria({
  fotos,
}: {
  fotos: { id: string; titulo: string | null; seccion: string }[];
}) {
  const [estado, borrar] = useActionState(borrarFotoSitio, inicial);

  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {fotos.map((f) => (
          <li key={f.id} className="relative">
            <Image
              src={`/api/imagen/sitio/${f.id}`}
              alt={f.titulo ?? ""}
              width={220}
              height={160}
              className="h-40 w-full border border-borde object-cover"
            />
            <p className="mt-1.5 truncate text-xs">{f.titulo ?? "Sin título"}</p>
            <p className="text-[0.65rem] uppercase tracking-[0.12em] text-apagado">{f.seccion}</p>
            <form action={borrar}>
              <input type="hidden" name="imagenId" value={f.id} />
              <button
                type="submit"
                aria-label="Eliminar foto"
                className="absolute top-2 right-2 bg-marca p-1.5 text-papel hover:bg-marca-oscuro"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </form>
          </li>
        ))}
      </ul>
      {estado.error && <p className="mt-3 text-xs font-semibold text-marca-oscuro">{estado.error}</p>}
    </div>
  );
}
