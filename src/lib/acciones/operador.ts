import { exigirPermisoEnAccion } from "@/lib/permisos";

/**
 * Resuelve sobre qué negocio actúa una acción de la consola de operación.
 *
 * Veloce se opera como servicio gestionado: estas acciones se ejecutan sobre un
 * negocio que **no** es el de la sesión, así que el `tenantId` llega en el
 * formulario. Eso invierte la regla de aislamiento que rige en el panel del
 * cliente, donde el tenantId sale siempre de la sesión.
 *
 * Por eso esta función es lo único que separa un negocio de otro en toda la
 * consola: si una acción olvida llamarla, un campo oculto basta para editar el
 * catálogo de cualquier tienda. El permiso se comprueba ANTES de leer el
 * tenantId — al revés, el orden dejaría tocar datos antes de saber quién pregunta.
 */
export async function exigirOperador(datos: FormData) {
  const sesion = await exigirPermisoEnAccion("configurar");
  const tenantId = String(datos.get("tenantId") ?? "").trim();
  if (!tenantId) throw new Error("Falta indicar el negocio sobre el que se actúa");
  return { sesion, tenantId };
}
