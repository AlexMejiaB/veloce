import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { firmaMercadoPagoValida } from "@/lib/pagos/mercadopago";

const SECRETO = "secreto-webhook-de-pruebas";

function firmar(dataId: string, requestId: string, ts: string): string {
  const id = /^[a-zA-Z0-9]+$/.test(dataId) ? dataId.toLowerCase() : dataId;
  const manifiesto = `id:${id};request-id:${requestId};ts:${ts};`;
  const v1 = createHmac("sha256", SECRETO).update(manifiesto).digest("hex");
  return `ts=${ts},v1=${v1}`;
}

describe("firma del webhook de Mercado Pago", () => {
  it("acepta una firma correcta", () => {
    const cabecera = firmar("1234567890", "req-abc", "1700000000");
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: cabecera,
        requestId: "req-abc",
        dataId: "1234567890",
      }),
    ).toBe(true);
  });

  it("baja el id alfanumérico a minúsculas antes de firmar", () => {
    const cabecera = firmar("ABC123def", "req-1", "1700000001");
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: cabecera,
        requestId: "req-1",
        dataId: "ABC123def",
      }),
    ).toBe(true);
  });

  it("rechaza si cambia el request-id", () => {
    const cabecera = firmar("1234567890", "req-abc", "1700000000");
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: cabecera,
        requestId: "req-OTRO",
        dataId: "1234567890",
      }),
    ).toBe(false);
  });

  it("rechaza si cambia el id del recurso", () => {
    const cabecera = firmar("1234567890", "req-abc", "1700000000");
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: cabecera,
        requestId: "req-abc",
        dataId: "9999999999",
      }),
    ).toBe(false);
  });

  it("rechaza una firma con otro secreto", () => {
    const manifiesto = "id:1234567890;request-id:req-abc;ts:1700000000;";
    const v1 = createHmac("sha256", "otro-secreto").update(manifiesto).digest("hex");
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: `ts=1700000000,v1=${v1}`,
        requestId: "req-abc",
        dataId: "1234567890",
      }),
    ).toBe(false);
  });

  it("rechaza cabeceras incompletas o ausentes", () => {
    const base = { requestId: "req-abc", dataId: "1234567890" };
    expect(firmaMercadoPagoValida({ ...base, cabeceraFirma: null })).toBe(false);
    expect(firmaMercadoPagoValida({ ...base, cabeceraFirma: "ts=123" })).toBe(false);
    expect(firmaMercadoPagoValida({ ...base, cabeceraFirma: "v1=abc" })).toBe(false);
    expect(
      firmaMercadoPagoValida({ cabeceraFirma: firmar("1", "r", "1"), requestId: "r", dataId: null }),
    ).toBe(false);
  });

  it("no revienta si v1 no es hexadecimal", () => {
    expect(
      firmaMercadoPagoValida({
        cabeceraFirma: "ts=1700000000,v1=no-es-hex",
        requestId: "req-abc",
        dataId: "1234567890",
      }),
    ).toBe(false);
  });
});
