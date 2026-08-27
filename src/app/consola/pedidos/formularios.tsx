"use client";

import { useActionState } from "react";
import { cambiarEstadoPedido, type EstadoAccion } from "@/lib/acciones/consola";

const inicial: EstadoAccion = {};

/**
 * PAGADO no está en la lista a propósito: ese estado lo pone el webhook de
 * Mercado Pago. La acción también lo rechaza, por si alguien manipula el DOM.
 */
const ESTADOS = ["PENDIENTE", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;

export function CambiarEstado({ pedidoId, estado }: { pedidoId: string; estado: string }) {
  const [resultado, accion, pendiente] = useActionState(cambiarEstadoPedido, inicial);

  return (
    <form action={accion} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="pedidoId" value={pedidoId} />
      <label className="sr-only" htmlFor={`estado-${pedidoId}`}>
        Estado del pedido
      </label>
      <select
        id={`estado-${pedidoId}`}
        name="estado"
        defaultValue={estado === "PAGADO" ? "ENVIADO" : estado}
        className="border border-borde bg-papel px-3 py-2 text-xs"
      >
        {ESTADOS.map((e) => (
          <option key={e} value={e}>
            {e.charAt(0) + e.slice(1).toLowerCase()}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={pendiente}
        className="border border-tinta px-3 py-2 text-[0.65rem] font-bold uppercase tracking-[0.1em] hover:bg-tinta hover:text-papel disabled:opacity-50"
      >
        {pendiente ? "…" : "Cambiar"}
      </button>
      {(resultado.ok || resultado.error) && (
        <span className={`text-xs ${resultado.error ? "text-marca-oscuro" : "text-apagado"}`}>
          {resultado.error ?? resultado.ok}
        </span>
      )}
    </form>
  );
}
