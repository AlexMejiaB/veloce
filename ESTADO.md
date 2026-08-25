# Estado de Veloce AI

**Última actualización:** agosto 2026

## Qué es

**Veloce AI es un SaaS de agentes de IA para e-commerce, operado como servicio
gestionado.** Nosotros configuramos cada tienda; el cliente entra a ver
resultados, atender lo que el agente le entrega y mover un conjunto acotado de
ajustes que nosotros definimos.

Esto revierte la decisión anterior — *"Highticket es el SaaS, Veloce queda como
landing"* — y separa los dos productos por modelo de negocio, no por marca:

| | Highticket | Veloce AI |
|---|---|---|
| Modelo | Autoservicio: el cliente se da de alta y configura | **Gestionado: lo configuramos nosotros** |
| Panel del cliente | Configura todo su negocio | Métricas, conversaciones, aprobaciones y presets |
| Configuración | El dueño, desde `/panel` | Nosotros, desde la consola de operación |

El nicho es el mismo en ambos y no ha cambiado nunca: e-commerce mexicano que
vende por WhatsApp e Instagram. No hay verticales ni nichos alternativos en el
código — ningún enum, campo ni copy los contempla.

## Plan vigente

`PLAN.md` tiene el detalle por fases. Resumen:

| Fase | Qué entrega | Estado |
|---|---|---|
| 0 | Dirección, `planes.ts` portado y tope de gasto real | **Hecha** |
| 1 | Frontera cliente/operador: la configuración se muda a la consola | Pendiente |
| 2 | Intervención humana: alerta, toma de control, IA en silencio | Pendiente |
| 3 | Chat web en la landing, puenteado a WhatsApp | Pendiente |
| 4 | Venta asistida con link de pago | Pendiente |
| 5 | Aprendizaje: cada conversación alimenta la librería del cliente | Pendiente |
| 6 | Cuenta demo con datos vivos | Pendiente |

## Lo que ya funciona

Landing, schema multi-tenant, webhook de WhatsApp e Instagram con firma y
deduplicación, motor del agente con sus cuatro barreras, captura de leads,
escalamiento con aviso al equipo, motor de aprobaciones por niveles, conectores
de tienda en sólo lectura, auditoría, métricas, hilo de conversación, catálogo
con importación CSV, FAQs, líneas de marca y login con rate limit.

**101 pruebas** en verde, sin necesidad de base de datos.

## Lo que falta y duele

- **No se puede responder desde el panel.** Las únicas salidas hacia WhatsApp
  son el webhook, el aviso al equipo, la alerta de stock y la acción
  `enviar_mensaje`. Sin esto no hay forma de tomar el control de un caso, que
  es justo lo que pide la Fase 2.
- **El primer `SOPORTE_VELOCE` sólo se crea por SQL.** `crearTenant` crea
  `DUENO` e `invitarUsuario` excluye ese rol a propósito.
- **El rate limit es en memoria, por proceso.** Con más de una instancia el
  límite efectivo se multiplica.
- **Las sesiones no se pueden revocar** antes de sus 8 horas.
- **El seed no siembra conversaciones**, así que el panel de métricas se ve
  vacío en una instalación nueva.

## Aviso propio de este repo

Los historiales de migración de Prisma de Veloce y Highticket **son distintos**:
la migración inicial tiene otro timestamp (`20260820015747` aquí,
`20260820015803` allá) aunque su SQL sea idéntico. Copiar `prisma/migrations/`
de un repo al otro falla con `type "Plan" already exists` y deja un registro
bloqueando el historial.

Las trampas técnicas de fondo — tokens de razonamiento de Gemini, las
desviaciones de su capa OpenAI, el `\b` sin acentos, los regex globales con
`lastIndex` — están documentadas en `CLAUDE.md` y en el `ESTADO.md` de
Highticket.

## Puesta en marcha

```bash
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:deploy
pnpm db:seed
pnpm dev
```
