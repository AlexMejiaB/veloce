import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { descifrar } from "@/lib/cifrado";

/**
 * Recuperación de contexto desde la fuente estructurada del tenant.
 *
 * Nada de lo que el agente afirme sobre precio, stock o políticas sale del
 * modelo: sale de aquí. Si no está en estas funciones, el agente no lo sabe.
 *
 * El contexto tiene dos niveles:
 *
 *   general    el negocio completo: tono, políticas, horarios, reglas propias
 *   por línea  la marca o línea de producto concreta por la que preguntan
 *
 * El subcontexto de la línea se carga sólo cuando el cliente menciona un
 * producto de ESA línea. Meter las reglas de todas las marcas en cada mensaje
 * encarece el prompt y distrae al modelo con lo que no aplica.
 */

export type ContextoTenant = {
  nombre: string;
  tonoMarca: string;
  politicaEnvios: string | null;
  politicaCambios: string | null;
  politicaDevoluciones: string | null;
  horarios: string | null;
  umbralConfianza: number;
  instruccionesExtra: string | null;
  llmModelo: string | null;
  llmTemperatura: number | null;
  llmRazonamiento: string | null;
  llmBaseUrl: string | null;
  /** Ya descifrada. Nunca se registra ni se devuelve al panel. */
  llmClave: string | null;
  /** Briefing, manual de marca y demás documentos activos del cliente. */
  documentos: { tipo: string; nombre: string; texto: string }[];
};

export async function cargarContexto(tenantId: string): Promise<ContextoTenant | null> {
  const t = await db.tenant.findUnique({
    where: { id: tenantId },
    select: {
      nombre: true,
      tonoMarca: true,
      politicaEnvios: true,
      politicaCambios: true,
      politicaDevoluciones: true,
      horarios: true,
      umbralConfianza: true,
      instruccionesExtra: true,
      llmModelo: true,
      llmTemperatura: true,
      llmRazonamiento: true,
      llmBaseUrl: true,
      llmClaveCifrada: true,
      activo: true,
    },
  });
  if (!t || !t.activo) return null;

  const documentos = await db.documentoTenant.findMany({
    where: { tenantId, activo: true, texto: { not: null } },
    orderBy: { orden: "asc" },
    select: { tipo: true, nombre: true, texto: true },
  });

  const { llmClaveCifrada, ...resto } = t;
  return {
    ...resto,
    // Si la llave guardada no se puede descifrar (clave rotada, dato corrupto)
    // se cae al proveedor del sistema en vez de tumbar la conversación.
    llmClave: llmClaveCifrada ? descifrarSeguro(llmClaveCifrada) : null,
    documentos: documentos.map((d) => ({
      tipo: d.tipo as string,
      nombre: d.nombre,
      texto: d.texto!,
    })),
  };
}

function descifrarSeguro(valor: string): string | null {
  try {
    return descifrar(valor);
  } catch {
    return null;
  }
}

/** Términos útiles para buscar: se descartan las palabras cortas y vacías. */
function terminos(consulta: string, minimo = 3): string[] {
  return consulta
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > minimo)
    .slice(0, 8);
}

export type ProductoEncontrado = {
  sku: string;
  nombre: string;
  precioCentavos: number;
  moneda: string;
  stock: number | null;
  lineaId: string | null;
};

/**
 * Búsqueda de productos, insensible a acentos.
 *
 * `terminos()` normaliza la consulta quitando acentos, así que un `contains`
 * de Prisma contra el texto tal cual está guardado nunca encuentra "Camisón" a
 * partir de "camison". Aquí se compara `unaccent(columna)` contra el término ya
 * normalizado, que es la única forma de que los dos lados coincidan.
 *
 * Va en SQL y no en memoria —a diferencia de las FAQs, que son decenas— porque
 * un catálogo importado por CSV o traído de un conector puede tener miles de
 * filas y cargarlo entero en cada mensaje sale caro.
 *
 * Si el catálogo crece hasta que el escaneo secuencial pese, lo que toca es un
 * índice funcional sobre `unaccent(nombre)`, que exige envolver `unaccent` en
 * una función IMMUTABLE propia — no lo es por sí misma.
 */
export async function buscarProductos(
  tenantId: string,
  consulta: string,
  limite = 5,
): Promise<ProductoEncontrado[]> {
  const t = terminos(consulta);
  if (t.length === 0) return [];

  // Cada término se busca en nombre, SKU y descripción. Los `%` se añaden aquí
  // y el valor viaja parametrizado: nada del mensaje del cliente se concatena
  // dentro del SQL.
  const condiciones = t.map(
    (termino) => Prisma.sql`(
      unaccent(lower("nombre")) LIKE ${`%${termino}%`}
      OR unaccent(lower("sku")) LIKE ${`%${termino}%`}
      OR unaccent(lower(coalesce("descripcion", ''))) LIKE ${`%${termino}%`}
    )`,
  );

  return db.$queryRaw<ProductoEncontrado[]>`
    SELECT "sku", "nombre", "precioCentavos", "moneda", "stock", "lineaId"
    FROM "Producto"
    WHERE "tenantId" = ${tenantId}
      AND "activo" = true
      AND (${Prisma.join(condiciones, " OR ")})
    LIMIT ${limite}
  `;
}

/** Minúsculas y sin acentos, para comparar como compara `terminos()`. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Puntúa una FAQ contra los términos de la consulta.
 *
 * Cuenta cuántos términos distintos aparecen; la pregunta pesa el doble que la
 * respuesta porque es donde está el tema. Cero significa que no viene al caso.
 */
export function puntuarFaq(
  faq: { pregunta: string; respuesta: string },
  terminosConsulta: string[],
): number {
  const pregunta = normalizar(faq.pregunta);
  const respuesta = normalizar(faq.respuesta);
  let puntos = 0;
  for (const t of terminosConsulta) {
    if (pregunta.includes(t)) puntos += 2;
    else if (respuesta.includes(t)) puntos += 1;
  }
  return puntos;
}

/**
 * Búsqueda de FAQs, insensible a acentos.
 *
 * Se filtra en memoria y no en SQL a propósito: `terminos()` normaliza la
 * consulta quitando acentos, pero `contains` de Postgres compara contra el
 * texto tal cual está guardado. Buscar "cuanto" no encontraba "¿Cuánto cuesta…?"
 * y el agente contestaba sin la información que sí tenía delante. En español
 * eso dejaba fuera a casi cualquier pregunta.
 *
 * Las FAQs de un negocio son decenas, así que traerlas y ordenarlas aquí es
 * barato. La misma trampa sigue viva en `buscarProductos`, donde el catálogo sí
 * puede ser grande: ahí la solución es una columna normalizada o la extensión
 * `unaccent`, no cargarlo entero.
 */
export async function buscarFaqs(tenantId: string, consulta: string, limite = 4) {
  const t = terminos(consulta);
  if (t.length === 0) return [];

  const todas = await db.faq.findMany({
    where: { tenantId, activo: true },
    select: { pregunta: true, respuesta: true },
    take: 300,
  });

  return todas
    .map((f) => ({ faq: f, puntos: puntuarFaq(f, t) }))
    .filter((x) => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, limite)
    .map((x) => x.faq);
}

export type Linea = { id: string; nombre: string; contexto: string };

/**
 * Elige la línea cuyo subcontexto se inyecta.
 *
 * Manda el producto que el cliente mencionó. Si los productos encontrados son
 * de varias líneas se toma la más repetida, y si ninguno tiene línea asignada
 * se recurre a la marcada por defecto.
 */
export async function elegirLinea(
  tenantId: string,
  productos: { lineaId: string | null }[],
): Promise<Linea | null> {
  const conteo = new Map<string, number>();
  for (const p of productos) {
    if (p.lineaId) conteo.set(p.lineaId, (conteo.get(p.lineaId) ?? 0) + 1);
  }

  if (conteo.size > 0) {
    const [ganadora] = [...conteo.entries()].sort((a, b) => b[1] - a[1])[0];
    const linea = await db.lineaProducto.findFirst({
      where: { id: ganadora, tenantId, activo: true },
      select: { id: true, nombre: true, contexto: true },
    });
    if (linea) return linea;
  }

  return db.lineaProducto.findFirst({
    where: { tenantId, activo: true, porDefecto: true },
    select: { id: true, nombre: true, contexto: true },
  });
}

/**
 * Ejemplos de estilo. Mostrar cómo se responde funciona mejor que describir el
 * tono con adjetivos. Se prefieren los de la línea concreta.
 */
export async function buscarEjemplos(tenantId: string, lineaId: string | null, limite = 4) {
  const deLinea = lineaId
    ? await db.ejemploRespuesta.findMany({
        where: { tenantId, lineaId, activo: true },
        select: { pregunta: true, respuesta: true },
        take: limite,
      })
    : [];

  if (deLinea.length >= limite) return deLinea;

  const generales = await db.ejemploRespuesta.findMany({
    where: { tenantId, lineaId: null, activo: true },
    select: { pregunta: true, respuesta: true },
    take: limite - deLinea.length,
  });
  return [...deLinea, ...generales];
}

/**
 * Arma el bloque de datos verificados que se entrega al modelo. Texto plano y
 * explícito, para que el modelo no tenga que interpretar estructura.
 */
export function formatearContexto(
  contexto: ContextoTenant,
  productos: Awaited<ReturnType<typeof buscarProductos>>,
  faqs: Awaited<ReturnType<typeof buscarFaqs>>,
  linea?: Linea | null,
): string {
  const partes: string[] = [`NEGOCIO: ${contexto.nombre}`];

  if (linea) {
    partes.push(`LÍNEA CONSULTADA: ${linea.nombre}\n${linea.contexto}`);
  }

  if (productos.length > 0) {
    partes.push(
      "PRODUCTOS ENCONTRADOS (datos verificados):\n" +
        productos
          .map(
            (p) =>
              `- ${p.nombre} (SKU ${p.sku}): $${(p.precioCentavos / 100).toFixed(2)} ${p.moneda}. ` +
              // null = servicio, no lleva inventario. Decir "sin existencia"
              // de un paquete mensual hace que el agente lo dé por agotado.
              (p.stock === null
                ? "Servicio: sin inventario que consultar."
                : p.stock > 0
                  ? `Disponible: ${p.stock} piezas.`
                  : "Sin existencia."),
          )
          .join("\n"),
    );
  } else {
    partes.push("PRODUCTOS ENCONTRADOS: ninguno coincide con la consulta.");
  }

  if (faqs.length > 0) {
    partes.push(
      "PREGUNTAS FRECUENTES:\n" +
        faqs.map((f) => `- P: ${f.pregunta}\n  R: ${f.respuesta}`).join("\n"),
    );
  }

  if (contexto.politicaEnvios) partes.push(`POLÍTICA DE ENVÍOS: ${contexto.politicaEnvios}`);
  if (contexto.politicaCambios) partes.push(`POLÍTICA DE CAMBIOS: ${contexto.politicaCambios}`);
  if (contexto.politicaDevoluciones)
    partes.push(`POLÍTICA DE DEVOLUCIONES: ${contexto.politicaDevoluciones}`);
  if (contexto.horarios) partes.push(`HORARIOS: ${contexto.horarios}`);

  return partes.join("\n\n");
}

/** Los ejemplos van aparte del bloque de datos: enseñan forma, no contenido. */
export function formatearEjemplos(
  ejemplos: { pregunta: string; respuesta: string }[],
): string {
  if (ejemplos.length === 0) return "";
  return (
    "EJEMPLOS DE CÓMO RESPONDER (imita el estilo, no copies los datos):\n" +
    ejemplos.map((e) => `Cliente: ${e.pregunta}\nTú: ${e.respuesta}`).join("\n\n")
  );
}
