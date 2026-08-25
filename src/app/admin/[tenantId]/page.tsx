import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { exigirPermiso } from "@/lib/permisos";
import { PLANES, ETIQUETA_CAPACIDAD, type Capacidad } from "@/lib/planes";
import { consultarUso } from "@/lib/agente/uso";

export const metadata: Metadata = {
  title: "Negocio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Qué falta para que este negocio funcione.
 *
 * Un tenant se da de alta en segundos pero no atiende a nadie hasta que tiene
 * canal, catálogo y políticas. Esta lista existe para que eso se vea de un
 * vistazo en vez de descubrirse cuando un cliente escribe y nadie contesta.
 */
export default async function ResumenNegocio({ params }: PageProps<"/admin/[tenantId]">) {
  await exigirPermiso("admin");
  const { tenantId } = await params;

  const t = await db.tenant.findUnique({
    where: { id: tenantId },
    select: {
      nombre: true,
      slug: true,
      plan: true,
      activo: true,
      creadoEn: true,
      waPhoneNumberId: true,
      igCuentaId: true,
      tiendaTipo: true,
      politicaEnvios: true,
      instruccionesExtra: true,
      _count: {
        select: { productos: true, faqs: true, conversaciones: true, usuarios: true, lineas: true },
      },
    },
  });
  if (!t) notFound();

  const uso = await consultarUso(tenantId);

  const pendientes = [
    !t.waPhoneNumberId && ["canales", "Conectar WhatsApp: sin esto no entra ningún mensaje."],
    t._count.productos === 0 && ["catalogo", "Cargar catálogo: sin él el agente no cotiza nada."],
    t._count.faqs === 0 && ["faqs", "Cargar preguntas frecuentes: cada una es un escalamiento menos."],
    !t.politicaEnvios && ["configuracion", "Escribir la política de envíos."],
    t._count.usuarios === 0 && ["", "Este negocio no tiene ningún usuario que pueda entrar."],
  ].filter(Boolean) as [string, string][];

  const capacidades = PLANES[t.plan].capacidades;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="titular text-3xl">{t.nombre}</h1>
        <p className="text-sm text-apagado">
          <code className="bg-papel-tenue px-1">{t.slug}</code> · alta el{" "}
          {t.creadoEn.toLocaleDateString("es-MX")}
        </p>
      </div>

      {!t.activo && (
        <p className="mt-6 border-l-2 border-marca bg-marca-suave px-4 py-3 text-sm text-marca-oscuro">
          Negocio suspendido. El agente no responde y nadie de este negocio puede entrar.
        </p>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Plan", PLANES[t.plan].nombre],
          ["Conversaciones", String(t._count.conversaciones)],
          ["Productos", String(t._count.productos)],
          [
            "Mensajes del mes",
            uso.limite === null ? `${uso.mensajes} · sin tope` : `${uso.mensajes} / ${uso.limite}`,
          ],
        ].map(([etiqueta, valor]) => (
          <div key={etiqueta} className="border border-borde bg-papel p-5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-apagado">
              {etiqueta}
            </p>
            <p className="mt-2 text-2xl font-extrabold tabular-nums">{valor}</p>
          </div>
        ))}
      </section>

      <h2 className="titular mt-12 text-xl">
        {pendientes.length === 0 ? "Listo para operar" : `${pendientes.length} cosa(s) pendientes`}
      </h2>
      {pendientes.length === 0 ? (
        <p className="mt-3 text-sm text-apagado">
          Canal conectado, catálogo cargado y políticas escritas.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {pendientes.map(([ruta, texto]) => (
            <li key={texto} className="border-l-2 border-marca bg-papel px-5 py-3 text-sm">
              {ruta ? (
                <Link href={`/admin/${tenantId}/${ruta}`} className="font-semibold hover:text-marca">
                  {texto}
                </Link>
              ) : (
                <span className="font-semibold">{texto}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="titular mt-12 text-xl">Incluido en su plan</h2>
      {capacidades.length === 0 ? (
        <p className="mt-3 max-w-2xl text-sm text-apagado">
          El plan Responde es sólo el agente en WhatsApp. Instagram, conexión con la tienda
          y líneas de marca quedan fuera hasta que suba de plan.
        </p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {capacidades.map((c: Capacidad) => (
            <li key={c} className="border border-borde bg-papel px-3 py-1.5 text-xs font-semibold">
              {ETIQUETA_CAPACIDAD[c]}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
