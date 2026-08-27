import "dotenv/config";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

/**
 * Tenant de la casa: Veloce Design.
 *
 * Es dueño de la tienda de merch y es el contexto con el que responde el chat
 * de la página. Todo lo que el agente sabe decir sale de aquí — productos,
 * FAQs, políticas y tono —, igual que para cualquier cliente. Si un dato no
 * está en esta semilla, el agente dirá que no lo sabe, que es justo lo que
 * queremos.
 *
 *   pnpm db:seed:veloce
 *
 * Es idempotente: se puede correr las veces que haga falta.
 */

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const SLUG = process.env.TENANT_SITIO ?? "veloce";
const PRECIO_PLAYERA = 49900; // $499 MXN, en centavos
const TALLAS = ["S", "M", "L", "XL", "XXL"] as const;

const FAQS = [
  {
    // La búsqueda de FAQs es por palabras: si nadie pregunta "¿qué hace
    // Veloce?" con esas palabras exactas, la respuesta no aparece. Por eso hay
    // varias entradas con el vocabulario que la gente sí usa.
    pregunta: "¿Qué servicios ofrecen?",
    respuesta:
      "Seis servicios: redes sociales, fotografía y video, campañas pagadas en Meta, Google y TikTok, diseño y edición, páginas web y tiendas en línea, y agentes de IA personalizados. También desarrollamos SaaS a la medida para empresas grandes.",
  },
  {
    pregunta: "¿A qué se dedican y en qué pueden ayudarme?",
    respuesta:
      "Somos una agencia de marketing digital. Llevamos redes sociales, producción de foto y video, campañas pagadas, diseño, desarrollo web y e-commerce, y automatización con agentes de IA. Cuéntame qué vendes y te digo por dónde conviene empezar.",
  },
  {
    pregunta: "¿Qué hace Veloce?",
    respuesta:
      "Somos una agencia de marketing digital con seis años de experiencia. Hacemos redes sociales, fotografía y video, campañas pagadas, diseño y edición, páginas web y e-commerce, y agentes de IA personalizados.",
  },
  {
    pregunta: "¿Qué es un agente de IA personalizado?",
    respuesta:
      "Es un asistente que atiende por WhatsApp e Instagram con la información real de tu negocio: catálogo, precios, políticas y tono de marca. Contesta lo repetitivo y entrega a una persona los casos que necesitan criterio.",
  },
  {
    pregunta: "¿Cuánto cuesta un agente de IA?",
    respuesta:
      "Hay tres paquetes. Responde: $6,900 de implementación y $2,990 al mes. Operador: $14,900 y $5,990 al mes. Autopilot: desde $29,900 y desde $9,990 al mes. Los costos de Meta, WhatsApp y el modelo de IA se cotizan aparte.",
  },
  {
    pregunta: "¿Qué incluye cada paquete?",
    respuesta:
      "Responde trae el agente en WhatsApp, preguntas frecuentes, captura de prospectos y escalamiento. Operador suma Instagram, estatus de pedido y consulta de catálogo e inventario en modo lectura. Autopilot suma la integración con tu tienda, inventario, guías y facturación con aprobación humana.",
  },
  {
    pregunta: "¿El agente puede dar descuentos o cancelar pedidos?",
    respuesta:
      "No. El agente nunca autoriza descuentos, reembolsos, cancelaciones ni facturas por su cuenta. Esos casos los pasa a una persona del equipo con el contexto listo.",
  },
  {
    pregunta: "¿Cuánto tarda la implementación?",
    respuesta:
      "Depende del paquete y de qué tan ordenada esté tu información. Lo normal es de una a tres semanas desde que nos entregas catálogo y políticas.",
  },
  {
    pregunta: "¿Con qué plataformas se integra?",
    respuesta:
      "Con WhatsApp Business y con Instagram. Para tienda: Shopify, WooCommerce y Tiendanube, siempre en modo lectura.",
  },
  {
    pregunta: "¿Hacen páginas web y tiendas en línea?",
    respuesta:
      "Sí. Diseño web a la medida, tiendas en línea, optimización SEO, integraciones y pasarelas de pago. También desarrollamos SaaS a la medida para empresas grandes.",
  },
  {
    pregunta: "¿Dónde están?",
    respuesta:
      "En San Luis Potosí, SLP, México. Trabajamos con clientes de todo el país.",
  },
  {
    pregunta: "¿Cuánto cuestan las playeras?",
    respuesta:
      "Todas las playeras Veloce cuestan $499 MXN. Hay tallas de la S a la XXL y se piden desde la tienda de la página.",
  },
  {
    pregunta: "¿Cuánto tarda el envío de una playera?",
    respuesta:
      "De 3 a 5 días hábiles a todo México. El envío cuesta $150 y es gratis en compras de $999 o más.",
  },
];

/**
 * Los paquetes viven también como Producto porque es de ahí de donde el agente
 * saca precios. Si el precio sólo estuviera en el copy de la página, el agente
 * no podría citarlo sin inventárselo.
 */
const PAQUETES = [
  {
    sku: "AGENTE-RESPONDE",
    nombre: "Agente de IA — Paquete Responde",
    descripcion:
      "Agente en WhatsApp con preguntas frecuentes, captura de prospectos y escalamiento. Implementación $6,900 MXN y mensualidad $2,990 MXN.",
    precioCentavos: 299000,
  },
  {
    sku: "AGENTE-OPERADOR",
    nombre: "Agente de IA — Paquete Operador",
    descripcion:
      "Todo lo de Responde más Instagram, estatus de pedido y consulta de catálogo e inventario en modo lectura. Implementación $14,900 MXN y mensualidad $5,990 MXN.",
    precioCentavos: 599000,
  },
  {
    sku: "AGENTE-AUTOPILOT",
    nombre: "Agente de IA — Paquete Autopilot",
    descripcion:
      "Todo lo de Operador más integración con la tienda, inventario, guías y facturación con aprobación humana. Implementación desde $29,900 MXN y mensualidad desde $9,990 MXN.",
    precioCentavos: 999000,
  },
];

async function main() {
  const tenant = await db.tenant.upsert({
    where: { slug: SLUG },
    update: {},
    create: {
      slug: SLUG,
      nombre: "Veloce Design",
      // La casa usa el plan más alto: es donde probamos todo antes de venderlo.
      plan: "AUTOPILOT",
      tonoMarca:
        "Directo y sin adornos. Tutea. Frases cortas. Nunca promete plazos ni precios que no estén en el catálogo.",
      politicaEnvios:
        "Envíos a todo México en 3 a 5 días hábiles. Costo $150 MXN. Gratis en compras de $999 MXN o más.",
      politicaCambios:
        "Cambio de talla dentro de los 15 días posteriores a la entrega, con etiqueta y empaque original.",
      politicaDevoluciones:
        "Devoluciones dentro de 30 días. El reembolso lo procesa una persona del equipo, nunca el agente.",
      horarios: "Lunes a viernes de 9:00 a 18:00, sábados de 10:00 a 14:00.",
      instruccionesExtra:
        "Eres el agente de Veloce Design. Hablas de los servicios de la agencia y de la tienda de playeras. Si preguntan por una cotización a medida, pide nombre, giro del negocio y qué necesita, y avisa que una persona del equipo da seguimiento.",
    },
  });

  const password = process.env.SEED_PASSWORD ?? "cambiaEstaClave123";
  // El primer SOPORTE_VELOCE no se puede crear desde el panel a propósito:
  // `invitarUsuario` excluye ese rol. Aquí es donde nace.
  await db.usuario.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "hola@velocedesign.com" } },
    update: { rol: "SOPORTE_VELOCE" },
    create: {
      tenantId: tenant.id,
      email: "hola@velocedesign.com",
      nombre: "Operación Veloce",
      rol: "SOPORTE_VELOCE",
      passwordHash: await bcrypt.hash(password, 12),
    },
  });

  for (const p of PAQUETES) {
    await db.producto.upsert({
      where: { tenantId_sku: { tenantId: tenant.id, sku: p.sku } },
      update: { nombre: p.nombre, descripcion: p.descripcion, precioCentavos: p.precioCentavos, stock: null },
      // Son servicios: sin inventario que consultar.
      create: { tenantId: tenant.id, ...p, stock: null, fuente: "manual" },
    });
  }

  for (const f of FAQS) {
    const existe = await db.faq.findFirst({
      where: { tenantId: tenant.id, pregunta: f.pregunta },
      select: { id: true },
    });
    if (existe) {
      await db.faq.update({ where: { id: existe.id }, data: { respuesta: f.respuesta } });
    } else {
      await db.faq.create({ data: { tenantId: tenant.id, ...f } });
    }
  }

  // ---- Merch ----
  const carpeta = join(import.meta.dirname, "semilla", "merch");
  const archivos = readdirSync(carpeta)
    .filter((f) => f.endsWith(".webp"))
    .sort((a, b) => Number(a.replace(".webp", "")) - Number(b.replace(".webp", "")));

  let n = 0;
  for (const archivo of archivos) {
    n += 1;
    const numero = String(n).padStart(2, "0");
    const slug = `veloce-${numero}`;

    const playera = await db.playera.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug } },
      update: { precioCentavos: PRECIO_PLAYERA, orden: n },
      create: {
        tenantId: tenant.id,
        slug,
        nombre: `Playera Veloce ${numero}`,
        descripcion: "Algodón peinado, corte regular. Estampado a la medida.",
        precioCentavos: PRECIO_PLAYERA,
        orden: n,
      },
      select: { id: true },
    });

    for (const talla of TALLAS) {
      await db.variantePlayera.upsert({
        where: { playeraId_talla: { playeraId: playera.id, talla } },
        update: {},
        create: { playeraId: playera.id, talla, stock: 10 },
      });
    }

    // La imagen vive en la base: es el mismo camino que usan las que se suben
    // desde la consola, así no hay dos formas de servir lo mismo.
    const yaTiene = await db.imagenPlayera.findFirst({
      where: { playeraId: playera.id },
      select: { id: true },
    });
    if (!yaTiene) {
      await db.imagenPlayera.create({
        data: {
          playeraId: playera.id,
          datos: readFileSync(join(carpeta, archivo)),
          tipoMime: "image/webp",
          alt: `Playera Veloce ${numero}`,
          orden: 0,
        },
      });
    }
  }

  console.log(`Tenant ${tenant.slug} listo: ${PAQUETES.length} paquetes, ${FAQS.length} FAQs, ${n} playeras.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
