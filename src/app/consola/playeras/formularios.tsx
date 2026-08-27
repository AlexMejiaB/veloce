"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Trash2, Upload } from "lucide-react";
import {
  ajustarStock,
  borrarImagenPlayera,
  guardarPlayera,
  subirImagenPlayera,
  type EstadoAccion,
} from "@/lib/acciones/consola";

const inicial: EstadoAccion = {};
const campo = "w-full border border-borde bg-papel px-4 py-2.5 text-sm";

function Aviso({ estado }: { estado: EstadoAccion }) {
  if (!estado.ok && !estado.error) return null;
  return (
    <p
      className={`mt-2 text-xs font-semibold ${estado.error ? "text-marca-oscuro" : "text-apagado"}`}
    >
      {estado.error ?? estado.ok}
    </p>
  );
}

export function NuevaPlayera() {
  const [estado, accion, pendiente] = useActionState(guardarPlayera, inicial);

  return (
    <form action={accion} className="border border-borde bg-papel p-6">
      <h2 className="titular text-xl">Nueva playera</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <input name="nombre" required placeholder="Nombre" className={campo} />
        <input
          name="precio"
          type="number"
          min={1}
          step="1"
          defaultValue={499}
          required
          placeholder="Precio en pesos"
          className={campo}
        />
        <input name="descripcion" placeholder="Descripción" className={`${campo} sm:col-span-2`} />
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" name="activo" defaultChecked className="size-4 accent-[#ff3131]" />
        Publicar en la tienda
      </label>
      <button
        type="submit"
        disabled={pendiente}
        className="mt-5 bg-marca px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-papel hover:bg-marca-oscuro disabled:opacity-50"
      >
        {pendiente ? "Guardando…" : "Crear"}
      </button>
      <p className="mt-2 text-xs text-apagado">
        Nace con las cinco tallas en cero. Súbele stock antes de publicarla.
      </p>
      <Aviso estado={estado} />
    </form>
  );
}

export function EditarPlayera({
  playera,
}: {
  playera: {
    id: string;
    nombre: string;
    descripcion: string | null;
    precioCentavos: number;
    activo: boolean;
    orden: number;
  };
}) {
  const [estado, accion, pendiente] = useActionState(guardarPlayera, inicial);

  return (
    <form action={accion} className="grid gap-3 sm:grid-cols-[1fr_7rem_5rem_auto] sm:items-end">
      <input type="hidden" name="id" value={playera.id} />
      <div>
        <label className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado">
          Nombre
        </label>
        <input name="nombre" defaultValue={playera.nombre} required className={`${campo} mt-1`} />
      </div>
      <div>
        <label className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado">
          Precio
        </label>
        <input
          name="precio"
          type="number"
          min={1}
          step="1"
          defaultValue={playera.precioCentavos / 100}
          required
          className={`${campo} mt-1`}
        />
      </div>
      <div>
        <label className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-apagado">
          Orden
        </label>
        <input
          name="orden"
          type="number"
          min={0}
          defaultValue={playera.orden}
          className={`${campo} mt-1`}
        />
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs whitespace-nowrap">
          <input
            type="checkbox"
            name="activo"
            defaultChecked={playera.activo}
            className="size-4 accent-[#ff3131]"
          />
          Activa
        </label>
        <button
          type="submit"
          disabled={pendiente}
          className="border border-tinta px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] hover:bg-tinta hover:text-papel disabled:opacity-50"
        >
          Guardar
        </button>
      </div>
      <input
        name="descripcion"
        defaultValue={playera.descripcion ?? ""}
        placeholder="Descripción"
        className={`${campo} sm:col-span-4`}
      />
      <div className="sm:col-span-4">
        <Aviso estado={estado} />
      </div>
    </form>
  );
}

export function Stock({
  playeraId,
  variantes,
}: {
  playeraId: string;
  variantes: { talla: string; stock: number }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {variantes.map((v) => (
        <FormularioStock key={v.talla} playeraId={playeraId} talla={v.talla} stock={v.stock} />
      ))}
    </div>
  );
}

function FormularioStock({
  playeraId,
  talla,
  stock,
}: {
  playeraId: string;
  talla: string;
  stock: number;
}) {
  const [estado, accion, pendiente] = useActionState(ajustarStock, inicial);

  return (
    <form action={accion} className="flex items-center gap-1.5">
      <input type="hidden" name="playeraId" value={playeraId} />
      <input type="hidden" name="talla" value={talla} />
      <label className="text-[0.65rem] font-bold text-apagado" htmlFor={`stock-${playeraId}-${talla}`}>
        {talla}
      </label>
      <input
        id={`stock-${playeraId}-${talla}`}
        name="stock"
        type="number"
        min={0}
        defaultValue={stock}
        className={`w-16 border px-2 py-1.5 text-sm ${
          estado.error ? "border-marca" : stock === 0 ? "border-marca/50 bg-marca-suave" : "border-borde"
        }`}
      />
      <button
        type="submit"
        disabled={pendiente}
        className="border border-borde px-2 py-1.5 text-[0.65rem] font-bold uppercase hover:border-tinta disabled:opacity-50"
      >
        ok
      </button>
    </form>
  );
}

export function Imagenes({
  playeraId,
  imagenes,
}: {
  playeraId: string;
  imagenes: { id: string; alt: string | null }[];
}) {
  const [subida, subir, subiendo] = useActionState(subirImagenPlayera, inicial);
  const [borrado, borrar] = useActionState(borrarImagenPlayera, inicial);

  return (
    <div>
      <div className="flex flex-wrap items-start gap-3">
        {imagenes.map((img) => (
          <div key={img.id} className="relative">
            <Image
              src={`/api/imagen/playera/${img.id}`}
              alt={img.alt ?? ""}
              width={72}
              height={90}
              className="h-[90px] w-[72px] border border-borde object-cover"
            />
            <form action={borrar}>
              <input type="hidden" name="imagenId" value={img.id} />
              <button
                type="submit"
                aria-label="Eliminar imagen"
                className="absolute -top-2 -right-2 bg-marca p-1 text-papel hover:bg-marca-oscuro"
              >
                <Trash2 className="size-3" aria-hidden="true" />
              </button>
            </form>
          </div>
        ))}

        <form action={subir} className="flex items-center gap-2">
          <input type="hidden" name="playeraId" value={playeraId} />
          <input
            type="file"
            name="archivo"
            accept="image/webp,image/jpeg,image/png,image/avif"
            required
            className="w-52 text-xs file:mr-2 file:border file:border-borde file:bg-papel file:px-3 file:py-1.5 file:text-xs"
          />
          <button
            type="submit"
            disabled={subiendo}
            className="inline-flex items-center gap-1.5 border border-tinta px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.1em] hover:bg-tinta hover:text-papel disabled:opacity-50"
          >
            <Upload className="size-3" aria-hidden="true" />
            {subiendo ? "Subiendo…" : "Subir"}
          </button>
        </form>
      </div>
      <Aviso estado={subida.error || subida.ok ? subida : borrado} />
    </div>
  );
}
