import { describe, it, expect } from "vitest";
import { puede } from "@/lib/permisos";

describe("permisos por rol", () => {
  it("el dueño ajusta presets y autoriza dinero, pero no configura", () => {
    expect(puede("DUENO", "ajustes")).toBe(true);
    expect(puede("DUENO", "equipo")).toBe(true);
    expect(puede("DUENO", "aprobar_bloqueo")).toBe(true);
    // Veloce es servicio gestionado: catálogo, prompt y credenciales son
    // competencia del operador, no del cliente.
    expect(puede("DUENO", "configurar")).toBe(false);
  });

  it("el agente atiende pero no ajusta ni autoriza dinero", () => {
    expect(puede("AGENTE", "panel")).toBe(true);
    expect(puede("AGENTE", "aprobar_revision")).toBe(true);
    expect(puede("AGENTE", "aprobar_bloqueo")).toBe(false);
    expect(puede("AGENTE", "ajustes")).toBe(false);
    expect(puede("AGENTE", "configurar")).toBe(false);
    expect(puede("AGENTE", "equipo")).toBe(false);
  });

  it("sólo soporte configura y entra a la consola multi-tenant", () => {
    expect(puede("SOPORTE_VELOCE", "configurar")).toBe(true);
    expect(puede("SOPORTE_VELOCE", "admin")).toBe(true);
    expect(puede("DUENO", "admin")).toBe(false);
    expect(puede("AGENTE", "admin")).toBe(false);
  });

  it("un rol desconocido no puede nada", () => {
    // Si el JWT trae un rol inventado, el resultado debe ser denegar todo.
    expect(puede("ROL_INVENTADO", "panel")).toBe(false);
    expect(puede("", "panel")).toBe(false);
  });
});
