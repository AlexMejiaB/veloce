import Link from "next/link";
import { agencia, site } from "@/lib/site";
import { Logotipo } from "@/components/marca";
import { BurbujaChat } from "@/components/chat/burbuja";

/**
 * Los iconos de marca salieron de lucide en la v1, así que van dibujados aquí.
 * Son cuatro trazos simples; no vale la pena una dependencia por esto.
 */
const REDES: Record<string, string> = {
  Instagram:
    "M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.3 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.3-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 5.4a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 7.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Zm5.6-7.4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  TikTok:
    "M16.6 5.8a4.8 4.8 0 0 1-1.1-2.8h-2.9v11.6a2.4 2.4 0 1 1-1.9-2.4V9.2a5.3 5.3 0 1 0 4.8 5.3V9.1a7.7 7.7 0 0 0 4.2 1.3V7.5a4.8 4.8 0 0 1-3.1-1.7Z",
  YouTube:
    "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12c0 1.6.1 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z",
  LinkedIn:
    "M6.9 8.2H3.6V21h3.3V8.2ZM5.2 3a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9ZM20.4 13.6c0-3.4-1.8-5-4.2-5-1.9 0-2.8 1.1-3.3 1.8V8.8H9.6c0 .9 0 12.2 0 12.2h3.3v-7c0-.4 0-.7.1-1 .3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.7V21h3.4v-7.4Z",
};

export function Pie() {
  return (
    <footer className="border-t border-borde-tenue bg-tinta">
      <BurbujaChat />
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
          <Logotipo tono="oscuro" />
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-papel/70">
            Tu éxito es <span className="text-marca">nuestro negocio.</span>
          </p>
        </div>

        <nav className="flex items-center gap-3">
          <span className="mr-2 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-papel/45">
            Síguenos
          </span>
          {agencia.contacto.redes.map((r) => (
            <a
              key={r.nombre}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={r.nombre}
              className="text-papel/60 transition-colors hover:text-marca"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d={REDES[r.nombre]} />
              </svg>
            </a>
          ))}
        </nav>
      </div>

      <div className="border-t border-borde-tenue">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-[0.65rem] uppercase tracking-[0.14em] text-papel/35 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p>
            © {new Date().getFullYear()} {site.marca} {site.marcaSufijo}. Todos los derechos
            reservados.
          </p>
          <p className="flex gap-5">
            <Link href="/agentes-ia" className="hover:text-marca">
              Agentes de IA
            </Link>
            <Link href="/tienda" className="hover:text-marca">
              Tienda
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
