# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Idioma

El código, los comentarios, los identificadores y la documentación están **en
español** (`responder`, `exigirPermiso`, `waTokenCifrado`). Mantén esa
convención al escribir código nuevo; sólo las APIs de terceros van en inglés.

## Comandos

```bash
pnpm dev                       # Next 16 + Turbopack
pnpm build                     # producción
pnpm lint                      # eslint (flat config)
pnpm typecheck                 # tsc --noEmit
pnpm test                      # vitest run — 101 pruebas, sin base de datos
pnpm test:watch
pnpm db:migrate                # prisma migrate dev
pnpm db:deploy                 # prisma migrate deploy
pnpm db:generate               # regenera el cliente en src/generated/prisma
pnpm db:seed                   # tienda piloto (tsx prisma/seed.ts)
pnpm db:studio
pnpm llm:probar                # comprueba el proveedor de LLM de verdad
```

Despliegue en local sobre Docker, azul/verde detrás de un túnel de Cloudflare
(`infra/README.md` tiene el detalle):

```bash
infra/scripts/arrancar.sh      # toda la pila: base, color activo, nginx, túnel
infra/scripts/desplegar.sh     # construye el color inactivo y conmuta sin cortar
infra/scripts/revertir.sh      # vuelve al color anterior, sin reconstruir
infra/scripts/estado.sh        # color activo y URL pública actual
```

La URL pública no cambia al desplegar porque el túnel apunta a nginx, no a la
aplicación. Los dos colores comparten base: una migración destructiva rompe al
color viejo mientras conviven — sepárala en dos despliegues.

Una sola prueba: `pnpm vitest run src/lib/agente/guardrails.test.ts`, o por
nombre `pnpm vitest run -t "tarjeta"`.

Las pruebas **no** tocan la base: `vitest.config.mts` inyecta un entorno de
juguete completo (`DATABASE_URL`, `CLAVE_CIFRADO`, `SECRETO_SESION`, secretos de
Meta y del LLM). Si añades una variable a `src/lib/env.ts`, agrégala también
ahí o toda la suite falla al arrancar.

`pnpm typecheck` falla con `Cannot find name 'PageProps' / 'LayoutProps'` si
`.next/` no existe: Next 16 genera esos tipos globales al construir. Regenéralos
sin build completo con `./node_modules/.bin/next typegen`.

Base local en podman rootless, puerto **5433** (ver README) — no el Postgres del
sistema.

## Dirección del proyecto

Lee `PLAN.md` y `ESTADO.md` antes de planear trabajo grande.

Veloce es un **SaaS de e-commerce operado como servicio gestionado**: la
configuración de cada tienda la hacemos nosotros desde la consola de operación,
y el panel del cliente se limita a métricas, conversaciones, aprobaciones y
ajustes elegidos de librerías que nosotros definimos. Su gemelo `highticket`
(mismo código, otra marca) va hacia autoservicio; **la diferencia entre los dos
productos es el modelo de operación, no el nicho** — ambos son e-commerce y no
existe ninguna abstracción de vertical en el código.

De ahí se deriva una regla: **una perilla nueva va a la consola, no al panel del
cliente**, salvo que sea un preset de librería.

Los historiales de `prisma/migrations/` de los dos repos **divergieron**. Copiar
migraciones de Highticket rompe con `type "Plan" already exists`.

## Arquitectura

**Next 16 / App Router.** `src/proxy.ts` es lo que antes era `middleware.ts`
(Next 16 lo renombró) y sólo comprueba *presencia* de cookie para redirigir
temprano; la firma se verifica en cada página con `leerSesion()`.

**Prisma 7** con generador `prisma-client` y driver adapter `@prisma/adapter-pg`.
El cliente se importa de `@/generated/prisma/client` (y los enums de
`@/generated/prisma/enums`), **no** de `@prisma/client`. Instancia única en
`src/lib/db.ts`.

**Multi-tenant sin excepciones.** Todo dato de negocio cuelga de `Tenant` y toda
consulta filtra por `tenantId` — incluidos los `updateMany`/`findFirst` de las
acciones. El webhook enruta por `waPhoneNumberId` (WhatsApp) o `igCuentaId`
(Instagram) para saber de qué negocio es cada mensaje.

**Server actions en `src/lib/acciones/`**, marcadas `"use server"`. Cada acción
llama a `exigirPermisoEnAccion(...)` por su cuenta: proteger la página con
`exigirPermiso(...)` y dejar la acción abierta es el fallo de autorización más
común aquí. Roles y permisos en `src/lib/permisos.ts` (DUENO / AGENTE /
SOPORTE_VELOCE; autorizar dinero es `aprobar_bloqueo`).

**Dos ejes de autorización, ambos obligatorios.** El rol dice *quién* dentro del
negocio (`src/lib/permisos.ts`); el plan dice *qué tiene contratado* el negocio
(`src/lib/planes.ts`). El tope de mensajes sale de `limiteDelPlan()`, no del
campo `Tenant.limiteMensajesMes`: ese campo sólo puede **bajar** el tope, nunca
subirlo.

### Los guardrails viven en código, no en el prompt

`src/lib/agente/guardrails.ts` — cuatro barreras alrededor del modelo, y ninguna
se configura desde el panel ni desde las "indicaciones propias" del tenant:

1. **antes del modelo** — tarjetas, dinero, facturas, quejas graves y petición
   explícita de persona escalan sin gastar una llamada;
2. **por intención** — `HUMANO`, `QUEJA` y `DEVOLUCION` nunca las resuelve el agente;
3. **por confianza** — bajo `umbralConfianza` del tenant (0.7 por defecto) escala;
4. **después del modelo** — si el borrador promete descuento, reembolso,
   cancelación o factura, se descarta.

Precios, stock y políticas salen **sólo** de `src/lib/agente/conocimiento.ts`
(base del tenant). Si un dato no está ahí, el agente dice que no lo sabe.

Orquestación en `src/lib/agente/motor.ts`: clasificar → cargar contexto (general
+ subcontexto de la línea del producto mencionado) → redactar → validar salida.
Las etiquetas operativas se derivan de la intención en código, no se le piden al
modelo.

### Aprobación humana (Fase 3)

`src/lib/aprobaciones/registro.ts` define el contrato; `acciones.ts` es el
catálogo real. Una acción **sólo existe si está registrada** con nivel, esquema
Zod y ejecutor — el modelo pide una por nombre y, si no está, no ocurre nada.

`AUTOMATICO` ejecuta al instante · `REVISION` se encola y al vencer el plazo
**escala** (nunca se auto-aprueba) · `BLOQUEO` **no tiene plazo** a propósito: un
vencimiento sería una puerta trasera. La solicitud se persiste **antes** de
ejecutar, con clave de idempotencia; el ejecutor lee de la base, nunca del modelo.

### Idempotencia y efectos externos

Toda escritura con efecto fuera del sistema pasa por la tabla
`ClaveIdempotencia`. El webhook además deduplica por `waMessageId` (único), y
descarta los mensajes `is_echo` de Instagram — procesarlos haría que el agente
se respondiera a sí mismo. El webhook responde 200 de inmediato y trabaja en
`after()`: contestar tarde provoca reintentos de Meta.

### Conectores de tienda: sólo lectura

`src/lib/tienda/tipos.ts` es el contrato común de Shopify/Woo/Tiendanube y **no
expone ningún método de escritura**. Añadir uno le daría al agente la capacidad
de mover inventario o cancelar pedidos. `consultarEstatus` comprueba que el
teléfono del pedido coincida con el de quien pregunta antes de devolver nada.

### LLM

`src/lib/agente/llm.ts` habla contra cualquier API con forma de OpenAI; cambiar
de proveedor son tres variables (`LLM_BASE_URL`, `LLM_MODELO`, `LLM_API_KEY`).
Dos desviaciones de Gemini ya cubiertas y fáciles de romper al refactorizar: su
capa envuelve el cuerpo en un array (`[{...}]`), y devuelve **400, no 401**, para
una llave inválida — por eso el reintento sin `response_format` sólo ocurre si
el error habla del formato. La extracción de JSON tolera bloques ```` ```json ````
y prosa alrededor.

## Trampas ya pagadas (no las reintroduzcas)

- **Regex globales con `.test()`** conservan `lastIndex` entre llamadas: la
  segunda evaluación del mismo texto da `false` y una tarjeta pasa sin detectar.
- **`\b` no reconoce acentos en JS.** El texto se normaliza antes de evaluar y
  los patrones se escriben sin acentos.
- **Luhn solo da falsos positivos** con teléfonos; se exige además longitud real
  (15/16/19) y prefijo de emisor.
- **El rate limit de `src/lib/rate-limit.ts` es en memoria, por proceso.** Con
  más de una instancia el límite efectivo se multiplica.
- **Fuera de la ventana de 24 h de WhatsApp** sólo pasan plantillas aprobadas;
  el aviso al equipo falla y queda en auditoría.

## Seguridad

Cabeceras (CSP sin `unsafe-eval`, HSTS, `frame-ancestors 'none'`) en
`next.config.ts`. Firma `X-Hub-Signature-256` verificada en tiempo constante
contra el **cuerpo crudo** — no re-serialices el JSON antes de validar. Tokens de
Meta cifrados en reposo con AES-256-GCM (`src/lib/cifrado.ts`); nunca se
devuelven al panel. El login compara contra un hash señuelo cuando el correo no
existe, para no filtrar por tiempo de respuesta.
