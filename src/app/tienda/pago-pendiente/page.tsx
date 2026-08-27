import type { Metadata } from "next";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Nav } from "@/components/sitio/nav";
import { Pie } from "@/components/sitio/pie";
import { urlWhatsapp } from "@/lib/site";

export const metadata: Metadata = { title: "Pago pendiente", robots: { index: false } };

export default async function PagoPendiente({
  searchParams,
}: PageProps<"/tienda/pago-pendiente">) {
  const { pedido } = await searchParams;

  return (
    <>
      <Nav />
      <main className="flex min-h-[70svh] items-center bg-tinta pt-32 pb-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <Clock className="mx-auto size-12 text-marca" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="titular mt-8 text-titulo text-papel">
            Tu pago está <span className="text-marca">pendiente</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-papel/60">
            Si pagaste en OXXO o por transferencia, la confirmación puede tardar unas horas. En
            cuanto entre, apartamos tu pedido y te avisamos por WhatsApp.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={urlWhatsapp(
                `Hola, tengo una duda con mi pedido${pedido ? ` #${pedido}` : ""}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-marca px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:bg-marca-oscuro"
            >
              Escríbenos por WhatsApp
            </a>
            <Link
              href="/tienda"
              className="inline-flex items-center justify-center border border-borde-tenue px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-papel transition-colors hover:border-papel/40"
            >
              Volver a la tienda
            </Link>
          </div>
        </div>
      </main>
      <Pie />
    </>
  );
}
