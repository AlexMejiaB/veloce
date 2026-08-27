import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

/**
 * Logotipo del manual de marca: la palabra en rojo y `DESIGN` debajo, mucho
 * más pequeño y muy espaciado. Va en Montserrat, no en Glacial Indifference:
 * es la sustitución que acordamos porque la del manual no está en Google Fonts.
 *
 * El rojo no cambia con el fondo; lo que cambia es el sufijo, que necesita
 * contraste contra papel o contra tinta.
 */
export function Logotipo({
  className,
  tono = "claro",
  tamano = "normal",
}: {
  className?: string;
  /**
   * `claro` = sobre papel · `oscuro` = sobre negro · `sobreRojo` = sobre la
   * barra roja, donde el logo se invierte a negro como en el manual de marca.
   */
  tono?: "claro" | "oscuro" | "sobreRojo";
  tamano?: "normal" | "grande";
}) {
  return (
    <span
      className={cn("inline-flex flex-col leading-none", className)}
      aria-label={`${site.marca} ${site.marcaSufijo}`}
    >
      <span
        className={cn(
          "font-extrabold tracking-[0.02em]",
          // Sobre rojo el logotipo va en negro; en cualquier otro fondo, rojo.
          tono === "sobreRojo" ? "text-tinta" : "text-marca",
          tamano === "grande" ? "text-3xl sm:text-4xl" : "text-xl",
        )}
      >
        {site.marca.toUpperCase()}
      </span>
      <span
        className={cn(
          "font-semibold",
          tamano === "grande"
            ? "mt-1 text-[0.6rem] tracking-[0.5em]"
            : "mt-0.5 text-[0.4rem] tracking-[0.42em]",
          tono === "oscuro" ? "text-papel/55" : "text-tinta/55",
          tono === "sobreRojo" && "text-tinta/60",
        )}
      >
        {site.marcaSufijo.toUpperCase()}
      </span>
    </span>
  );
}
