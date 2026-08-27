"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { ChatAgente } from "@/components/chat/widget";

/**
 * Burbuja de chat en todo el sitio público.
 *
 * Es el mismo agente y el mismo endpoint que el widget de la página de
 * agentes: responde desde el contexto configurado del tenant de la casa, así
 * que aquí vende los servicios de Veloce, no los de una tienda de ejemplo.
 *
 * En /agentes-ia no aparece: ahí el chat ya está incrustado en el hero y dos
 * conversaciones abiertas en la misma pantalla confunden.
 */
export function BurbujaChat() {
  const ruta = usePathname();
  const [abierta, setAbierta] = useState(false);

  // Cerrar con Escape, como cualquier capa que tapa contenido.
  useEffect(() => {
    if (!abierta) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierta(false);
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [abierta]);

  if (ruta === "/agentes-ia") return null;

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3 sm:right-7 sm:bottom-7">
      {abierta && (
        <div className="w-[min(23rem,calc(100vw-2.5rem))] origin-bottom-right animate-entrada shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
          <ChatAgente />
        </div>
      )}

      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        aria-label={abierta ? "Cerrar el chat" : "Abrir el chat con el agente"}
        className="relative flex size-14 items-center justify-center rounded-full bg-marca text-papel shadow-[0_10px_30px_rgba(255,49,49,0.35)] transition-colors hover:bg-marca-oscuro"
      >
        {abierta ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <>
            <MessageCircle className="size-6" aria-hidden="true" />
            {/* Punto que indica que hay alguien contestando. */}
            <span className="absolute top-1 right-1 flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-papel opacity-70" />
              <span className="relative inline-flex size-3 rounded-full bg-papel" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
