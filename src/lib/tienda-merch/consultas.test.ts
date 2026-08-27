import { describe, expect, it } from "vitest";
import {
  calcularEnvio,
  pesos,
  ENVIO_CENTAVOS,
  ENVIO_GRATIS_DESDE_CENTAVOS,
} from "@/lib/tienda-merch/consultas";

describe("costo de envío", () => {
  it("cobra envío por debajo del umbral", () => {
    expect(calcularEnvio(49900)).toBe(ENVIO_CENTAVOS);
    expect(calcularEnvio(ENVIO_GRATIS_DESDE_CENTAVOS - 1)).toBe(ENVIO_CENTAVOS);
  });

  it("es gratis justo en el umbral y por encima", () => {
    expect(calcularEnvio(ENVIO_GRATIS_DESDE_CENTAVOS)).toBe(0);
    expect(calcularEnvio(ENVIO_GRATIS_DESDE_CENTAVOS + 100)).toBe(0);
  });

  it("dos playeras a $499 todavía pagan envío; tres ya no", () => {
    expect(calcularEnvio(49900 * 2)).toBe(ENVIO_CENTAVOS);
    expect(calcularEnvio(49900 * 3)).toBe(0);
  });
});

describe("formato de precios", () => {
  it("muestra pesos sin decimales", () => {
    // El espacio antes del importe que mete Intl no es un espacio normal.
    expect(pesos(49900).replace(/ /g, " ")).toBe("$499");
    expect(pesos(0).replace(/ /g, " ")).toBe("$0");
  });
});
