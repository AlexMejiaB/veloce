# Estado de Veloce AI

**Última actualización:** agosto 2026

## Qué es y qué será

Veloce nació como proyecto gemelo de Highticket: la misma oferta con dos marcas.
Esa simetría se abandonó.

**Highticket es el SaaS. Veloce queda como landing de presentación.**

Hoy este repositorio todavía contiene el producto completo (panel, webhook,
agente, base de datos), porque se construyó a la par. La conversión a landing
está pendiente y consiste en quitar:

- `src/app/panel/**` y `src/app/admin/**`
- `src/app/api/**` y `src/proxy.ts`
- `prisma/` y las dependencias de servidor (Prisma, bcrypt, jose)
- Los scripts de base de datos de `package.json`

Queda la landing estática, que dirige a WhatsApp.

**Verificación al terminar:** `pnpm build` produce sólo rutas estáticas, sin
ninguna marcada como `ƒ (Dynamic)`.

## Mientras tanto

El código es equivalente al de Highticket salvo la identidad de marca (rojo
`#F4453C` contra el dorado del logotipo de Highticket) y el contenido comercial
de `src/lib/site.ts`.

Las trampas técnicas documentadas en el `ESTADO.md` de Highticket **aplican
igual aquí**: los tokens de razonamiento de Gemini, las desviaciones de su capa
OpenAI, el `\b` sin acentos, los regex globales con `lastIndex`, y la sintaxis
de tamaños de Tailwind v4. No las repito; consúltalas allá.

Un aviso que sí es propio de este repo: **los historiales de migración de Prisma
de los dos proyectos son distintos**. Copiar `prisma/migrations/` de Highticket
a Veloce mete una migración inicial ajena que falla con `type "Plan" already
exists` y deja un registro bloqueando el historial.

## Puesta en marcha

Idéntica a Highticket; ver `README.md` y el `DESPLIEGUE.md` de aquel repo.

```bash
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:deploy
pnpm dev
```
