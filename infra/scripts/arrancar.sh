#!/usr/bin/env bash
#
# Primer arranque de toda la pila: base, color activo, nginx y túnel.
# Es idempotente; volver a correrlo no destruye datos ni cambia de color.
#
#   uso: infra/scripts/arrancar.sh

source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

COLOR="$(color_activo)"
PUERTO="$(puerto_de "$COLOR")"

info "levantando Postgres"
compose up -d veloce-postgres

info "aplicando migraciones"
( cd "$RAIZ" && pnpm db:deploy )

info "construyendo y levantando veloce-$COLOR"
compose build "veloce-$COLOR"
compose up -d "veloce-$COLOR"

info "esperando salud de veloce-$COLOR"
if ! esperar_salud "$PUERTO" 120; then
  err "veloce-$COLOR no arrancó"
  compose logs --tail 40 "veloce-$COLOR"
  exit 1
fi
ok "veloce-$COLOR sano"

info "levantando nginx y túnel"
compose up -d veloce-nginx veloce-tunel

# cloudflared tarda unos segundos en negociar y anunciar la URL.
for _ in $(seq 1 45); do
  URL="$(url_tunel)"
  [ -n "$URL" ] && break
  sleep 1
done

if [ -z "${URL:-}" ]; then
  err "el túnel no anunció URL; revisa: infra/scripts/estado.sh"
  exit 1
fi

ok "pila arriba"
echo
echo "  público : $URL"
echo "  borde   : http://127.0.0.1:$PUERTO_BORDE"
echo "  color   : $COLOR"
