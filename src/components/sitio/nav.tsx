"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logotipo } from "@/components/marca";

const ENLACES = [
  { href: "/#inicio", texto: "Inicio" },
  { href: "/#servicios", texto: "Servicios" },
  { href: "/#portafolio", texto: "Portafolio" },
  { href: "/#sobre", texto: "Sobre Veloce" },
  { href: "/#contacto", texto: "Contacto" },
] as const;

/**
 * Barra roja fija. El logotipo se invierte a negro y el resto del texto va en
 * blanco: es la combinación de la página "uso de logo" del manual de marca.
 *
 * Al hacer scroll sólo gana una sombra; el color no cambia, para que la barra
 * sea siempre el mismo objeto y no aparezca y desaparezca sobre el video.
 */
export function Nav({ activo }: { activo?: string }) {
  const [desplazada, setDesplazada] = useState(false);
  const [abierta, setAbierta] = useState(false);

  useEffect(() => {
    const alDesplazar = () => setDesplazada(window.scrollY > 24);
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  // Con el menú móvil abierto el fondo no debe desplazarse.
  useEffect(() => {
    if (!abierta) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [abierta]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 bg-marca transition-shadow duration-300",
        desplazada && "shadow-[0_2px_20px_rgba(0,0,0,0.45)]",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Veloce Design, inicio">
          <Logotipo tono="sobreRojo" />
        </Link>

        <nav className="hidden items-center gap-9 lg:flex">
          {ENLACES.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className={cn(
                "relative py-1 text-xs font-bold uppercase tracking-[0.16em] text-papel transition-colors hover:text-tinta",
                activo === e.texto && "text-tinta",
              )}
            >
              {e.texto}
              {activo === e.texto && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-tinta" />
              )}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setAbierta((v) => !v)}
          aria-expanded={abierta}
          aria-label={abierta ? "Cerrar menú" : "Abrir menú"}
          className="text-papel transition-colors hover:text-tinta lg:hidden"
        >
          {abierta ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {abierta && (
        <nav className="border-t border-tinta/20 bg-marca lg:hidden">
          <ul className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <a
                  href={e.href}
                  onClick={() => setAbierta(false)}
                  className="block py-3 text-sm font-bold uppercase tracking-[0.16em] text-papel hover:text-tinta"
                >
                  {e.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
