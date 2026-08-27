"use client";

import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  FileText,
  Headset,
  Loader2,
  Package,
  Send,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * El widget del recuadro 8 del mockup, hablando con el agente real.
 *
 * Antes de abrir el hilo se piden nombre y WhatsApp: así el prospecto queda
 * capturado desde el primer mensaje y el endpoint público no queda expuesto a
 * cualquiera que pase por la página.
 */

type Mensaje = { de: "visitante" | "agente"; texto: string; escalado?: boolean };

const ATAJOS: { icono: LucideIcon; etiqueta: string; pregunta: string }[] = [
  {
    icono: Headset,
    etiqueta: "Atención al cliente 24/7",
    pregunta: "¿Cómo funciona la atención al cliente 24/7?",
  },
  {
    icono: Package,
    etiqueta: "Estado de mi pedido",
    pregunta: "¿El agente puede decirle a mi cliente dónde va su pedido?",
  },
  {
    icono: FileText,
    etiqueta: "Solicitar una cotización",
    pregunta: "Quiero una cotización para mi tienda.",
  },
  {
    icono: BarChart3,
    etiqueta: "Reportes y análisis",
    pregunta: "¿Qué reportes entrega el agente cada mes?",
  },
];

export function ChatAgente() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hilo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    hilo.current?.scrollTo({ top: hilo.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, enviando]);

  async function preguntar(pregunta: string) {
    if (!pregunta.trim() || enviando) return;
    setError(null);
    setMensajes((m) => [...m, { de: "visitante", texto: pregunta }]);
    setTexto("");
    setEnviando(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, telefono, mensaje: pregunta }),
      });
      const datos = await r.json();
      if (!r.ok) {
        setError(datos.error ?? "No se pudo enviar el mensaje.");
        return;
      }
      setMensajes((m) => [
        ...m,
        { de: "agente", texto: datos.respuesta, escalado: datos.escalado },
      ]);
    } catch {
      setError("No se pudo conectar. Revisa tu conexión e inténtalo otra vez.");
    } finally {
      setEnviando(false);
    }
  }

  function abrir(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAbierto(true);
  }

  return (
    <div className="flex w-full flex-col border border-borde-tenue bg-carbon">
      <div className="flex items-center gap-3 border-b border-borde-tenue px-5 py-4">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-marca opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-marca" />
        </span>
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-papel/70">
          Agente de Veloce · en línea
        </p>
      </div>

      {!abierto ? (
        <div className="p-5">
          <ul className="space-y-2.5">
            {ATAJOS.map((a) => (
              <li
                key={a.etiqueta}
                className="flex items-center gap-3 border border-borde-tenue px-4 py-3 text-sm text-papel/75"
              >
                <a.icono className="size-4 shrink-0 text-marca" aria-hidden="true" />
                {a.etiqueta}
              </li>
            ))}
          </ul>

          <form onSubmit={abrir} className="mt-6 space-y-2.5">
            <p className="text-xs text-papel/50">
              Déjanos tu nombre y WhatsApp y el agente te atiende aquí mismo.
            </p>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              minLength={2}
              placeholder="Tu nombre"
              aria-label="Tu nombre"
              className="w-full border border-borde-tenue bg-tinta px-4 py-3 text-sm text-papel placeholder:text-papel/35 focus:border-marca focus:outline-none"
            />
            <input
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              required
              inputMode="tel"
              pattern="[\d+\s()-]{10,20}"
              placeholder="WhatsApp a 10 dígitos"
              aria-label="Tu WhatsApp"
              className="w-full border border-borde-tenue bg-tinta px-4 py-3 text-sm text-papel placeholder:text-papel/35 focus:border-marca focus:outline-none"
            />
            <button
              type="submit"
              className="w-full bg-marca px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
            >
              Empezar a chatear
            </button>
          </form>
        </div>
      ) : (
        <>
          <div ref={hilo} className="max-h-80 min-h-56 space-y-3 overflow-y-auto p-5">
            {mensajes.length === 0 && (
              <p className="text-sm text-papel/45">
                Hola {nombre.split(" ")[0]}, pregunta lo que quieras sobre los agentes de IA.
              </p>
            )}
            {mensajes.map((m, i) => (
              <p
                key={i}
                className={cn(
                  "max-w-[85%] px-4 py-3 text-sm",
                  m.de === "visitante"
                    ? "ml-auto bg-marca text-papel"
                    : "bg-tinta text-papel/85",
                  m.escalado && "border border-marca/50",
                )}
              >
                {m.texto}
              </p>
            ))}
            {enviando && (
              <p className="flex items-center gap-2 text-sm text-papel/45">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Escribiendo…
              </p>
            )}
            {error && <p className="text-sm text-marca">{error}</p>}
          </div>

          {mensajes.length === 0 && (
            <ul className="flex flex-wrap gap-2 px-5 pb-4">
              {ATAJOS.map((a) => (
                <li key={a.etiqueta}>
                  <button
                    type="button"
                    onClick={() => preguntar(a.pregunta)}
                    className="border border-borde-tenue px-3 py-2 text-xs text-papel/70 transition-colors hover:border-marca hover:text-papel"
                  >
                    {a.etiqueta}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              preguntar(texto);
            }}
            className="flex items-center gap-2 border-t border-borde-tenue p-3"
          >
            <label className="sr-only" htmlFor="mensaje-chat">
              Escribe tu mensaje
            </label>
            <input
              id="mensaje-chat"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={1000}
              placeholder="Escribe tu mensaje..."
              className="flex-1 bg-transparent px-3 py-2 text-sm text-papel placeholder:text-papel/35 focus:outline-none"
            />
            <button
              type="submit"
              disabled={enviando || !texto.trim()}
              aria-label="Enviar"
              className="bg-marca p-2.5 text-papel transition-colors hover:bg-marca-oscuro disabled:opacity-40"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
