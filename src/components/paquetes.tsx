import { Check } from "lucide-react";
import { paquetes, loQueCompran, notaCostosExternos, type Paquete } from "@/lib/site";
import { BotonAgendar, BotonWhatsapp } from "@/components/acciones";
import { cn } from "@/lib/utils";

export function Paquetes() {
  return (
    <section id="paquetes" className="scroll-mt-20 bg-tinta py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="etiqueta">Los paquetes</p>
        <h2 className="titular mt-4 max-w-3xl text-titulo text-papel">
          Empieza pequeño. Automatiza sólo lo que ya esté <span className="text-marca">probado</span>.
        </h2>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {paquetes.map((p) => (
            <TarjetaPaquete key={p.id} paquete={p} />
          ))}
        </div>

        <p className="mt-10 max-w-3xl text-sm text-papel/70">
          <span className="font-bold text-papel">Lo que compran:</span>{" "}
          {loQueCompran.toLowerCase()}
        </p>
        <p className="mt-3 max-w-3xl text-xs text-papel/45">
          <span className="font-bold text-papel/70">Importante:</span> {notaCostosExternos}
        </p>
      </div>
    </section>
  );
}

function TarjetaPaquete({ paquete }: { paquete: Paquete }) {
  return (
    <article
      className={cn(
        "flex flex-col border bg-carbon",
        paquete.destacado ? "border-marca" : "border-borde-tenue",
      )}
    >
      {paquete.destacado && (
        <p className="bg-marca px-6 py-2 text-center text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-papel">
          El más contratado
        </p>
      )}

      <div className="flex flex-1 flex-col p-7">
        <p className="etiqueta">Paquete {paquete.orden}</p>
        <h3 className="titular mt-3 text-2xl text-papel">{paquete.nombre}</h3>
        <p className="mt-3 text-sm text-papel/55">{paquete.gancho}</p>

        <div className="mt-7 border-y border-borde-tenue py-6">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-papel/45">
            Implementación
          </p>
          <p className="titular text-3xl text-marca">{paquete.implementacion}</p>
          <p className="mt-4 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-papel/45">
            Mensualidad
          </p>
          <p className="titular text-3xl text-papel">{paquete.mensualidad}</p>
        </div>

        <h4 className="mt-7 text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-papel/70">
          Qué resuelve
        </h4>
        <ul className="mt-4 space-y-2.5 text-sm">
          {paquete.resuelve.map((item) => (
            <li key={item} className="flex gap-2.5 text-papel/80">
              <Check className="mt-0.5 size-4 shrink-0 text-marca" strokeWidth={3} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <h4 className="mt-7 text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-papel/70">
          Ideal para
        </h4>
        <p className="mt-2 text-sm text-papel/55">{paquete.idealPara}</p>

        <div className="mt-7 border-l-2 border-marca bg-tinta p-4">
          <h4 className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-marca">
            Nota operativa
          </h4>
          <p className="mt-1.5 text-xs text-papel/60">{paquete.notaOperativa}</p>
        </div>

        {/* Los paquetes de ticket alto se venden en llamada; los demás por WhatsApp. */}
        <div className="mt-auto pt-7">
          {paquete.ticketAlto ? (
            <BotonAgendar variante="solido" className="w-full">
              Agenda una llamada
            </BotonAgendar>
          ) : (
            <BotonWhatsapp
              variante="claro"
              className="w-full"
              mensaje={`Hola, me interesa ${paquete.nombre}.`}
            >
              Me interesa este plan
            </BotonWhatsapp>
          )}
        </div>
      </div>
    </article>
  );
}
