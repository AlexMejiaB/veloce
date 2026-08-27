import { Nav } from "@/components/sitio/nav";
import { Hero } from "@/components/sitio/hero";
import { Servicios } from "@/components/sitio/servicios";
import { SaasEmpresarial } from "@/components/sitio/saas-empresarial";
import { Clientes } from "@/components/sitio/clientes";
import { Sobre } from "@/components/sitio/sobre";
import { Merch } from "@/components/sitio/merch";
import { Contacto } from "@/components/sitio/contacto";
import { Pie } from "@/components/sitio/pie";

/**
 * Se renderiza por petición, no en el build.
 *
 * La vitrina de merch consulta la base, y la imagen de Docker se construye con
 * una DATABASE_URL falsa (ver infra/Dockerfile): prerenderizar aquí reventaría
 * el build. Además el stock cambia, así que servir una copia congelada sería
 * incorrecto de todas formas.
 */
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Nav activo="Inicio" />
      <main>
        <Hero />
        <Servicios />
        <SaasEmpresarial />
        <Clientes />
        <Sobre />
        <Merch />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
