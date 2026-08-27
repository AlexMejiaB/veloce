"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { agencia, servicios, urlWhatsapp } from "@/lib/site";

const campo =
  "w-full border border-borde-tenue bg-carbon px-4 py-3.5 text-sm text-papel placeholder:text-papel/35 focus:border-marca focus:outline-none";

/**
 * Recuadro 10 del mockup. No hay backend: el formulario redacta el mensaje y
 * abre WhatsApp, que es el canal donde el equipo ya contesta. Así no queda un
 * buzón que nadie mira.
 */
/**
 * `servicioInicial` lo pasan las páginas de servicio: quien llega desde
 * "Campañas pagadas" encuentra el formulario ya apuntando ahí.
 */
export function Contacto({ servicioInicial = "" }: { servicioInicial?: string }) {
  const [titulo1, titulo2] = agencia.contacto.titulo;
  const [servicio, setServicio] = useState(servicioInicial);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const nombreServicio =
      servicios.find((s) => s.id === datos.get("servicio"))?.titulo.join(" ") ?? "General";

    const mensaje = [
      `Hola Veloce, soy ${datos.get("nombre")}.`,
      `Me interesa: ${nombreServicio}.`,
      datos.get("empresa") ? `Empresa: ${datos.get("empresa")}.` : "",
      datos.get("correo") ? `Correo: ${datos.get("correo")}.` : "",
      "",
      String(datos.get("proyecto") ?? ""),
    ]
      .filter(Boolean)
      .join("\n");

    window.open(urlWhatsapp(mensaje), "_blank", "noopener,noreferrer");
  }

  return (
    <section id="contacto" className="scroll-mt-20 bg-tinta py-24">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:px-12">
        <div>
          <h2 className="titular text-titulo text-papel">
            {titulo1}
            <br />
            <span className="text-marca">{titulo2}</span>
          </h2>
          <p className="mt-6 max-w-sm text-base text-papel/65">{agencia.contacto.cuerpo}</p>

          <ul className="mt-12 space-y-5">
            <li className="flex items-center gap-4 text-sm text-papel/80">
              <Phone className="size-4 shrink-0 text-marca" aria-hidden="true" />
              <a href={`tel:${agencia.contacto.telefono.replace(/\s/g, "")}`} className="hover:text-marca">
                {agencia.contacto.telefono}
              </a>
            </li>
            <li className="flex items-center gap-4 text-sm text-papel/80">
              <Mail className="size-4 shrink-0 text-marca" aria-hidden="true" />
              <a href={`mailto:${agencia.contacto.correo}`} className="hover:text-marca">
                {agencia.contacto.correo}
              </a>
            </li>
            <li className="flex items-center gap-4 text-sm text-papel/80">
              <MapPin className="size-4 shrink-0 text-marca" aria-hidden="true" />
              {agencia.contacto.ciudad}
            </li>
          </ul>
        </div>

        <form onSubmit={enviar} className="space-y-3">
          <label className="sr-only" htmlFor="nombre">
            Nombre
          </label>
          <input id="nombre" name="nombre" required placeholder="Nombre" className={campo} />

          <label className="sr-only" htmlFor="correo">
            Correo electrónico
          </label>
          <input
            id="correo"
            name="correo"
            type="email"
            placeholder="Correo electrónico"
            className={campo}
          />

          <label className="sr-only" htmlFor="empresa">
            Empresa
          </label>
          <input id="empresa" name="empresa" placeholder="Empresa" className={campo} />

          <label className="sr-only" htmlFor="servicio">
            Servicio de interés
          </label>
          <select
            id="servicio"
            name="servicio"
            value={servicio}
            onChange={(e) => setServicio(e.target.value)}
            className={campo}
          >
            <option value="">¿Qué te interesa?</option>
            {servicios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo.join(" ")}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="proyecto">
            Cuéntanos tu proyecto
          </label>
          <textarea
            id="proyecto"
            name="proyecto"
            rows={5}
            required
            placeholder="Cuéntanos tu proyecto..."
            className={campo}
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 bg-marca px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
          >
            <Send className="size-4" aria-hidden="true" />
            Enviar mensaje
          </button>
          <p className="text-center text-[0.7rem] text-papel/40">
            Se abre WhatsApp con tu mensaje listo para enviar.
          </p>
        </form>
      </div>
    </section>
  );
}
