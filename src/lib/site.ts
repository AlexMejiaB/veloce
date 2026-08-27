/**
 * Contenido comercial de la marca. Fuente única de verdad para la landing:
 * los precios y textos vienen del documento comercial y del brief de producto.
 * Cambiar la oferta aquí se refleja en toda la página.
 */

export type Paquete = {
  id: string;
  orden: string;
  nombre: string;
  gancho: string;
  resuelve: string[];
  idealPara: string;
  implementacion: string;
  mensualidad: string;
  notaOperativa: string;
  /** Los paquetes de ticket alto agendan llamada; el resto va directo a WhatsApp. */
  ticketAlto: boolean;
  destacado: boolean;
};

export const site = {
  marca: "Veloce",
  marcaSufijo: "Design",
  dominio: "velocedesign.com",
  tagline: "Tu éxito es nuestro negocio.",
  descripcion:
    "Agencia de marketing digital: estrategia, contenido, campañas, desarrollo web y agentes de IA para marcas que quieren ir más rápido.",

  /** Metadatos propios de la página del servicio de agentes. */
  producto: {
    tagline: "Agentes de IA para e-commerce.",
    descripcion:
      "El agente atiende las conversaciones repetitivas de tu tienda, consulta información real y entrega los casos importantes a tu equipo.",
  },

  hero: {
    etiqueta: "Paquetes comerciales",
    titulo: ["Agentes de IA", "para e-commerce."],
    subtitulo: "Más control en tu operación. Menos tareas repetitivas en tus manos.",
    pie: "Diseñado para e-commerce mexicano que ya vende y necesita dejar de operar cada mensaje personalmente.",
  },

  mensaje: {
    etiqueta: "El mensaje",
    titulo: "Tu tienda ya vende. Ahora deja de operar cada mensaje personalmente.",
    cuerpo:
      "El agente atiende conversaciones repetitivas, consulta información real y entrega los casos importantes a tu equipo. Empieza pequeño; agrega automatizaciones sólo cuando estén probadas.",
  },

  /** Perfil del cliente objetivo, del brief de producto. */
  clienteIdeal:
    "E-commerce mexicano que factura aproximadamente $50,000–$500,000 MXN mensuales, recibe mensajes de campañas de Meta por WhatsApp o Instagram y cuyo dueño sigue atrapado en atención, preguntas y seguimiento.",

  promesa:
    "Si tu tienda ya vende, pero tú sigues respondiendo cada mensaje de WhatsApp, el agente responde la operación repetitiva para que tú te enfoques en vender y surtir.",
} as const;

export const paquetes: Paquete[] = [
  {
    id: "responde",
    orden: "01",
    nombre: "Veloce Responde",
    gancho: "Para tiendas que reciben mensajes de campañas y tardan demasiado en contestar.",
    resuelve: [
      "Agente en WhatsApp.",
      "Preguntas frecuentes de productos, envíos, cambios y políticas.",
      "Captura de nombre, interés y datos de prospecto.",
      "Escalamiento al dueño cuando se requiere una persona.",
      "Configuración de tono de marca.",
      "Reporte mensual básico.",
    ],
    idealPara:
      "E-commerce que ya vende y necesita responder rápido sin contratar a otra persona.",
    implementacion: "$6,900 MXN",
    mensualidad: "$2,990 MXN",
    notaOperativa:
      "No autoriza descuentos, reembolsos, cambios de pedido ni movimientos de inventario.",
    ticketAlto: false,
    destacado: false,
  },
  {
    id: "operador",
    orden: "02",
    nombre: "Veloce Operador",
    gancho: "Para tiendas con pedidos constantes que necesitan quitarse carga operativa.",
    resuelve: [
      "Todo lo de Veloce Responde.",
      "WhatsApp e Instagram.",
      "Consulta de estatus de pedido.",
      "Consulta de catálogo, precio e inventario en modo lectura.",
      "Etiquetado: venta, pedido, devolución, incidencia o humano.",
      "Registro de leads y flujos para campañas de Meta.",
      "Ajustes mensuales y reporte de resultados.",
    ],
    idealPara:
      "Tiendas que facturan aprox. $100k–$500k MXN al mes y ya viven entre mensajes y seguimiento.",
    implementacion: "$14,900 MXN",
    mensualidad: "$5,990 MXN",
    notaOperativa:
      "Información crítica siempre viene de las fuentes reales del negocio; no se inventa nada.",
    ticketAlto: false,
    destacado: true,
  },
  {
    id: "autopilot",
    orden: "03",
    nombre: "Veloce Autopilot",
    gancho: "Operación asistida por IA, construida alrededor de cómo funciona tu tienda.",
    resuelve: [
      "Todo lo de Veloce Operador.",
      "Integración a Shopify, Tiendanube, WooCommerce o sistema disponible.",
      "Flujos para inventario bajo, pedidos y casos especiales.",
      "Automatizaciones personalizadas.",
      "Panel de métricas y revisión mensual.",
      "Soporte prioritario.",
    ],
    idealPara:
      "E-commerce consolidado con volumen de mensajes, inventario físico y procesos claros.",
    implementacion: "Desde $29,900 MXN",
    mensualidad: "Desde $9,990 MXN",
    notaOperativa:
      "Las acciones sensibles se habilitan sólo después de aprobación, pruebas y reglas por cliente.",
    ticketAlto: true,
    destacado: false,
  },
];

/** Lo que compran los tres paquetes, del documento comercial. */
export const loQueCompran =
  "Menos mensajes sin contestar, respuestas más rápidas y una operación menos dependiente del dueño.";

export const notaCostosExternos =
  "Costos externos de Meta/WhatsApp, IA y plataformas se cotizan por separado o se incluyen con un límite de uso definido en propuesta.";

/** Guardrails del brief: es el argumento de confianza más fuerte de la oferta. */
export const guardrails = {
  etiqueta: "Guardrails y experiencia",
  titulo: "El agente ayuda. No improvisa.",
  restricciones: [
    "Nunca inventar precios, stock, políticas ni fechas.",
    "No cambiar inventario, cancelar pedidos, emitir reembolsos, generar facturas o guías.",
    "No prometer descuentos.",
    "No resolver quejas graves sin una persona.",
    "No continuar si el usuario pide explícitamente hablar con un humano.",
    "Si no tiene información verificada, explicar que un miembro del equipo dará seguimiento.",
  ],
  escalamiento: {
    titulo: "Escalamiento inmediato",
    cuerpo:
      "Escala si el usuario pide persona, cancelación, devolución, reembolso, descuento, factura, guía, cambio de pedido; existe pago/fraude/pedido perdido/producto dañado; hay molestia; falta información; o el agente tiene baja confianza.",
  },
  alEscalar: {
    titulo: "Al escalar, envía al equipo",
    cuerpo:
      "Nombre y teléfono, resumen, motivo del escalamiento, pedido o producto relacionado y acción sugerida.",
  },
};

/** Los cuatro pasos del mockup: qué ocurre cuando alguien contrata. */
export const comoTrabaja = [
  {
    orden: "01",
    nombre: "Entendemos tu negocio",
    detalle:
      "Revisamos qué te preguntan, qué información ya tienes y qué parte de la operación conviene automatizar primero.",
  },
  {
    orden: "02",
    nombre: "Creamos tu agente",
    detalle:
      "Cargamos catálogo, precios, políticas y tono de marca. El agente responde desde ahí, no desde lo que se imagina.",
  },
  {
    orden: "03",
    nombre: "Lo integramos todo",
    detalle:
      "WhatsApp, Instagram y, según el plan, tu tienda: Shopify, WooCommerce o Tiendanube en modo lectura.",
  },
  {
    orden: "04",
    nombre: "Trabaja por ti",
    detalle:
      "Atiende lo repetitivo, captura prospectos y te entrega los casos que necesitan una persona, con el contexto listo.",
  },
];

export const cta = {
  etiqueta: "Siguiente paso",
  titulo: "Agenda una llamada de diagnóstico.",
  cuerpo:
    "Revisamos qué mensajes recibes, qué información ya tienes y qué parte de la operación sí conviene automatizar primero.",
};

/**
 * Contacto. Se lee de variables de entorno públicas para no quemar
 * teléfonos ni URLs en el repositorio.
 */
export const contacto = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMERO ?? "5215500000000",
  mensajeWhatsapp:
    "Hola, vengo de la página de Veloce y quiero saber más sobre los agentes de IA.",
  calendly: process.env.NEXT_PUBLIC_CALENDLY_URL ?? "",
};

export function urlWhatsapp(mensaje: string = contacto.mensajeWhatsapp): string {
  return `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/* ------------------------------------------------------------------ *
 * Contenido del sitio de agencia
 *
 * Sale del mockup y del deck de marca. Veloce Design es la agencia; los
 * agentes de IA son uno de sus seis servicios, el único con página propia.
 * ------------------------------------------------------------------ */

export const agencia = {
  eslogan: "Tu éxito es nuestro negocio.",

  hero: {
    /** La última línea va en rojo, como en el mockup. */
    titulo: ["Tu éxito", "es nuestro", "negocio."],
    subtitulo:
      "Estrategia, creatividad y tecnología para marcas que quieren ir más rápido.",
    cta: "Conoce nuestros servicios",
    ctaSecundario: "Ver portafolio",
  },

  /** Barra bajo el hero. Cifras del deck de la agencia. */
  stats: [
    { valor: "6+", etiqueta: "Años de experiencia" },
    { valor: "100+", etiqueta: "Marcas impulsadas" },
    { valor: "Millones", etiqueta: "De personas alcanzadas" },
    { valor: "Resultados", etiqueta: "Que hablan" },
  ],

  servicios: {
    titulo: ["Nuestros", "servicios"],
    subtitulo:
      "Soluciones integrales de marketing digital para hacer crecer tu marca en el mundo digital.",
    cta: "Hablemos de tu proyecto",
  },

  clientes: {
    titulo: ["Clientes con", "quien trabajamos"],
    subtitulo: "Marcas que confiaron en nosotros y hoy están un paso adelante.",
  },

  sobre: {
    titulo: ["Sobre", "Veloce"],
    vision:
      "Ser la agencia de marketing digital líder en el desarrollo de estrategias en social media especializada en la creación de contenido exclusivo.",
    mision:
      "Innovar y entregar soluciones que destacan, conectan con el público y convierten visiones en realidades impactantes y duraderas.",
    valores: [
      {
        nombre: "Personalización",
        detalle:
          "Cada cliente es único, y nuestras estrategias reflejan esa singularidad, asegurando que su identidad destaque en digital.",
      },
      {
        nombre: "Innovación",
        detalle:
          "Nos mantenemos al frente de la tecnología y las tendencias, entregando soluciones que marcan la diferencia.",
      },
      {
        nombre: "Integridad",
        detalle:
          "Actuamos con honestidad y transparencia, construyendo confianza y manteniendo a nuestros clientes informados a través de una comunicación clara y reportes precisos.",
      },
    ],
  },

  contacto: {
    titulo: ["Hablemos", "de tu marca."],
    cuerpo: "Cuéntanos tu proyecto y creemos algo extraordinario juntos.",
    telefono: "+52 444 588 2291",
    correo: "hola@velocedesign.com",
    ciudad: "San Luis Potosí, SLP. México",
    redes: [
      { nombre: "Instagram", url: "https://instagram.com/velocedesign" },
      { nombre: "TikTok", url: "https://tiktok.com/@velocedesign" },
      { nombre: "YouTube", url: "https://youtube.com/@velocedesign" },
      { nombre: "LinkedIn", url: "https://linkedin.com/company/velocedesign" },
    ],
  },
} as const;

export type Servicio = {
  id: string;
  /** Dos líneas: la segunda va en rojo. */
  titulo: [string, string];
  icono: "redes" | "camara" | "campanas" | "diseno" | "web" | "ia";
  /** Frase de la tarjeta en la home. */
  resumen: string;
  /** Párrafo de la página del servicio, del mockup. */
  subtitulo: string;
  puntos: string[];
  /** Texto del botón al pie de la página del servicio. */
  cta: string;
  /** Barra de cifras bajo el contenido, cuando el servicio la lleva. */
  stats?: { valor: string; etiqueta: string }[];
  href: string;
};

export const servicios: Servicio[] = [
  {
    id: "redes-sociales",
    titulo: ["Redes", "sociales"],
    icono: "redes",
    resumen:
      "Estrategia, contenido y administración de redes que construyen comunidad y generan resultados.",
    subtitulo:
      "Estrategia, contenido y administración para que tu marca conecte, crezca y venda más.",
    puntos: [
      "Estrategia de contenido",
      "Calendario y planeación",
      "Creación de posts, reels y stories",
      "Administración y comunidad",
      "Reportes y análisis",
    ],
    cta: "Quiero crecer mis redes",
    stats: [
      { valor: "+100", etiqueta: "Cuentas manejadas" },
      { valor: "+10M", etiqueta: "De personas alcanzadas" },
      { valor: "+300%", etiqueta: "Crecimiento promedio" },
      { valor: "Contenido", etiqueta: "Que convierte" },
    ],
    href: "/servicios/redes-sociales",
  },
  {
    id: "fotografia-video",
    titulo: ["Fotografía", "y video"],
    icono: "camara",
    resumen:
      "Producción de contenido visual profesional que conecta y convierte.",
    subtitulo:
      "Contenido visual de alto impacto que cuenta historias y genera emociones.",
    puntos: [
      "Producción audiovisual",
      "Videos comerciales y corporativos",
      "Fotografía de producto y lifestyle",
      "Edición y postproducción",
      "Dron y tomas cinematográficas",
    ],
    cta: "Ver ejemplos de trabajos",
    href: "/servicios/fotografia-video",
  },
  {
    id: "campanas-pagadas",
    titulo: ["Campañas", "pagadas"],
    icono: "campanas",
    resumen:
      "Publicidad digital en Meta, Google, TikTok y más. Inversión inteligente, resultados medibles.",
    subtitulo: "Publicidad digital que convierte inversión en clientes y ventas reales.",
    puntos: [
      "Estrategia de campañas",
      "Meta Ads (Facebook e Instagram)",
      "Google Ads",
      "TikTok Ads",
      "Análisis y optimización constante",
    ],
    cta: "Hacemos crecer tu inversión",
    href: "/servicios/campanas-pagadas",
  },
  {
    id: "diseno-edicion",
    titulo: ["Diseño", "y edición"],
    icono: "diseno",
    resumen:
      "Diseño gráfico, edición de video y piezas creativas que elevan tu marca.",
    subtitulo:
      "Diseñamos y editamos para que tu marca se vea profesional y destaque siempre.",
    puntos: [
      "Diseño gráfico para redes y web",
      "Identidad visual y branding",
      "Edición de video profesional",
      "Motion graphics",
      "Adaptaciones para todos los formatos",
    ],
    cta: "Ver trabajos",
    href: "/servicios/diseno-edicion",
  },
  {
    id: "web-ecommerce",
    titulo: ["Página web /", "e-commerce"],
    icono: "web",
    resumen:
      "Sitios web rápidos, modernos y tiendas en línea que venden por ti 24/7.",
    subtitulo:
      "Sitios web rápidos, modernos y optimizados para convertir visitantes en clientes.",
    puntos: [
      "Diseño web a la medida",
      "Tiendas en línea (e-commerce)",
      "Optimización SEO",
      "Integraciones y pasarelas de pago",
      "Mantenimiento y soporte",
    ],
    cta: "Tu sitio, tu tienda, tu marca",
    href: "/servicios/web-ecommerce",
  },
  {
    id: "agentes-ia",
    titulo: ["Agentes de IA", "personalizados"],
    icono: "ia",
    resumen:
      "Automatizamos procesos, atendemos clientes y optimizamos tu negocio con inteligencia artificial.",
    subtitulo:
      "Automatizamos tareas, mejoramos la atención y optimizamos procesos con IA.",
    puntos: [
      "Atención al cliente 24/7",
      "Consulta de pedidos e inventario",
      "Captura y calificación de leads",
      "Escalamiento a una persona cuando hace falta",
      "Reportes y análisis",
    ],
    cta: "Automatiza y escala tu negocio",
    // Este no usa la plantilla compartida: lleva el robot y el chat en vivo.
    href: "/agentes-ia",
  },
];

/** Bloque destacado dentro del servicio de web / e-commerce. */
export const saasEmpresarial = {
  etiqueta: "Desarrollo a la medida",
  titulo: ["SaaS específicos", "para grandes empresas"],
  cuerpo:
    "Cuando el negocio ya no cabe en una plataforma, construimos el software que sí. Plataformas propias, integraciones con el ERP y el CRM que ya usas, y automatización de los procesos que hoy dependen de personas.",
  puntos: [
    "Arquitectura y desarrollo a medida",
    "Integración con ERP, CRM y sistemas internos",
    "Multi-usuario, roles y permisos",
    "Tableros y reportería propia",
    "Soporte y evolución continua",
  ],
  cta: "Cuéntanos qué necesitas",
};

export type Cliente = {
  id: string;
  nombre: string;
  archivo: string;
  /**
   * El logo es casi todo tinta oscura: sobre negro desaparece y necesita una
   * placa clara detrás. Medido sobre el trazo, no a ojo.
   */
  placaClara?: boolean;
};

/** Logos del zip LOGOS CLIENTES VELOCE, ya recortados al trazo. */
export const clientes: Cliente[] = [
  { id: "399-tactical", nombre: "399 Tactical", archivo: "/clientes/399-tactical.svg", placaClara: true },
  { id: "399-tactical-store", nombre: "399 Tactical Store", archivo: "/clientes/399-tactical-store.svg" },
  { id: "ricardo-cordero", nombre: "Ricardo Cordero", archivo: "/clientes/ricardo-cordero.svg" },
  { id: "la-clandestina", nombre: "La Clandestina Barbershop", archivo: "/clientes/la-clandestina.svg" },
  { id: "the-olimpo", nombre: "The Olimpo", archivo: "/clientes/the-olimpo.svg" },
  { id: "boss-racing", nombre: "Boss Racing", archivo: "/clientes/boss-racing.svg" },
  { id: "ducati", nombre: "Ducati", archivo: "/clientes/ducati.svg" },
  { id: "gustavo-barrales", nombre: "Gustavo Barrales", archivo: "/clientes/gustavo-barrales.svg" },
  { id: "ivan-silva", nombre: "Dr. Iván Silva", archivo: "/clientes/ivan-silva.svg", placaClara: true },
  { id: "tp", nombre: "TP", archivo: "/clientes/tp.svg" },
  { id: "taller-g", nombre: "Taller G", archivo: "/clientes/taller-g.svg" },
];
