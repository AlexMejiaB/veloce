#!/usr/bin/env bash
# Piezas compartidas por los scripts de infraestructura.

set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INFRA="$RAIZ/infra"
ACTIVO_CONF="$INFRA/nginx/activo.conf"

# podman rootless expone su socket aquí; compose habla docker contra él.
export DOCKER_HOST="${DOCKER_HOST:-unix:///run/user/$(id -u)/podman/podman.sock}"

PUERTO_AZUL=3001
PUERTO_VERDE=3002
PUERTO_BORDE=8080

compose() { docker compose -f "$INFRA/docker-compose.yml" "$@"; }

# Puerto que publica un color en localhost, para hablarle sin pasar por nginx.
puerto_de() { [ "$1" = azul ] && echo "$PUERTO_AZUL" || echo "$PUERTO_VERDE"; }
contrario_de() { [ "$1" = azul ] && echo verde || echo azul; }

# La verdad sobre qué color recibe tráfico está en la config de nginx, no en
# qué contenedores estén encendidos: puede haber dos vivos y sólo uno enrutado.
# El archivo no se versiona (es estado de esta máquina), así que en un clon
# recién bajado no existe: se siembra en azul.
color_activo() {
  [ -f "$ACTIVO_CONF" ] || escribir_activo azul
  grep -oE 'veloce-(azul|verde):3000' "$ACTIVO_CONF" | head -1 | sed -E 's/veloce-(.*):3000/\1/'
}

escribir_activo() {
  local color="$1"
  cat > "$ACTIVO_CONF" <<EOF
# Color activo. Lo reescribe infra/scripts/desplegar.sh — no editar a mano.
# Conmutado: $(date '+%Y-%m-%d %H:%M:%S')
upstream aplicacion {
  server veloce-$color:3000 max_fails=3 fail_timeout=10s;
  keepalive 32;
}
EOF
}

# Espera a que un color responda 200 en /api/salud. Devuelve 1 si se agota.
esperar_salud() {
  local puerto="$1" limite="${2:-90}" i=0
  while [ "$i" -lt "$limite" ]; do
    if curl -fsS --max-time 3 "http://127.0.0.1:$puerto/api/salud" 2>/dev/null | grep -q '"estado":"ok"'; then
      return 0
    fi
    i=$((i + 1))
    sleep 1
  done
  return 1
}

# URL pública del túnel efímero. cloudflared la anuncia una sola vez, al
# arrancar, así que se lee del log completo del contenedor.
url_tunel() {
  compose logs veloce-tunel 2>/dev/null \
    | grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' \
    | tail -1
}

info() { printf '\033[1;34m▸\033[0m %s\n' "$*"; }
ok()   { printf '\033[1;32m✓\033[0m %s\n' "$*"; }
err()  { printf '\033[1;31m✗\033[0m %s\n' "$*" >&2; }
