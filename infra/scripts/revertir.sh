#!/usr/bin/env bash
#
# Vuelve al color anterior. Su imagen sigue en disco (una etiqueta por color),
# así que revertir es arrancar el contenedor y conmutar — no hay build.
#
#   uso: infra/scripts/revertir.sh

source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

ACTUAL="$(color_activo)"
DESTINO="$(contrario_de "$ACTUAL")"
PUERTO="$(puerto_de "$DESTINO")"

if ! docker image inspect "veloce-ai:$DESTINO" >/dev/null 2>&1; then
  err "no existe la imagen veloce-ai:$DESTINO — nunca se desplegó ese color"
  exit 1
fi

info "revirtiendo $ACTUAL → $DESTINO"
compose up -d "veloce-$DESTINO"

if ! esperar_salud "$PUERTO" 120; then
  err "veloce-$DESTINO no responde; se queda $ACTUAL"
  exit 1
fi

escribir_activo "$DESTINO"
compose exec -T veloce-nginx nginx -t
compose exec -T veloce-nginx nginx -s reload
ok "revertido a $DESTINO"
