import Link from "next/link";
import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { env } from "@/lib/env";
import { pesos } from "@/lib/tienda-merch/consultas";

export default async function ResumenConsola() {
  await exigirPermiso("tienda");

  const tenant = await db.tenant.findUnique({
    where: { slug: env().TENANT_SITIO },
    select: { id: true },
  });
  if (!tenant) {
    return (
      <p className="border border-marca bg-marca-suave p-5 text-sm">
        Falta el tenant de la casa. Corre <code className="font-bold">pnpm db:seed:veloce</code>.
      </p>
    );
  }

  const [playeras, activas, pendientes, pagados, ingresos, sinStock] = await Promise.all([
    db.playera.count({ where: { tenantId: tenant.id } }),
    db.playera.count({ where: { tenantId: tenant.id, activo: true } }),
    db.pedidoMerch.count({ where: { tenantId: tenant.id, estado: "PENDIENTE" } }),
    db.pedidoMerch.count({ where: { tenantId: tenant.id, estado: { in: ["PAGADO", "ENVIADO", "ENTREGADO"] } } }),
    db.pedidoMerch.aggregate({
      where: { tenantId: tenant.id, estado: { in: ["PAGADO", "ENVIADO", "ENTREGADO"] } },
      _sum: { totalCentavos: true },
    }),
    db.variantePlayera.count({ where: { playera: { tenantId: tenant.id, activo: true }, stock: 0 } }),
  ]);

  const tarjetas = [
    { titulo: "Playeras", valor: `${activas} de ${playeras}`, pie: "activas en la tienda" },
    { titulo: "Pedidos pagados", valor: String(pagados), pie: "confirmados por webhook" },
    { titulo: "Pendientes de pago", valor: String(pendientes), pie: "aún sin confirmar" },
    { titulo: "Vendido", valor: pesos(ingresos._sum.totalCentavos ?? 0), pie: "pedidos confirmados" },
  ];

  return (
    <div>
      <h1 className="titular text-3xl">Resumen</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <div key={t.titulo} className="border-t-2 border-tinta bg-papel p-5">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-apagado">
              {t.titulo}
            </p>
            <p className="titular mt-2 text-3xl">{t.valor}</p>
            <p className="mt-1 text-xs text-apagado">{t.pie}</p>
          </div>
        ))}
      </div>

      {sinStock > 0 && (
        <p className="mt-8 border-l-2 border-marca bg-papel p-5 text-sm">
          Hay <span className="font-bold">{sinStock}</span> tallas agotadas en playeras publicadas.{" "}
          <Link href="/consola/playeras" className="font-bold text-marca hover:underline">
            Ajustar stock
          </Link>
        </p>
      )}
    </div>
  );
}
