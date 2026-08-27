import { describe, expect, it } from "vitest";
import { componerDocumentos } from "@/lib/agente/motor";

const doc = (texto: string, tipo = "BRIEFING", nombre = "brief.pdf") => ({
  tipo,
  nombre,
  texto,
});

describe("documentos en el prompt", () => {
  it("no aporta nada cuando no hay documentos", () => {
    expect(componerDocumentos([])).toBe("");
  });

  it("encabeza cada documento con su tipo legible y su nombre", () => {
    const salida = componerDocumentos([doc("Vendemos a e-commerce mexicano.")]);
    expect(salida).toContain("BRIEF DEL NEGOCIO — brief.pdf");
    expect(salida).toContain("Vendemos a e-commerce mexicano.");
  });

  it("recuerda que precios y existencias no salen de aquí", () => {
    // Sin este recordatorio el modelo cita tarifas viejas del brief como si
    // fueran el precio vigente.
    expect(componerDocumentos([doc("texto")])).toContain("DATOS VERIFICADOS");
  });

  it("recorta cada documento a 4000 caracteres", () => {
    // Se usa una Z porque no aparece en el encabezado ni en los títulos: con
    // una letra común la aserción casa con la prosa del prompt, no con el
    // documento.
    const salida = componerDocumentos([doc("Z".repeat(9000))]);
    expect(salida.match(/Z+/)?.[0].length).toBe(4000);
  });

  it("respeta el tope total aunque haya muchos documentos", () => {
    const muchos = Array.from({ length: 10 }, (_, i) =>
      doc("Z".repeat(4000), "BRANDING", `doc-${i}.pdf`),
    );
    const cuerpo = componerDocumentos(muchos).match(/Z+/g) ?? [];
    const total = cuerpo.reduce((n, t) => n + t.length, 0);
    expect(total).toBeLessThanOrEqual(12000);
  });

  it("descarta los documentos que sólo traen espacios", () => {
    expect(componerDocumentos([doc("   \n  ")])).toBe("");
  });

  it("usa un encabezado genérico para un tipo que no conoce", () => {
    expect(componerDocumentos([doc("texto", "INVENTADO")])).toContain("DOCUMENTO —");
  });
});
