import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Nav } from "@/components/sitio/nav";
import { Pie } from "@/components/sitio/pie";

export const metadata: Metadata = { title: "Gracias por tu compra", robots: { index: false } };

/**
 * El regreso del navegador no confirma nada: el pedido sólo pasa a pagado
 * cuando llega el webhook verificado. Por eso el texto habla de "recibimos tu
 * pago" en cuanto Mercado Pago lo confirme, sin afirmar que ya está surtido.
 */
export default async function Gracias({ searchParams }: PageProps<"/tienda/gracias">) {
  const { pedido } = await searchParams;

  return (
    <>
      <Nav />
      <main className="flex min-h-[70svh] items-center bg-tinta pt-32 pb-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <CheckCircle2 className="mx-auto size-12 text-marca" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="titular mt-8 text-titulo text-papel">
            Gracias por tu <span className="text-marca">compra</span>
          </h1>
          {pedido && (
            <p className="mt-5 text-sm text-papel/60">
              Tu pedido es el <span className="font-bold text-papel">#{pedido}</span>. Guárdalo para
              cualquier aclaración.
            </p>
          )}
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-papel/60">
            En cuanto Mercado Pago nos confirme el pago te escribimos por WhatsApp con los datos de
            envío. El envío tarda de 3 a 5 días hábiles.
          </p>
          <Link
            href="/tienda"
            className="mt-10 inline-flex items-center justify-center bg-marca px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
          >
            Seguir viendo playeras
          </Link>
        </div>
      </main>
      <Pie />
    </>
  );
}
