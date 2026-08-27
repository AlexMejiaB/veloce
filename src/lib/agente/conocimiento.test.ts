import { describe, expect, it } from "vitest";
import { normalizar, puntuarFaq } from "@/lib/agente/conocimiento";

const FAQ = {
  pregunta: "¿Cuánto cuesta un agente de IA?",
  respuesta: "Hay tres paquetes. Responde: $6,900 de implementación y $2,990 al mes.",
};

describe("normalizar", () => {
  it("quita acentos y baja a minúsculas", () => {
    expect(normalizar("¿Cuánto CUESTA la Implementación?")).toBe(
      "¿cuanto cuesta la implementacion?",
    );
  });

  it("deja intacto lo que no lleva acento", () => {
    expect(normalizar("paquetes")).toBe("paquetes");
  });
});

describe("puntuarFaq", () => {
  it("encuentra la FAQ aunque la consulta venga sin acentos", () => {
    // Esto es lo que rompía: `terminos()` entrega los términos normalizados y
    // el texto guardado sí lleva acento.
    expect(puntuarFaq(FAQ, ["cuanto", "cuesta"])).toBeGreaterThan(0);
  });

  it("pesa más la pregunta que la respuesta", () => {
    const soloEnPregunta = puntuarFaq(FAQ, ["agente"]);
    const soloEnRespuesta = puntuarFaq(FAQ, ["paquetes"]);
    expect(soloEnPregunta).toBeGreaterThan(soloEnRespuesta);
  });

  it("da cero cuando la FAQ no viene al caso", () => {
    expect(puntuarFaq(FAQ, ["drones", "agricultura"])).toBe(0);
  });

  it("suma por cada término distinto que aparece", () => {
    expect(puntuarFaq(FAQ, ["cuanto"])).toBeLessThan(puntuarFaq(FAQ, ["cuanto", "cuesta"]));
  });
});
