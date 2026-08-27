# Imagen de la aplicación. Multi-etapa: las dependencias de build y el código
# fuente no llegan a la imagen final, que sólo lleva el bundle standalone.

# ---------------------------------------------------------------- dependencias
FROM node:22-slim AS dependencias
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
# node-linker=hoisted: el bundle standalone de Next copia archivos, no sigue los
# symlinks al store de pnpm, y con la instalación aislada se deja fuera
# @swc/helpers — el contenedor arranca y muere con MODULE_NOT_FOUND.
RUN pnpm install --frozen-lockfile --config.node-linker=hoisted

# ---------------------------------------------------------------------- build
FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable
COPY --from=dependencias /app/node_modules ./node_modules
COPY . .

# El cliente de Prisma no se versiona (.gitignore), así que se genera aquí.
RUN pnpm db:generate

# `next build` valida el entorno de las páginas que prerenderiza. Estos valores
# son de juguete y sólo viven en la etapa de build: los reales entran por
# variable de entorno al arrancar el contenedor.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public" \
    CLAVE_CIFRADO="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" \
    SECRETO_SESION="00000000000000000000000000000000000000000000000000000000000000000000000000000000" \
    META_APP_SECRET="build" \
    META_VERIFY_TOKEN="build" \
    LLM_API_KEY="build" \
    NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# --------------------------------------------------------------------- runtime
FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Sin privilegios: la imagen de node ya trae el usuario `node` (uid 1000).
RUN mkdir -p /app && chown node:node /app
USER node

# `standalone` trae server.js y sus dependencias; los estáticos y public van
# aparte porque Next los deja fuera del bundle a propósito.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
