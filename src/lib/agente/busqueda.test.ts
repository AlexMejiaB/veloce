import { describe, expect, it } from "vitest";
import { normalizar } from "@/lib/agente/conocimiento";

/**
 * La búsqueda de productos vive en SQL (usa `unaccent`), así que aquí se
 * comprueba la mitad que sí es código: que ambos lados de la comparación se
 * normalicen igual. Si estas dos formas no coinciden, el LIKE nunca casa —
 * que es exactamente el fallo que tenía.
 */
describe("normalización de los dos lados de la búsqueda", () => {
  const casos: [string, string][] = [
    ["Camisón", "camison"],
    ["Pantalón de mezclilla", "pantalon de mezclilla"],
    ["ÁÉÍÓÚ", "aeiou"],
    ["Bóxer", "boxer"],
    ["sudadera", "sudadera"],
  ];

  it.each(casos)("«%s» y la consulta «%s» coinciden al normalizar", (guardado, escrito) => {
    expect(normalizar(guardado)).toBe(normalizar(escrito));
  });

  it("la ñ se reduce a n, igual que hace unaccent en Postgres", () => {
    // Comprobado contra la base: unaccent('Niño') = 'Nino'. Lo que importa no
    // es conservar la ñ sino que los dos lados hagan lo mismo — si JS la
    // conservara y Postgres no, "Niño" dejaría de encontrarse.
    expect(normalizar("Niño")).toBe("nino");
    expect(normalizar("Diseño")).toBe(normalizar("diseno"));
  });
});
