import { Check, Minus } from "lucide-react";
import { PLANES } from "@/lib/planes";
import type { Capacidad } from "@/lib/planes";
import type { Plan } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

/**
 * Qué se automatiza según lo contratado.
 *
 * La tabla se arma desde `src/lib/planes.ts`, que es la fuente de verdad que
 * el propio producto consulta para permitir o negar cada capacidad. Así el
 * argumento de venta y el comportamiento del sistema no pueden separarse: si
 * mañana Operador gana inventario, esta tabla lo dice sola.
 */

/** Lo que todo plan trae. No está en `planes.ts` porque nada lo restringe. */
const BASE = [
  "Mensajes de WhatsApp",
  "Catálogo, precios y políticas configurados",
  "Captura de prospectos",
  "Escalamiento a una persona",
  "Historial y métricas",
];

const ETIQUETAS: Record<Capacidad, string> = {
  instagram: "Mensajes de Instagram",
  conector_tienda: "Conexión con Shopify, WooCommerce o Tiendanube",
  estatus_pedido: "Estatus de pedido desde la tienda real",
  lineas: "Líneas de marca con tono propio",
  aprobaciones: "Acciones operativas con aprobación humana",
  guias: "Generación de guías de envío",
  inventario: "Control de inventario",
  compras: "Órdenes de compra a proveedores",
  facturacion: "Facturación CFDI 4.0",
};

const ORDEN: Plan[] = ["RESPONDE", "OPERADOR", "AUTOPILOT"];

export function Capacidades() {
  const capacidades = Object.keys(ETIQUETAS) as Capacidad[];

  return (
    <section className="bg-papel py-24 text-tinta">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="etiqueta">Según lo que contrates</p>
        <h2 className="titular mt-4 max-w-3xl text-titulo">
          Se automatiza lo que <span className="text-marca">contrataste</span>. Ni más ni menos.
        </h2>
        <p className="mt-6 max-w-2xl text-base text-apagado">
          El chat entra desde el primer plan. Inventario, guías y facturación se habilitan sólo
          cuando el negocio está listo y el plan las incluye.
        </p>

        <div className="mt-14 overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead>
              <tr>
                <th className="w-1/2 border-b-2 border-tinta px-4 py-4 text-xs font-extrabold uppercase tracking-[0.12em]">
                  Capacidad
                </th>
                {ORDEN.map((p) => (
                  <th
                    key={p}
                    className="border-b-2 border-tinta px-4 py-4 text-center text-xs font-extrabold uppercase tracking-[0.12em]"
                  >
                    {PLANES[p].nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASE.map((texto) => (
                <Fila key={texto} texto={texto} incluida={() => true} />
              ))}
              {capacidades.map((c) => (
                <Fila
                  key={c}
                  texto={ETIQUETAS[c]}
                  incluida={(plan) => PLANES[plan].capacidades.includes(c)}
                />
              ))}
              <tr>
                <td className="border-b border-borde px-4 py-4 text-sm font-bold">
                  Mensajes incluidos al mes
                </td>
                {ORDEN.map((p) => (
                  <td
                    key={p}
                    className="border-b border-borde px-4 py-4 text-center text-sm font-bold"
                  >
                    {PLANES[p].limiteMensajes === null
                      ? "Sin tope"
                      : PLANES[p].limiteMensajes!.toLocaleString("es-MX")}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Fila({
  texto,
  incluida,
}: {
  texto: string;
  incluida: (plan: Plan) => boolean;
}) {
  return (
    <tr>
      <td className="border-b border-borde px-4 py-3.5 text-sm">{texto}</td>
      {ORDEN.map((p) => {
        const si = incluida(p);
        return (
          <td key={p} className="border-b border-borde px-4 py-3.5 text-center">
            {si ? (
              <Check className="mx-auto size-4 text-marca" strokeWidth={3} aria-label="Incluido" />
            ) : (
              <Minus
                className={cn("mx-auto size-4 text-borde")}
                aria-label="No incluido"
              />
            )}
          </td>
        );
      })}
    </tr>
  );
}
