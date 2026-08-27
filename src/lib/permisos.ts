import { redirect } from "next/navigation";
import { leerSesion, type Sesion } from "@/lib/sesion";
import { planIncluye, planMinimoPara, PLANES, type Capacidad } from "@/lib/planes";

/**
 * Permisos por rol.
 *
 * El rol no basta con guardarlo en la sesión: si nadie lo comprueba, todos los
 * usuarios son administradores. Cada página y cada acción sensible pasa por
 * `exigirPermiso`.
 *
 * Autorizar acciones de dinero es competencia del dueño, no de cualquiera con
 * acceso al panel: aprobar un cargo o una factura es `aprobar_bloqueo`.
 */
export type Permiso =
  | "panel" // ver conversaciones y métricas
  | "ajustes" // elegir presets de la librería: tono, políticas, horarios
  | "configurar" // catálogo, FAQs, líneas, tienda, canales, prompt — sólo operador
  | "equipo" // altas y bajas de usuarios del tenant
  | "aprobar_revision" // acciones de impacto medio
  | "aprobar_bloqueo" // irreversibles o que mueven dinero
  | "admin" // consola multi-tenant
  | "tienda"; // merch de la casa: playeras, pedidos y fotos del sitio

/**
 * Veloce se opera como servicio gestionado: la configuración de fondo la
 * hacemos nosotros. Por eso `configurar` es permiso de operador y el dueño se
 * queda con `ajustes`, que sólo permite elegir entre presets que preparamos.
 *
 * La diferencia no es cosmética: `configurar` toca catálogo, prompt y
 * credenciales, y ahí un texto libre puede cambiar cómo se comporta el agente.
 */
const PERMISOS: Record<string, readonly Permiso[]> = {
  DUENO: ["panel", "ajustes", "equipo", "aprobar_revision", "aprobar_bloqueo"],
  // Un agente atiende y desahoga la cola de revisión, pero no toca los ajustes
  // ni autoriza dinero.
  AGENTE: ["panel", "aprobar_revision"],
  SOPORTE_VELOCE: [
    "panel",
    "ajustes",
    "configurar",
    "equipo",
    "aprobar_revision",
    "aprobar_bloqueo",
    "admin",
    // La tienda es de la casa: ningún cliente la administra, ni siquiera el
    // dueño de su propio tenant.
    "tienda",
  ],
};

export function puede(rol: string, permiso: Permiso): boolean {
  return PERMISOS[rol]?.includes(permiso) ?? false;
}

/** Para páginas: redirige si no hay sesión o falta el permiso. */
export async function exigirPermiso(permiso: Permiso): Promise<Sesion> {
  const sesion = await leerSesion();
  if (!sesion) redirect("/entrar");
  if (!puede(sesion.rol, permiso)) redirect("/panel?sinpermiso=1");
  return sesion;
}

/** Para server actions: lanza en vez de redirigir. */
export async function exigirPermisoEnAccion(permiso: Permiso): Promise<Sesion> {
  const sesion = await leerSesion();
  if (!sesion) throw new Error("No autenticado");
  if (!puede(sesion.rol, permiso)) {
    throw new Error(`Tu rol no permite esta acción (${permiso})`);
  }
  return sesion;
}

/**
 * Exige que el PLAN del negocio incluya una capacidad.
 *
 * Complementa a `exigirPermiso`: el permiso dice quién dentro del negocio puede
 * hacer algo, el plan dice si el negocio lo tiene contratado. Se comprueban los
 * dos, y el orden importa — primero sesión, luego permiso, luego plan.
 */
export async function exigirCapacidad(
  permiso: Permiso,
  capacidad: Capacidad,
): Promise<Sesion> {
  const sesion = await exigirPermiso(permiso);
  if (!(await tenantIncluye(sesion.tenantId, capacidad))) {
    redirect(`/panel?mejora=${capacidad}`);
  }
  return sesion;
}

/** Para server actions: lanza en vez de redirigir. */
export async function exigirCapacidadEnAccion(
  permiso: Permiso,
  capacidad: Capacidad,
): Promise<Sesion> {
  const sesion = await exigirPermisoEnAccion(permiso);
  if (!(await tenantIncluye(sesion.tenantId, capacidad))) {
    const minimo = planMinimoPara(capacidad);
    throw new Error(
      `El plan de este negocio no incluye esta función. Disponible desde ${
        minimo ? PLANES[minimo].nombre : "un plan superior"
      }.`,
    );
  }
  return sesion;
}

/**
 * Variante para la consola de operación, que actúa sobre un negocio que no es
 * el de la sesión. El permiso `admin` se comprueba aparte, en `exigirOperador`.
 */
export async function tenantIncluye(tenantId: string, capacidad: Capacidad): Promise<boolean> {
  // Importación diferida a propósito: este módulo lo cargan las pruebas de
  // `puede()`, que no deben arrastrar una conexión a base de datos.
  const { db } = await import("@/lib/db");
  const t = await db.tenant.findUnique({ where: { id: tenantId }, select: { plan: true } });
  return t ? planIncluye(t.plan, capacidad) : false;
}

export const ETIQUETA_ROL: Record<string, string> = {
  DUENO: "Dueño",
  AGENTE: "Agente",
  SOPORTE_VELOCE: "Soporte",
};
