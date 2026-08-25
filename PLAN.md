# Veloce AI como SaaS gestionado de e-commerce

## Contexto

Veloce y Highticket nacieron como gemelos: el mismo producto con dos marcas. El
análisis de ambos repos confirma que la simetría es casi total — `prisma/schema.prisma`
y `prisma/seed.ts` son **byte a byte idénticos**, y `package.json` sólo difiere en
`name`. El delta funcional completo son tres cosas que HT tiene y Veloce no:
`src/lib/planes.ts` (capacidades por plan), `src/app/panel/canales/` (conectar
WhatsApp/Instagram desde la UI) y los documentos `PLAN.md` / `DESPLIEGUE.md`.

Dos premisas del encargo se corrigen con lo encontrado:

- **HT ya es 100 % e-commerce.** No hay enum, campo ni copy de vertical, nicho o
  industria en ninguno de los dos repos. "Highticket" nombra el precio del propio
  SaaS, no el nicho del cliente. No hay verticales que podar.
- **El usuario falso ya existe y es idéntico al de HT.** `pnpm db:seed` crea el
  tenant `tienda-piloto` con `dueno@tiendapiloto.mx` / `cambiaEstaClave123`.

Lo que sí cambia de raíz es el **modelo de operación**. HT va hacia autoservicio
(su `PLAN.md` planea registro público y cobro con Mercado Pago). Veloce toma el
camino contrario: **servicio gestionado**. Nosotros configuramos cada tienda; el
cliente entra a ver resultados, atender lo que el agente le entrega y mover un
conjunto acotado de perillas que nosotros definimos.

Sobre eso se montan tres capacidades nuevas: cerrar venta desde el bot como
intermediario entre el chat web y WhatsApp, intervención humana con la IA en
modo silencio, y un ciclo de aprendizaje que destila cada conversación en una
librería por cliente.

### Restricciones que condicionan el diseño

1. **No existe forma de responder desde el panel.** Verificado: las únicas
   salidas hacia WhatsApp son el webhook (`src/app/api/webhooks/whatsapp/route.ts:161`),
   el aviso al equipo (`src/lib/agente/notificar.ts:65`), la alerta de stock
   (`src/lib/aprobaciones/inventario.ts:78`) y la acción `enviar_mensaje`
   (`src/lib/aprobaciones/acciones.ts:92`). Tomar el control hay que construirlo.
2. **No se puede escribir en el historial de WhatsApp de nadie.** En el teléfono
   del visitante sólo aparece lo que sale de nuestro número, y fuera de la ventana
   de 24 h eso exige plantilla aprobada por Meta.
3. **Los conectores de tienda son de sólo lectura por diseño**
   (`src/lib/tienda/tipos.ts`). Cerrar una venta no puede pasar por ahí.
4. **El agente no confirma pagos.** Regla 5 del prompt en `src/lib/agente/motor.ts`
   y `PROMESAS_PROHIBIDAS` en `src/lib/agente/guardrails.ts`. La venta asistida
   tiene que respetarlo: el bot genera el cobro, el webhook lo confirma.

---

## Fase 0 — Dirección y base

**`PLAN.md`** — copiar este documento al repo, como pediste. Es el primer paso.

**`ESTADO.md`** — hoy dice lo contrario de lo que vamos a hacer: *"Highticket es
el SaaS. Veloce queda como landing de presentación."* Reescribirlo con la
dirección nueva y la razón del cambio.

**`CLAUDE.md`** — actualizar la sección "Dirección del proyecto", que hoy instruye
*"No amplíes el panel, el webhook ni el schema sin confirmarlo"*.

**Portar `src/lib/planes.ts` + `planes.test.ts` desde HT**, adaptado al modelo
gestionado: el plan sigue restringiendo capacidades, pero sólo nosotros lo
cambiamos. Cerrar además la deuda que HT dejó abierta — `limiteDelPlan()` está
escrita y probada pero **nunca se invoca**: conectarla en `src/lib/agente/uso.ts:39`,
que hoy lee `limiteMensajesMes` crudo de la base.

---

## Fase 1 — La frontera cliente / operador

Es el cambio estructural. Hoy el dueño configura todo desde `/panel`; eso pasa a
nuestro lado.

**Se mudan a la consola de operación** (`src/app/admin/[tenantId]/...`):
`catalogo/`, `faqs/`, `lineas/`, `tienda/`, `configuracion/` y el módulo
`canales/` portado desde HT. Las server actions de `src/lib/acciones/configuracion.ts`,
`lineas.ts` y `canales.ts` cambian su guard de `exigirPermisoEnAccion("configurar")`
a `exigirPermisoEnAccion("admin")` y pasan a recibir `tenantId` explícito en vez
de tomarlo de la sesión.

> Ese cambio de origen del `tenantId` es el punto más delicado de toda la fase:
> hoy el aislamiento multi-tenant descansa en que la acción usa `sesion.tenantId`.
> Al pasarlo como argumento hay que validar en cada acción que quien llama tiene
> permiso `admin`, o se abre un agujero de cruce entre tenants.

**El cliente conserva en `/panel`:** resumen y métricas, conversaciones y su hilo,
atender escalamientos, la cola de aprobaciones, contactos de escalamiento en
`equipo/`, y una pantalla nueva `ajustes/` con sólo presets.

**`src/lib/permisos.ts`:** `DUENO` pierde `configurar` y gana `ajustes`.
`SOPORTE_VELOCE` conserva todo. El permiso `configurar` queda de facto como
permiso de operador.

**Librería de presets** — `src/lib/librerias/` (nuevo): catálogos que nosotros
redactamos (tonos de marca, bloques de política de envío/cambio/devolución,
plantillas de respuesta). El cliente elige; no escribe texto libre que pueda
alterar el comportamiento del agente. `Tenant.tonoMarca` y las tres políticas
pasan de texto libre a referencia a un preset, con el texto resuelto en
`src/lib/agente/conocimiento.ts`.

---

## Fase 2 — Intervención humana

**Schema:**
- `EstadoConversacion` gana `INTERVENIDA`.
- `Conversacion` gana `intervenidaEn DateTime?` e `intervenidaPor String?`.
- Modelo nuevo `ReglaIntervencion { id, tenantId, patron, descripcion, activa }`
  para que los disparadores sean configurables por cliente desde la consola, en
  vez de estar cableados como los de `guardrails.ts`.

**`src/lib/agente/intervencion.ts`** (nuevo): evalúa groserías (lista base propia)
más las reglas del tenant. Reutiliza `normalizar()` de `guardrails.ts` — la misma
trampa del `\b` sin acentos aplica aquí y ya está resuelta ahí.

**`src/lib/agente/motor.ts`:** antes de todo, si la conversación está `INTERVENIDA`
el agente no redacta: persiste el mensaje, alimenta el aprendizaje y devuelve
silencio. Y una barrera nueva antes de la barrera 1: si se dispara una regla de
intervención, se marca la conversación, se avisa al equipo con `avisarAlEquipo()`
y la IA se calla.

**`src/lib/acciones/conversaciones.ts`** (nuevo) — lo que hoy no existe:
`responderConversacion` (envía por el canal correcto y persiste como
`generadoPorIA: false`), `tomarControl` y `devolverALaIA`.

**UI:** caja de respuesta en `src/app/panel/conversaciones/[id]/page.tsx`, con
banda visible de estado intervenido.

---

## Fase 3 — Canal web puenteado a WhatsApp

**Schema:** `Canal` gana `WEB`. `Contacto.telefono` pasa a nullable y se agrega
`sesionWeb String?`; el índice `@@unique([tenantId, telefono])` necesita revisión
porque un visitante anónimo no tiene teléfono.

**`src/app/api/chat/route.ts`** (nuevo): endpoint público, limitado por IP con
`src/lib/rate-limit.ts`. La CSP de `next.config.ts` ya permite `connect-src 'self'`,
así que el widget funciona sin tocarla.

**Widget** en `src/components/chat/`, montado en la landing. Mismo motor, mismos
guardrails, misma redacción de datos de tarjeta.

**El puente:** cuando el visitante deja su teléfono, su `Contacto` web se funde
con el de ese número y le enviamos por WhatsApp el resumen del hilo. A partir de
ahí la conversación continúa en WhatsApp y el panel la muestra unificada.

> Aquí pega la restricción 2. Si el visitante nunca nos escribió por WhatsApp, ese
> primer mensaje **tiene que ser plantilla aprobada por Meta**, y aprobarla toma
> días. Sin plantilla, el puente sólo funciona con quien ya nos escribió antes.

---

## Fase 4 — Venta asistida

El bot no cobra ni confirma: **genera el cobro y el webhook lo confirma.**

- `src/lib/pagos/mercadopago.ts` (nuevo): generación de link de pago.
- Acción registrada `generar_link_pago` en `src/lib/aprobaciones/acciones.ts`,
  nivel `REVISION` — el motor de aprobaciones ya persiste antes de ejecutar y
  deduplica por clave de idempotencia.
- `src/app/api/webhooks/mercadopago/route.ts`: verificación de firma `x-signature`
  e idempotencia con la tabla `ClaveIdempotencia` que ya existe.
- Modelo `Venta` en el schema.
- `guardrails.ts`: hoy `descuento` escala y `PROMESAS_PROHIBIDAS` bloquea promesas
  de emisión. Hay que permitir explícitamente "te mando el link de pago" y agregar
  a la lista prohibida "ya quedó pagado" / "confirmo tu pago".

---

## Fase 5 — Aprendizaje y librería por cliente

Cada conversación alimenta la librería del cliente. El modelo `EjemploRespuesta`
ya existe y ya está conectado al prompt vía `buscarEjemplos()` en
`src/lib/agente/conocimiento.ts` — es el destino natural.

- Modelo `CandidatoAprendizaje`: cada respuesta humana escrita durante una
  intervención entra como candidato, con la pregunta que la originó.
- Pantalla en la consola para aprobar candidato → se convierte en
  `EjemploRespuesta` y desde ese momento el agente lo usa.
- Detección de preguntas repetidas sin FAQ que las cubra → candidatos a FAQ.
- Modelo `SkillTenant { version, contenido, generadoEn }`: el documento vivo que
  se arma con los ejemplos curados y las políticas vigentes.

> **Recomendación fuerte: el aprendizaje se cura, no se aplica solo.** Un ejemplo
> aprendido de una conversación mal atendida se convierte en un error que el
> agente repite con todos los clientes siguientes, y no habría cómo notarlo.

---

## Fase 6 — Cuenta demo

Ampliar `prisma/seed.ts`, que hoy siembra tenant, un `DUENO`, 4 productos y 3 FAQs
— y **ninguna conversación**, así que el panel de métricas se ve vacío.

- Un usuario `SOPORTE_VELOCE` para nosotros. Hoy el único camino para tener uno es
  SQL: `crearTenant` sólo crea `DUENO` e `invitarUsuario` excluye ese rol a propósito.
- Conversaciones, mensajes, leads y escalamientos sembrados sobre los últimos 30
  días, para que las métricas, las gráficas por intención y la cola de
  escalamientos muestren algo real.

---

## Verificación

```bash
pnpm typecheck && pnpm lint && pnpm test    # hoy: 93 pruebas en verde
pnpm db:migrate && pnpm db:seed
pnpm dev
```

Pruebas nuevas, en el estilo de las existentes (sin base de datos):
`intervencion.test.ts` (disparadores y normalización de acentos),
`planes.test.ts` (portado de HT), y la firma del webhook de pagos.

De punta a punta:
1. Entrar como `SOPORTE_VELOCE` → configurar la tienda demo desde la consola.
2. Entrar como `DUENO` → confirmar que ya **no** ve catálogo, FAQs, líneas ni tienda.
3. Chat de la landing → conversación creada con canal `WEB`.
4. Escribir una grosería → alerta al equipo, conversación `INTERVENIDA`, IA callada.
5. Responder desde el panel → llega al cliente y queda como candidato de aprendizaje.
6. Pedir un producto → link de pago; simular webhook de pago → venta confirmada.
7. Aislamiento: pedir con un tenant una conversación de otro → 404.

---

## Decisiones abiertas

Tres puntos donde tomé un supuesto y conviene que lo confirmes o lo cambies:

| Decisión | Supuesto tomado | Alternativa |
|---|---|---|
| **Pasarela de cobro** | Mercado Pago, por ser el estándar en México y porque el `PLAN.md` de HT ya lo eligió | Link al checkout de la tienda (Shopify/Woo), pero eso cruza la regla de conectores de sólo lectura |
| **Cuándo pedir el teléfono en el chat web** | Cuando la conversación ya avanzó, no al entrar: menos fricción, aunque el historial en WhatsApp arranca desde ahí | Pedirlo de entrada (historial nativo impecable, espanta visitantes) o nunca (hilos separados) |
| **Aprendizaje** | Curado por nosotros antes de entrar al prompt | Automático — más rápido, con riesgo de propagar un error a todos los clientes |

## Orden y dependencias

Las fases 0 y 1 son cimiento y van primero. Después, 2 → 5 son independientes
entre sí y se pueden reordenar según qué quieras enseñar antes. La 3 depende de
la plantilla de Meta, que es un bloqueo externo de días: conviene arrancar ese
trámite al empezar la fase 1, no al llegar a la 3.
