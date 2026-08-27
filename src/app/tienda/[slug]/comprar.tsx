"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import { iniciarCompra, type ResultadoCompra } from "@/lib/acciones/tienda";
import { cn } from "@/lib/utils";

const campo =
  "w-full border border-borde-tenue bg-tinta px-4 py-3 text-sm text-papel placeholder:text-papel/35 focus:border-marca focus:outline-none";

type Variante = { talla: string; stock: number };

/**
 * Formulario de compra. No toca datos de tarjeta: manda al comprador a
 * Mercado Pago, que es donde se teclean.
 */
export function Comprar({
  slug,
  variantes,
}: {
  slug: string;
  variantes: Variante[];
}) {
  const disponibles = variantes.filter((v) => v.stock > 0);
  const [talla, setTalla] = useState(disponibles[0]?.talla ?? "");
  const [estado, accion, pendiente] = useActionState<ResultadoCompra | null, FormData>(
    iniciarCompra,
    null,
  );

  // Con la preferencia creada, el cobro ocurre en Mercado Pago.
  useEffect(() => {
    if (estado?.ok) window.location.href = estado.url;
  }, [estado]);

  if (disponibles.length === 0) {
    return (
      <p className="border border-borde-tenue bg-carbon p-5 text-sm text-papel/60">
        Esta playera está agotada en todas las tallas.
      </p>
    );
  }

  return (
    <form action={accion} className="space-y-5">
      <input type="hidden" name="playeraSlug" value={slug} />
      <input type="hidden" name="talla" value={talla} />

      <fieldset>
        <legend className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/60">
          Talla
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {variantes.map((v) => {
            const agotada = v.stock <= 0;
            return (
              <button
                key={v.talla}
                type="button"
                disabled={agotada}
                onClick={() => setTalla(v.talla)}
                aria-pressed={talla === v.talla}
                className={cn(
                  "min-w-14 border px-4 py-2.5 text-sm font-bold transition-colors",
                  talla === v.talla
                    ? "border-marca bg-marca text-papel"
                    : "border-borde-tenue text-papel/70 hover:border-papel/40",
                  agotada && "cursor-not-allowed line-through opacity-35 hover:border-borde-tenue",
                )}
              >
                {v.talla}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="cantidad"
          className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/60"
        >
          Cantidad
        </label>
        <input
          id="cantidad"
          name="cantidad"
          type="number"
          min={1}
          max={5}
          defaultValue={1}
          className={cn(campo, "mt-3 w-28")}
        />
      </div>

      <div className="space-y-2.5 border-t border-borde-tenue pt-5">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/60">
          Tus datos
        </p>
        <input name="nombre" required placeholder="Nombre completo" className={campo} />
        <input name="correo" type="email" required placeholder="Correo electrónico" className={campo} />
        <input name="telefono" required inputMode="tel" placeholder="WhatsApp a 10 dígitos" className={campo} />
      </div>

      <div className="space-y-2.5 border-t border-borde-tenue pt-5">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/60">
          Envío
        </p>
        <input name="calle" required placeholder="Calle y número" className={campo} />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input name="colonia" placeholder="Colonia" className={campo} />
          <input name="cp" required inputMode="numeric" placeholder="Código postal" className={campo} />
          <input name="ciudad" required placeholder="Ciudad" className={campo} />
          <input name="estadoEnvio" required placeholder="Estado" className={campo} />
        </div>
        <input name="referencias" placeholder="Referencias (opcional)" className={campo} />
      </div>

      {estado && !estado.ok && (
        <p className="border border-marca/60 bg-marca/10 px-4 py-3 text-sm text-marca">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pendiente || !talla}
        className="inline-flex w-full items-center justify-center gap-2 bg-marca px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro disabled:opacity-50"
      >
        {pendiente ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Abriendo el pago…
          </>
        ) : (
          <>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Comprar
          </>
        )}
      </button>
      <p className="text-center text-[0.7rem] text-papel/40">
        El pago se hace en Mercado Pago. Tarjeta, OXXO o transferencia.
      </p>
    </form>
  );
}
