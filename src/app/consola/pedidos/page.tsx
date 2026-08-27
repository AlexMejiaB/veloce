import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { env } from "@/lib/env";
import { pesos } from "@/lib/tienda-merch/consultas";
import { CambiarEstado } from "./formularios";

const COLOR: Record<string, string> = {
  PENDIENTE: "text-apagado",
  PAGADO: "text-marca",
  ENVIADO: "text-tinta",
  ENTREGADO: "text-tinta",
  CANCELADO: "text-apagado line-through",
};

export default async function PedidosConsola() {
  await exigirPermiso("tienda");

  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!tenant) return <p className="text-sm">Falta el tenant de la casa.</p>;

  const pedidos = await db.pedidoMerch.findMany({
    where: { tenantId: tenant.id },
    orderBy: { creadoEn: "desc" },
    take: 100,
    select: {
      id: true,
      numero: true,
      nombre: true,
      correo: true,
      telefono: true,
      calle: true,
      colonia: true,
      ciudad: true,
      estadoEnvio: true,
      cp: true,
      referencias: true,
      totalCentavos: true,
      estado: true,
      creadoEn: true,
      pagadoEn: true,
      items: { select: { nombreProducto: true, talla: true, cantidad: true } },
    },
  });

  return (
    <div>
      <h1 className="titular text-3xl">Pedidos</h1>
      <p className="mt-2 text-sm text-apagado">
        Un pedido pasa a <span className="font-bold">Pagado</span> sólo cuando llega el webhook de
        Mercado Pago. Los pendientes no se surten.
      </p>

      {pedidos.length === 0 ? (
        <p className="mt-10 text-sm text-apagado">Todavía no hay pedidos.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {pedidos.map((p) => (
            <li key={p.id} className="border border-borde bg-papel p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="titular text-xl">#{p.numero}</p>
                  <p className="mt-1 text-xs text-apagado">
                    {p.creadoEn.toLocaleString("es-MX")}
                    {p.pagadoEn && ` · pagado ${p.pagadoEn.toLocaleString("es-MX")}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="titular text-2xl">{pesos(p.totalCentavos)}</p>
                  <p className={`text-[0.65rem] font-bold uppercase tracking-[0.14em] ${COLOR[p.estado]}`}>
                    {p.estado}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 border-t border-borde pt-5 sm:grid-cols-3">
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                    Comprador
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">{p.nombre}</p>
                  <p className="text-xs text-apagado">{p.correo}</p>
                  <p className="text-xs text-apagado">{p.telefono}</p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                    Envío
                  </p>
                  <p className="mt-1.5 text-xs">
                    {p.calle}
                    {p.colonia && `, ${p.colonia}`}
                    <br />
                    {p.ciudad}, {p.estadoEnvio}, CP {p.cp}
                    {p.referencias && (
                      <>
                        <br />
                        <span className="text-apagado">{p.referencias}</span>
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
                    Piezas
                  </p>
                  <ul className="mt-1.5 text-xs">
                    {p.items.map((i, n) => (
                      <li key={n}>
                        {i.cantidad} × {i.nombreProducto} · talla {i.talla}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 border-t border-borde pt-5">
                <CambiarEstado pedidoId={p.id} estado={p.estado} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
