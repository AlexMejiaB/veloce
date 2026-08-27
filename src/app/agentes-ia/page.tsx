import type { Metadata } from "next";
import { Nav } from "@/components/sitio/nav";
import { HeroAgentes } from "@/components/agentes/hero";
import { ComoTrabaja } from "@/components/agentes/como-trabaja";
import { Capacidades } from "@/components/agentes/capacidades";
import { Guardrails } from "@/components/guardrails";
import { Paquetes } from "@/components/paquetes";
import { Contacto } from "@/components/sitio/contacto";
import { Pie } from "@/components/sitio/pie";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: site.producto.tagline,
  description: site.producto.descripcion,
};

export default function AgentesIA() {
  return (
    <>
      <Nav activo="Servicios" />
      <main>
        <HeroAgentes />
        <ComoTrabaja />
        <Guardrails />
        <Capacidades />
        <Paquetes />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
